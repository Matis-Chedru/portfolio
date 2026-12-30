import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useLocation } from 'react-router-dom';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';
import { useEasterEggs } from '../context/EasterEggContext';

function supportsWebGL() {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function sampleWave(x, y, t, storm) {
  if (storm) {
    const swell1 = Math.sin(x * 0.28 + t * 1.15) * Math.cos(y * 0.22 - t * 0.65) * 2.55;
    const swell2 = Math.sin(x * 0.16 - y * 0.31 + t * 0.85) * 1.85;
    const chop = Math.cos(x * 0.62 + y * 0.45 - t * 1.6) * 0.72;
    const surge = Math.sin(Math.hypot(x * 0.2, y * 0.25) - t * 0.95) * 1.05;
    return swell1 + swell2 + chop + surge;
  }
  const ridge1 = Math.sin(x * 0.24 + t * 0.22) * Math.cos(y * 0.26 - t * 0.16) * 1.45;
  const ridge2 = Math.sin(x * 0.14 - y * 0.21 + t * 0.12) * 1.05;
  const detail = Math.cos(x * 0.48 + y * 0.34 - t * 0.28) * 0.38;
  const bowl = Math.sin(Math.hypot(x * 0.22, y * 0.28) - t * 0.18) * 0.65;
  return ridge1 + ridge2 + detail + bowl;
}

function updateWaveGeometry(geo, t, palette, tempColor, storm) {
  const posAttr = geo.attributes.position;
  const colAttr = geo.attributes.color;
  const posArr = posAttr.array;
  const colArr = colAttr.array;
  const count = posAttr.count;

  // Seuil de transition entre vert et rose (0.52 à l'origine -> 0.35 pour plus de rose)
  const split = storm ? 0.44 : 0.35;
  const rangeHalf = storm ? 3.2 : 2.2;

  for (let i = 0; i < count; i++) {
    const ix = i * 3;
    const x = posArr[ix];
    const y = posArr[ix + 1];
    const z = sampleWave(x, y, t, storm);
    posArr[ix + 2] = z;

    const h = THREE.MathUtils.clamp((z + rangeHalf) / (rangeHalf * 2), 0, 1);

    if (h < split) {
      tempColor.lerpColors(palette.valley, palette.mid, h / split);
    } else if (storm && h > 0.84) {
      tempColor.lerpColors(palette.peak, palette.foam, (h - 0.84) / 0.16);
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

function TopoWave({ theme, stormMode, isHome, isHiddenRoute, isMobile }) {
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
    if (theme === 'gotham') {
      return {
        valley: new THREE.Color('#0a0d16'),
        mid: new THREE.Color('#2b4c73'),
        peak: new THREE.Color('#f5c518'),
        foam: new THREE.Color('#fff5c0'),
        fog: '#06070b',
        lineOpacity: stormMode ? 0.62 : isHome ? 0.44 : 0.22,
        pointOpacity: stormMode ? 0.72 : isHome ? 0.56 : 0.26,
      };
    }
    if (theme === 'light') {
      return {
        valley: new THREE.Color('#cfc6b4'),
        mid: new THREE.Color('#277e16'),
        peak: new THREE.Color('#c43384'),
        foam: new THREE.Color('#ffffff'),
        fog: '#f5f1e8',
        lineOpacity: stormMode ? 0.52 : isHome ? 0.34 : 0.16,
        pointOpacity: stormMode ? 0.65 : isHome ? 0.5 : 0.22,
      };
    }
    return {
      valley: new THREE.Color('#221c2c'),
      mid: new THREE.Color('#6be140'),
      peak: new THREE.Color('#eb77ba'),
      foam: new THREE.Color('#f3efe6'),
      fog: '#110e15',
      lineOpacity: stormMode ? 0.64 : isHome ? 0.42 : 0.18,
      pointOpacity: stormMode ? 0.78 : isHome ? 0.58 : 0.24,
    };
  }, [theme, isHome, stormMode]);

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
    updateWaveGeometry(geo, 0, palette, tempColorRef.current, stormMode);
  }, [palette, geometry, stormMode]);

  useFrame((state) => {
    if (reducedMotionRef.current || hiddenRef.current || isHiddenRoute) {
      return;
    }

    const t = state.clock.getElapsedTime();
    const geo = meshRef.current?.geometry;
    if (geo) {
      updateWaveGeometry(geo, t, palette, tempColorRef.current, stormMode);
    }

    if (groupRef.current) {
      const scrollFactor = Math.min(scrollRef.current / 1800, 1);
      const stormRoll = stormMode ? Math.sin(t * 0.65) * 0.065 : 0;
      const stormPitch = stormMode ? Math.cos(t * 0.45) * 0.04 : 0;
      const targetRotX =
        -Math.PI / 2.62 + state.pointer.y * 0.08 + scrollFactor * 0.14 + stormPitch;
      const targetRotZ = state.pointer.x * 0.09 + stormRoll;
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
  const { stormMode } = useEasterEggs();
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [webglReady] = useState(() => supportsWebGL());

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
      {webglReady ? (
        <Canvas
          frameloop={isHiddenRoute ? 'never' : 'always'}
          camera={{ position: [0, 3.2, 12.5], fov: 44 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true }}
        >
          <TopoWave
            theme={theme}
            stormMode={stormMode}
            isHome={isHome}
            isHiddenRoute={isHiddenRoute}
            isMobile={isMobile}
          />
        </Canvas>
      ) : null}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            theme === 'gotham'
              ? 'radial-gradient(ellipse at 82% 16%, rgba(245,197,24,0.12), transparent 48%), radial-gradient(ellipse at 18% 82%, rgba(91,164,229,0.09), transparent 52%)'
              : theme === 'light'
                ? 'radial-gradient(ellipse at 75% 15%, rgba(196,51,132,0.06), transparent 52%), radial-gradient(ellipse at 18% 82%, rgba(39,126,22,0.06), transparent 52%)'
                : 'radial-gradient(ellipse at 75% 15%, rgba(235,119,186,0.09), transparent 50%), radial-gradient(ellipse at 18% 82%, rgba(107,225,64,0.07), transparent 52%)',
        }}
      />
    </div>
  );
}
