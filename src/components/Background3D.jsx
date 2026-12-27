import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useLocation } from 'react-router-dom';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

function sampleWave(x, y, t) {
  const ridge1 = Math.sin(x * 0.24 + t * 0.22) * Math.cos(y * 0.26 - t * 0.16) * 1.45;
  const ridge2 = Math.sin(x * 0.14 - y * 0.21 + t * 0.12) * 1.05;
  const detail = Math.cos(x * 0.48 + y * 0.34 - t * 0.28) * 0.38;
  const bowl = Math.sin(Math.hypot(x * 0.22, y * 0.28) - t * 0.18) * 0.65;
  return ridge1 + ridge2 + detail + bowl;
}

function updateWaveGeometry(geo, t, palette, tempColor) {
  const posAttr = geo.attributes.position;
  const colAttr = geo.attributes.color;
  const posArr = posAttr.array;
  const colArr = colAttr.array;
  const count = posAttr.count;

  // Seuil de transition entre vert et rose (0.52 à l'origine -> 0.35 pour plus de rose)
  const split = 0.35;

  for (let i = 0; i < count; i++) {
    const ix = i * 3;
    const x = posArr[ix];
    const y = posArr[ix + 1];
    const z = sampleWave(x, y, t);
    posArr[ix + 2] = z;

    // Plage resserrée (-2.2 à +2.2 au lieu de -2.8 à +2.8) pour atteindre le rose plus facilement
    const h = THREE.MathUtils.clamp((z + 2.2) / 4.4, 0, 1);

    if (h < split) {
      tempColor.lerpColors(palette.valley, palette.mid, h / split);
    } else {
      tempColor.lerpColors(palette.mid, palette.peak, (h - split) / (1 - split));
    }

    colArr[ix] = tempColor.r;
    colArr[ix + 1] = tempColor.g;
    colArr[ix + 2] = tempColor.b;
  }

  posAttr.needsUpdate = true;
  colAttr.needsUpdate = true;
}

function TopoWave({ theme, isHome, isHiddenRoute, isMobile }) {
  const groupRef = useRef(null);
  const meshRef = useRef(null);
  const tempColorRef = useRef(new THREE.Color());
  const scrollRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const hiddenRef = useRef(typeof document !== 'undefined' ? document.hidden : false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const handleMotionChange = (e) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener?.('change', handleMotionChange);

    const handleVisibilityChange = () => {
      hiddenRef.current = document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleScroll = () => {
      scrollRef.current = window.scrollY || 0;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      mq.removeEventListener?.('change', handleMotionChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const palette = useMemo(() => {
    if (theme === 'light') {
      return {
        valley: new THREE.Color('#cfc6b4'),
        mid: new THREE.Color('#277e16'),
        peak: new THREE.Color('#c43384'),
        fog: '#f5f1e8',
        lineOpacity: isHome ? 0.34 : 0.16,
        pointOpacity: isHome ? 0.5 : 0.22,
      };
    }
    return {
      valley: new THREE.Color('#221c2c'),
      mid: new THREE.Color('#6be140'),
      peak: new THREE.Color('#eb77ba'),
      fog: '#110e15',
      lineOpacity: isHome ? 0.42 : 0.18,
      pointOpacity: isHome ? 0.58 : 0.24,
    };
  }, [theme, isHome]);

  const geometry = useMemo(() => {
    const segX = isMobile ? 36 : 68;
    const segY = isMobile ? 24 : 48;
    const geo = new THREE.PlaneGeometry(36, 26, segX, segY);
    const count = geo.attributes.position.count;
    const colors = new Float32Array(count * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [isMobile]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    const geo = meshRef.current?.geometry;
    if (!geo) return;
    updateWaveGeometry(geo, 0, palette, tempColorRef.current);
  }, [palette, geometry]);

  useFrame((state) => {
    if (reducedMotionRef.current || hiddenRef.current || isHiddenRoute) {
      return;
    }

    const geo = meshRef.current?.geometry;
    if (geo) {
      const t = state.clock.getElapsedTime();
      updateWaveGeometry(geo, t, palette, tempColorRef.current);
    }

    if (groupRef.current) {
      const scrollFactor = Math.min(scrollRef.current / 1800, 1);
      const targetRotX = -Math.PI / 2.62 + state.pointer.y * 0.08 + scrollFactor * 0.14;
      const targetRotZ = state.pointer.x * 0.09;
      const targetPosY = -2.4 - scrollFactor * 1.1;

      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.05
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        targetRotZ,
        0.05
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetPosY,
        0.055
      );
    }
  });

  return (
    <>
      <fog attach="fog" args={[palette.fog, 11, 27]} />
      <group ref={groupRef} rotation={[-Math.PI / 2.62, 0, 0]} position={[0, -2.4, -3.5]}>
        <mesh ref={meshRef} geometry={geometry}>
          <meshBasicMaterial
            vertexColors
            wireframe
            transparent
            opacity={palette.lineOpacity}
            depthWrite={false}
          />
        </mesh>
        <points geometry={geometry}>
          <pointsMaterial
            vertexColors
            size={0.075}
            transparent
            opacity={palette.pointOpacity}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      </group>
    </>
  );
}

export default function Background3D() {
  const location = useLocation();
  const { theme } = useTheme();
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const handleResize = (e) => {
      setIsMobile(e.matches);
    };
    mq.addEventListener?.('change', handleResize);
    return () => {
      mq.removeEventListener?.('change', handleResize);
    };
  }, []);

  if (location.pathname.startsWith('/jeux/')) {
    return null;
  }

  const isHiddenRoute = location.pathname === '/photographie';
  const isHome = location.pathname === '/';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 -z-10 pointer-events-none print:hidden transition-colors duration-300 ${
        isHiddenRoute ? 'hidden opacity-0' : ''
      }`}
      style={{ backgroundColor: 'var(--bg-base)' }}
    >
      <Canvas
        frameloop={isHiddenRoute ? 'never' : 'always'}
        camera={{ position: [0, 3.2, 12.5], fov: 44 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        <TopoWave
          theme={theme}
          isHome={isHome}
          isHiddenRoute={isHiddenRoute}
          isMobile={isMobile}
        />
      </Canvas>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            theme === 'light'
              ? 'radial-gradient(ellipse at 75% 15%, rgba(196,51,132,0.06), transparent 52%), radial-gradient(ellipse at 18% 82%, rgba(39,126,22,0.06), transparent 52%)'
              : 'radial-gradient(ellipse at 75% 15%, rgba(235,119,186,0.09), transparent 50%), radial-gradient(ellipse at 18% 82%, rgba(107,225,64,0.07), transparent 52%)',
        }}
      />
    </div>
  );
}
