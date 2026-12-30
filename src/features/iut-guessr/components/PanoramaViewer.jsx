import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const CYL_RADIUS = 500;
const VAOV_DEG = 84;
const VAOV_RAD = THREE.MathUtils.degToRad(VAOV_DEG);
const CYL_HEIGHT = 2 * CYL_RADIUS * Math.tan(VAOV_RAD / 2);
const DEFAULT_ASPECT = 2.78;
const MIN_FOV_DEG = 24;

function getPreviewUrl(imageUrl) {
  if (!imageUrl || typeof imageUrl !== 'string') return null;
  const parts = imageUrl.split('/');
  const filename = parts[parts.length - 1];
  if (!filename) return null;
  return `/images/previews/${filename}`;
}

function buildTextureFromImage(img, maxTexSize) {
  let source = img;
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const aspect = w / Math.max(1, h);

  // Downscale ONLY if GPU maxTextureSize is smaller than the original panorama
  if (maxTexSize && w > maxTexSize) {
    const scale = maxTexSize / w;
    const canvas = document.createElement('canvas');
    canvas.width = maxTexSize;
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      source = canvas;
    }
  }

  const texture = new THREE.Texture(source);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return { texture, aspect };
}

function CylinderScreen({ image, onReady, onAspect }) {
  const { gl } = useThree();
  const [texture, setTexture] = useState(null);
  const [imageAspect, setImageAspect] = useState(DEFAULT_ASPECT);
  const currentTexRef = useRef(null);
  const readySentRef = useRef('');

  const haovRad = useMemo(() => {
    const haovDeg = THREE.MathUtils.clamp(imageAspect * VAOV_DEG, 170, 330);
    return THREE.MathUtils.degToRad(haovDeg);
  }, [imageAspect]);

  const geometry = useMemo(() => {
    return new THREE.CylinderGeometry(
      CYL_RADIUS,
      CYL_RADIUS,
      CYL_HEIGHT,
      96,
      1,
      true,
      Math.PI - haovRad / 2,
      haovRad
    );
  }, [haovRad]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    let active = true;
    const maxTexSize = gl?.capabilities?.maxTextureSize || 8192;
    const previewUrl = getPreviewUrl(image);

    const mountTexture = (result, markReady) => {
      if (!active) {
        result.texture.dispose();
        return;
      }
      const prev = currentTexRef.current;
      currentTexRef.current = result.texture;
      setTexture(result.texture);
      if (Number.isFinite(result.aspect) && result.aspect > 0) {
        setImageAspect(result.aspect);
        onAspect?.(result.aspect);
      }
      if (prev && prev !== result.texture) {
        prev.dispose();
      }
      if (markReady && readySentRef.current !== image) {
        readySentRef.current = image;
        onReady?.();
      }
    };

    const loadFull = () => {
      const fullImg = new Image();
      fullImg.decoding = 'async';
      fullImg.onload = () => {
        if (!active) return;
        const result = buildTextureFromImage(fullImg, maxTexSize);
        mountTexture(result, true);
      };
      fullImg.onerror = () => {
        if (active && readySentRef.current !== image) {
          readySentRef.current = image;
          onReady?.();
        }
      };
      fullImg.src = image;
    };

    if (previewUrl) {
      const previewImg = new Image();
      previewImg.decoding = 'async';
      previewImg.onload = () => {
        if (!active) return;
        const prevResult = buildTextureFromImage(previewImg, maxTexSize);
        mountTexture(prevResult, true);
      };
      previewImg.onerror = () => {
        // Fallback smoothly to full-res if preview missing
      };
      previewImg.src = previewUrl;
    }

    loadFull();

    return () => {
      active = false;
    };
  }, [image, gl, onReady, onAspect]);

  useEffect(() => {
    return () => {
      if (currentTexRef.current) {
        currentTexRef.current.dispose();
        currentTexRef.current = null;
      }
    };
  }, []);

  if (!texture) return null;

  return (
    <mesh scale={[-1, 1, 1]} geometry={geometry}>
      <meshBasicMaterial side={THREE.BackSide} map={texture} />
    </mesh>
  );
}

