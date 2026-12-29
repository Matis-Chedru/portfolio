import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useEffect, useRef, useState } from 'react';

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

  // Downscale ONLY if GPU maxTextureSize is smaller than the original 360 image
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
  texture.wrapS = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function Sphere({ image, onReady }) {
  const { gl } = useThree();
  const [texture, setTexture] = useState(null);
  const currentTexRef = useRef(null);
  const readySentRef = useRef('');

  useEffect(() => {
    let active = true;
    const maxTexSize = gl?.capabilities?.maxTextureSize || 8192;
    const previewUrl = getPreviewUrl(image);

    const mountTexture = (nextTex, markReady) => {
      if (!active) {
        nextTex.dispose();
        return;
      }
      const prev = currentTexRef.current;
      currentTexRef.current = nextTex;
      setTexture(nextTex);
      if (prev && prev !== nextTex) {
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
        const tex = buildTextureFromImage(fullImg, maxTexSize);
        mountTexture(tex, true);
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
        const prevTex = buildTextureFromImage(previewImg, maxTexSize);
        mountTexture(prevTex, true);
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
  }, [image, gl, onReady]);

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
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[500, 60, 40]} />
      <meshBasicMaterial side={THREE.BackSide} map={texture} />
    </mesh>
  );
}

function CameraController({ controlsRef }) {
  const { camera, gl } = useThree();
  const pinchDistRef = useRef(null);

  useEffect(() => {
    const dom = gl.domElement;

    const applyFov = (nextFov) => {
      camera.fov = Math.max(22, Math.min(nextFov, 100));
      camera.updateProjectionMatrix();
      if (controlsRef.current) {
        controlsRef.current.rotateSpeed = (camera.fov / 80) * -0.5;
      }
    };

    const handleWheel = (e) => {
      e.preventDefault();
      applyFov(camera.fov + e.deltaY * 0.05);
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
        const dist = getTouchDist(e.touches[0], e.touches[1]);
        const delta = pinchDistRef.current - dist;
        pinchDistRef.current = dist;
        applyFov(camera.fov + delta * 0.14);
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
  }, [camera, gl, controlsRef]);

  return null;
}

export default function PanoramaViewer({ image, nextImage = null, onReady }) {
  const controlsRef = useRef(null);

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
      camera={{ position: [0, 0, 0.1], fov: 80 }}
      dpr={[1, 1.5]}
      className="w-full h-full cursor-grab active:cursor-grabbing"
    >
      <CameraController controlsRef={controlsRef} />
      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        rotateSpeed={-0.5}
      />
      <Sphere image={image} onReady={onReady} />
    </Canvas>
  );
}