function CameraController({ controlsRef, haovRad, vaovRad }) {
  const { gl, size } = useThree();
  const pinchDistRef = useRef(null);

  useEffect(() => {
    const dom = gl.domElement;

    const syncCameraAndLimits = (desiredFov) => {
      const controls = controlsRef.current;
      const cam = controls?.object;
      if (!controls || !cam) return;

      const screenAspect = Math.max(
        0.3,
        (size.width || 1) / Math.max(1, size.height || 1)
      );

      const maxTanHalfVByH =
        Math.tan(Math.max(0.2, (haovRad - 0.12) / 2)) / screenAspect;
      const maxVByH = 2 * Math.atan(maxTanHalfVByH);
      const maxVByV = vaovRad - 0.08;
      const maxFovDeg = THREE.MathUtils.clamp(
        THREE.MathUtils.radToDeg(Math.min(maxVByH, maxVByV)),
        30,
        76
      );

      const targetFov = desiredFov ?? cam.fov;
      const nextFov = THREE.MathUtils.clamp(targetFov, MIN_FOV_DEG, maxFovDeg);
      if (Math.abs(cam.fov - nextFov) > 0.001) {
        cam.fov = nextFov;
        cam.updateProjectionMatrix();
      }

      const vfovRad = THREE.MathUtils.degToRad(cam.fov);
      const tanHalfV = Math.tan(vfovRad / 2);
      const maxPolarOffset = Math.max(0.005, vaovRad / 2 - vfovRad / 2 - 0.015);
      const denom = Math.max(
        0.25,
        Math.cos(maxPolarOffset) - tanHalfV * Math.sin(maxPolarOffset)
      );
      const cornerHalfH = Math.atan((screenAspect * tanHalfV) / denom);
      const maxAzimuthOffset = Math.max(0.01, haovRad / 2 - cornerHalfH - 0.015);

      controls.minPolarAngle = Math.PI / 2 - maxPolarOffset;
      controls.maxPolarAngle = Math.PI / 2 + maxPolarOffset;
      controls.minAzimuthAngle = -maxAzimuthOffset;
      controls.maxAzimuthAngle = maxAzimuthOffset;
      controls.rotateSpeed = (cam.fov / 75) * -0.45;
      controls.update();
    };

    syncCameraAndLimits();

    const handleWheel = (e) => {
      e.preventDefault();
      const cam = controlsRef.current?.object;
      if (!cam) return;
      syncCameraAndLimits(cam.fov + e.deltaY * 0.045);
    };

    const getTouchDist = (t1, t2) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    const handleTouchStart = (e) => {
      if (e.touches.length === 2) {
        pinchDistRef.current = getTouchDist(e.touches[0], e.touches[1]);
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length === 2 && pinchDistRef.current !== null) {
        const cam = controlsRef.current?.object;
        if (!cam) return;
        const dist = getTouchDist(e.touches[0], e.touches[1]);
        const delta = pinchDistRef.current - dist;
        pinchDistRef.current = dist;
        syncCameraAndLimits(cam.fov + delta * 0.14);
      }
    };

    const handleTouchEnd = (e) => {
      if (e.touches.length < 2) {
        pinchDistRef.current = null;
      }
    };

    dom.addEventListener('wheel', handleWheel, { passive: false });
    dom.addEventListener('touchstart', handleTouchStart, { passive: true });
    dom.addEventListener('touchmove', handleTouchMove, { passive: true });
    dom.addEventListener('touchend', handleTouchEnd, { passive: true });
    dom.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      dom.removeEventListener('wheel', handleWheel);
      dom.removeEventListener('touchstart', handleTouchStart);
      dom.removeEventListener('touchmove', handleTouchMove);
      dom.removeEventListener('touchend', handleTouchEnd);
      dom.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [gl, controlsRef, haovRad, vaovRad, size.width, size.height]);

  return null;
}

export default function PanoramaViewer({ image, nextImage = null, onReady }) {
  const controlsRef = useRef(null);
  const [imageAspect, setImageAspect] = useState(DEFAULT_ASPECT);

  const haovRad = useMemo(() => {
    const haovDeg = THREE.MathUtils.clamp(imageAspect * VAOV_DEG, 170, 330);
    return THREE.MathUtils.degToRad(haovDeg);
  }, [imageAspect]);

  const handleAspect = useCallback((aspect) => {
    setImageAspect(aspect);
  }, []);

  useEffect(() => {
    if (!nextImage) return;
    const preview = getPreviewUrl(nextImage);
    if (preview) {
      const p = new Image();
      p.src = preview;
    }
    const img = new Image();
    img.src = nextImage;
  }, [nextImage]);

  return (
    <Canvas
      camera={{ position: [0, 0, 0.01], fov: 62 }}
      dpr={[1, 1.5]}
      className="w-full h-full cursor-grab active:cursor-grabbing"
    >
      <CameraController
        controlsRef={controlsRef}
        haovRad={haovRad}
        vaovRad={VAOV_RAD}
      />
      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.09}
        rotateSpeed={-0.45}
      />
      <CylinderScreen
        image={image}
        onReady={onReady}
        onAspect={handleAspect}
      />
    </Canvas>
  );
}
