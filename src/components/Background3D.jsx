import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useLocation } from 'react-router-dom';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';
import { useBackground } from '../context/BackgroundContext';

const REUNION_WIDTH = 30;
const REUNION_HEIGHT = 22;
const REUNION_SEG_X = 112;
const REUNION_SEG_Y = 82;
const CONTOUR_LEVELS = [0.07, 0.45, 0.9, 1.35, 1.8, 2.25, 2.7, 3.12];

function createSeededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function gaussian(x, y, cx, cy, rx, ry) {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  return Math.exp(-(dx * dx + dy * dy));
}

function peak(x, y, cx, cy, radius) {
  const d = Math.hypot(x - cx, y - cy) / radius;
  return Math.exp(-Math.pow(d, 1.55));
}

function sampleReunionElevation(x, y) {
  // Align major axis along NW-SE (~32 deg) matching La Reunion's silhouette
  const cosA = 0.848;
  const sinA = 0.53;
  const u = x * cosA - y * sinA;
  const v = x * sinA + y * cosA;
  const ang = Math.atan2(v, u);

  const coastWarp =
    0.042 * Math.cos(3 * ang + 0.55) +
    0.028 * Math.sin(4 * ang - 1.15) +
    0.018 * Math.cos(6 * ang + 0.25);

  const r = Math.hypot(u / 7.0, v / 5.15) + coastWarp;
  if (r >= 1) return 0;

  const coastMask = smoothstep(1.0, 0.74, r);
  const innerMask = smoothstep(0.96, 0.45, r);

  // Massif du Piton des Neiges and surrounding remparts
  let h = 0.22;
  h += 1.38 * gaussian(x, y, -1.5, 0.85, 2.75, 2.45);
  h += 2.28 * peak(x, y, -1.25, 0.85, 1.28);

  // Grand Benare / Maido (W), Roche Ecrite (N), Belouve (E), Dimitile (S)
  h += 1.25 * gaussian(x, y, -3.25, 0.45, 1.05, 1.35);
  h += 1.2 * gaussian(x, y, -1.2, 2.75, 1.2, 0.88);
  h += 0.85 * gaussian(x, y, 0.45, 0.7, 0.85, 0.95);
  h += 1.05 * gaussian(x, y, -0.9, -1.85, 1.15, 0.8);

  // Carved basins for the 3 Cirques + river outlet canyons
  h -= 1.78 * Math.pow(gaussian(x, y, -2.45, 1.7, 0.98, 0.88), 0.75); // Mafate
  h -= 0.56 * gaussian(x, y, -3.95, 2.35, 0.85, 0.52);

  h -= 1.68 * Math.pow(gaussian(x, y, -0.05, 1.8, 0.95, 0.85), 0.75); // Salazie
  h -= 0.5 * gaussian(x, y, 1.35, 2.45, 0.85, 0.52);

  h -= 1.68 * Math.pow(gaussian(x, y, -1.65, -0.8, 0.98, 0.88), 0.75); // Cilaos
  h -= 0.52 * gaussian(x, y, -2.45, -2.35, 0.58, 0.92);

  // Plaine des Cafres / Plaine des Palmistes elevated saddle
  h += 0.82 * gaussian(x, y, 1.35, -0.55, 1.75, 1.45);

  // Piton de la Fournaise shield + Enclos Fouque horseshoe caldera + Dolomieu cone
  h += 1.22 * gaussian(x, y, 3.55, -1.7, 2.05, 1.8);

  const fx = x - 3.85;
  const fy = y + 1.8;
  const df = Math.hypot(fx, fy);
  const enclosRim =
    Math.exp(-Math.pow((df - 1.18) / 0.34, 2)) *
    smoothstep(0.65, -0.15, fx / (df + 0.001));
  h += 0.65 * enclosRim;
  h -= 0.85 * gaussian(x, y, 3.95, -1.8, 0.95, 0.85);
  h += 2.45 * peak(x, y, 3.8, -1.8, 0.78);
  h -= 0.3 * gaussian(x, y, 3.82, -1.8, 0.2, 0.18);

  // Subtle volcanic ravine micro-relief
  const ravine1 = Math.sin(x * 1.45 + Math.cos(y * 1.35)) * Math.cos(y * 1.55 - x * 0.65);
  const ravine2 = Math.sin(x * 3.05 - y * 2.35) * Math.cos(x * 2.1 + y * 2.85);
  h += (0.11 * ravine1 + 0.045 * ravine2) * innerMask;

  return Math.max(0.28 * coastMask, h * coastMask);
}

function elevationToColor(z, palette, outColor) {
  if (z <= 0.015) {
    outColor.copy(palette.ocean);
    return outColor;
  }
  const t = THREE.MathUtils.clamp(z / 3.35, 0, 1);
  if (t < 0.14) {
    outColor.lerpColors(palette.coast, palette.slope, t / 0.14);
  } else if (t < 0.56) {
    outColor.lerpColors(palette.slope, palette.mid, (t - 0.14) / 0.42);
  } else {
    outColor.lerpColors(palette.mid, palette.peak, (t - 0.56) / 0.44);
  }
  return outColor;
}

function buildReunionGeometries(palette) {
  const terrainGeo = new THREE.PlaneGeometry(
    REUNION_WIDTH,
    REUNION_HEIGHT,
    REUNION_SEG_X,
    REUNION_SEG_Y
  );
  const posAttr = terrainGeo.attributes.position;
  const posArr = posAttr.array;
  const count = posAttr.count;
  const cols = REUNION_SEG_X + 1;
  const rows = REUNION_SEG_Y + 1;

  const colors = new Float32Array(count * 3);
  const heights = new Float32Array(count);
  const tempColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const ix = i * 3;
    const x = posArr[ix];
    const y = posArr[ix + 1];
    const z = sampleReunionElevation(x, y);
    posArr[ix + 2] = z;
    heights[i] = z;

    elevationToColor(z, palette, tempColor);
    if (z <= 0.015) {
      const radialFade = smoothstep(7.2, 15.5, Math.hypot(x * 0.85, y));
      tempColor.lerp(palette.fogColor, radialFade * 0.72);
    }

    colors[ix] = tempColor.r;
    colors[ix + 1] = tempColor.g;
    colors[ix + 2] = tempColor.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  posAttr.needsUpdate = true;

  // Marching squares elevation contours on the heightfield
  const contourPositions = [];
  const contourColors = [];
  const interp = (a, b, va, vb, iso) => {
    const denom = vb - va;
    if (Math.abs(denom) < 1e-6) return (a + b) * 0.5;
    return a + ((iso - va) / denom) * (b - a);
  };

  for (let l = 0; l < CONTOUR_LEVELS.length; l++) {
    const iso = CONTOUR_LEVELS[l];
    elevationToColor(iso, palette, tempColor);
    const cr = tempColor.r;
    const cg = tempColor.g;
    const cb = tempColor.b;
    const zLift = iso + 0.028;

    for (let r = 0; r < rows - 1; r++) {
      const rowOffset = r * cols;
      const nextRowOffset = (r + 1) * cols;
      for (let c = 0; c < cols - 1; c++) {
        const i00 = rowOffset + c;
        const i10 = rowOffset + c + 1;
        const i11 = nextRowOffset + c + 1;
        const i01 = nextRowOffset + c;

        const v00 = heights[i00];
        const v10 = heights[i10];
        const v11 = heights[i11];
        const v01 = heights[i01];

        const mask =
          (v00 >= iso ? 1 : 0) |
          (v10 >= iso ? 2 : 0) |
          (v11 >= iso ? 4 : 0) |
          (v01 >= iso ? 8 : 0);

        if (mask === 0 || mask === 15) continue;

        const x0 = posArr[i00 * 3];
        const y0 = posArr[i00 * 3 + 1];
        const x1 = posArr[i10 * 3];
        const y1 = posArr[i01 * 3 + 1];

        const crossings = [];
        if ((mask & 1) !== ((mask >> 1) & 1)) {
          crossings.push([interp(x0, x1, v00, v10, iso), y0]);
        }
        if (((mask >> 1) & 1) !== ((mask >> 2) & 1)) {
          crossings.push([x1, interp(y0, y1, v10, v11, iso)]);
        }
        if (((mask >> 2) & 1) !== ((mask >> 3) & 1)) {
          crossings.push([interp(x1, x0, v11, v01, iso), y1]);
        }
        if (((mask >> 3) & 1) !== (mask & 1)) {
          crossings.push([x0, interp(y1, y0, v01, v00, iso)]);
        }

        if (crossings.length >= 2) {
          contourPositions.push(
            crossings[0][0],
            crossings[0][1],
            zLift,
            crossings[1][0],
            crossings[1][1],
            zLift
          );
          contourColors.push(cr, cg, cb, cr, cg, cb);
        }
        if (crossings.length === 4) {
          contourPositions.push(
            crossings[2][0],
            crossings[2][1],
            zLift,
            crossings[3][0],
            crossings[3][1],
            zLift
          );
          contourColors.push(cr, cg, cb, cr, cg, cb);
        }
      }
    }
  }

  const contourGeo = new THREE.BufferGeometry();
  contourGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(contourPositions, 3)
  );
  contourGeo.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(contourColors, 3)
  );

  // Subtle peak beacon points at Piton des Neiges and Piton de la Fournaise
  const neigesZ = sampleReunionElevation(-1.25, 0.85) + 0.14;
  const fournaiseZ = sampleReunionElevation(3.8, -1.8) + 0.14;
  const summitGeo = new THREE.BufferGeometry();
  summitGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-1.25, 0.85, neigesZ, 3.8, -1.8, fournaiseZ], 3)
  );

  return { terrainGeo, contourGeo, summitGeo };
}

function useViewportSignals() {
  const scrollRef = useRef(0);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const handleMotionChange = (e) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener?.('change', handleMotionChange);

    const handleScroll = () => {
      scrollRef.current = window.scrollY || 0;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      mq.removeEventListener?.('change', handleMotionChange);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return { scrollRef, reducedMotionRef };
}

function ReunionTerrain({ theme, isHome }) {
  const groupRef = useRef(null);
  const { scrollRef, reducedMotionRef } = useViewportSignals();

  const palette = useMemo(() => {
    if (theme === 'light') {
      return {
        ocean: new THREE.Color('#d7cfbe'),
        coast: new THREE.Color('#6f9660'),
        slope: new THREE.Color('#277e16'),
        mid: new THREE.Color('#6a7342'),
        peak: new THREE.Color('#c43384'),
        summit: '#c43384',
        fog: '#f5f1e8',
        fogColor: new THREE.Color('#f5f1e8'),
        wireOpacity: isHome ? 0.22 : 0.11,
        contourOpacity: isHome ? 0.56 : 0.25,
        summitOpacity: isHome ? 0.82 : 0.35,
      };
    }
    return {
      ocean: new THREE.Color('#221c2e'),
      coast: new THREE.Color('#3a7a36'),
      slope: new THREE.Color('#6be140'),
      mid: new THREE.Color('#9db574'),
      peak: new THREE.Color('#eb77ba'),
      summit: '#eb77ba',
      fog: '#110e15',
      fogColor: new THREE.Color('#110e15'),
      wireOpacity: isHome ? 0.24 : 0.11,
      contourOpacity: isHome ? 0.64 : 0.27,
      summitOpacity: isHome ? 0.9 : 0.38,
    };
  }, [theme, isHome]);

  const { terrainGeo, contourGeo, summitGeo } = useMemo(
    () => buildReunionGeometries(palette),
    [palette]
  );

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      contourGeo.dispose();
      summitGeo.dispose();
    };
  }, [terrainGeo, contourGeo, summitGeo]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = reducedMotionRef.current ? 0 : state.clock.getElapsedTime();
    const scrollFactor = Math.min(scrollRef.current / 1800, 1);

    const driftZ = Math.sin(t * 0.14) * 0.16;
    const breathX = Math.cos(t * 0.11) * 0.028;

    const targetRotX = -Math.PI / 2.75 + breathX + state.pointer.y * 0.055 + scrollFactor * 0.12;
    const targetRotZ = -0.08 + driftZ + state.pointer.x * 0.075;
    const targetPosY = -1.65 - scrollFactor * 1.15;

    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.045);
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRotZ, 0.045);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetPosY, 0.055);
  });

  return (
    <>
      <fog attach="fog" args={[palette.fog, 12, 30]} />
      <group ref={groupRef} rotation={[-Math.PI / 2.75, 0, -0.08]} position={[0.35, -1.65, -2.2]}>
        <mesh geometry={terrainGeo}>
          <meshBasicMaterial
            vertexColors
            wireframe
            transparent
            opacity={palette.wireOpacity}
            depthWrite={false}
          />
        </mesh>
        <lineSegments geometry={contourGeo}>
          <lineBasicMaterial
            vertexColors
            transparent
            opacity={palette.contourOpacity}
            depthWrite={false}
          />
        </lineSegments>
        <points geometry={summitGeo}>
          <pointsMaterial
            color={palette.summit}
            size={0.22}
            transparent
            opacity={palette.summitOpacity}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      </group>
    </>
  );
}

function buildConstellationGeometries(palette) {
  const rand = createSeededRandom(9742026);
  const nodeCount = 108;
  const nodes = [];
  const nodePositions = new Float32Array(nodeCount * 3);
  const nodeColors = new Float32Array(nodeCount * 3);

  for (let i = 0; i < nodeCount; i++) {
    // Spread across an organic 3D volume biased slightly away from center
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const radius = 2.2 + Math.pow(rand(), 0.72) * 8.6;

    const x = Math.sin(phi) * Math.cos(theta) * radius * 1.25;
    const y = Math.cos(phi) * radius * 0.74;
    const z = Math.sin(phi) * Math.sin(theta) * radius * 0.65 - 1.2;

    const roll = rand();
    const color =
      roll < 0.44 ? palette.green : roll < 0.88 ? palette.pink : palette.neutral;

    nodes.push({ x, y, z, color, degree: 0 });

    const ix = i * 3;
    nodePositions[ix] = x;
    nodePositions[ix + 1] = y;
    nodePositions[ix + 2] = z;

    nodeColors[ix] = color.r;
    nodeColors[ix + 1] = color.g;
    nodeColors[ix + 2] = color.b;
  }

  const edgePositions = [];
  const edgeColors = [];
  const maxDist = 3.55;
  const maxDegree = 4;

  for (let i = 0; i < nodeCount; i++) {
    const a = nodes[i];
    if (a.degree >= maxDegree) continue;

    for (let j = i + 1; j < nodeCount; j++) {
      const b = nodes[j];
      if (a.degree >= maxDegree || b.degree >= maxDegree) continue;

      const dist = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      if (dist < maxDist) {
        a.degree += 1;
        b.degree += 1;
        const fade = 1 - (dist / maxDist) * 0.45;
        edgePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        edgeColors.push(
          a.color.r * fade,
          a.color.g * fade,
          a.color.b * fade,
          b.color.r * fade,
          b.color.g * fade,
          b.color.b * fade
        );
      }
    }
  }

  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
  nodeGeo.setAttribute('color', new THREE.BufferAttribute(nodeColors, 3));

  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
  edgeGeo.setAttribute('color', new THREE.Float32BufferAttribute(edgeColors, 3));

  // Secondary distant field for depth parallax
  const ambientCount = 44;
  const ambientPos = new Float32Array(ambientCount * 3);
  const ambientCol = new Float32Array(ambientCount * 3);
  for (let i = 0; i < ambientCount; i++) {
    const ix = i * 3;
    ambientPos[ix] = (rand() - 0.5) * 26;
    ambientPos[ix + 1] = (rand() - 0.5) * 15;
    ambientPos[ix + 2] = -4 - rand() * 8;
    const c = i % 2 === 0 ? palette.green : palette.pink;
    ambientCol[ix] = c.r;
    ambientCol[ix + 1] = c.g;
    ambientCol[ix + 2] = c.b;
  }
  const ambientGeo = new THREE.BufferGeometry();
  ambientGeo.setAttribute('position', new THREE.BufferAttribute(ambientPos, 3));
  ambientGeo.setAttribute('color', new THREE.BufferAttribute(ambientCol, 3));

  return { nodeGeo, edgeGeo, ambientGeo };
}

function ConstellationGraph({ theme, isHome }) {
  const mainGroupRef = useRef(null);
  const ambientGroupRef = useRef(null);
  const { scrollRef, reducedMotionRef } = useViewportSignals();

  const palette = useMemo(() => {
    if (theme === 'light') {
      return {
        green: new THREE.Color('#277e16'),
        pink: new THREE.Color('#c43384'),
        neutral: new THREE.Color('#7c7388'),
        fog: '#f5f1e8',
        edgeOpacity: isHome ? 0.34 : 0.16,
        nodeOpacity: isHome ? 0.78 : 0.36,
        ambientOpacity: isHome ? 0.42 : 0.2,
      };
    }
    return {
      green: new THREE.Color('#6be140'),
      pink: new THREE.Color('#eb77ba'),
      neutral: new THREE.Color('#b6adc4'),
      fog: '#110e15',
      edgeOpacity: isHome ? 0.38 : 0.17,
      nodeOpacity: isHome ? 0.86 : 0.38,
      ambientOpacity: isHome ? 0.48 : 0.22,
    };
  }, [theme, isHome]);

  const { nodeGeo, edgeGeo, ambientGeo } = useMemo(
    () => buildConstellationGeometries(palette),
    [palette]
  );

  useEffect(() => {
    return () => {
      nodeGeo.dispose();
      edgeGeo.dispose();
      ambientGeo.dispose();
    };
  }, [nodeGeo, edgeGeo, ambientGeo]);

  useFrame((state) => {
    const t = reducedMotionRef.current ? 0 : state.clock.getElapsedTime();
    const scrollFactor = Math.min(scrollRef.current / 1800, 1);

    if (mainGroupRef.current) {
      const targetRotY = t * 0.045 + state.pointer.x * 0.14;
      const targetRotX = Math.sin(t * 0.08) * 0.06 - state.pointer.y * 0.1;
      const targetPosY = 0.25 - scrollFactor * 1.1;
      const targetPosZ = -1.5 + scrollFactor * 1.3;

      mainGroupRef.current.rotation.y = THREE.MathUtils.lerp(mainGroupRef.current.rotation.y, targetRotY, 0.045);
      mainGroupRef.current.rotation.x = THREE.MathUtils.lerp(mainGroupRef.current.rotation.x, targetRotX, 0.045);
      mainGroupRef.current.position.y = THREE.MathUtils.lerp(mainGroupRef.current.position.y, targetPosY, 0.05);
      mainGroupRef.current.position.z = THREE.MathUtils.lerp(mainGroupRef.current.position.z, targetPosZ, 0.05);
    }

    if (ambientGroupRef.current) {
      const targetRotY = -t * 0.018 + state.pointer.x * 0.05;
      const targetRotX = -state.pointer.y * 0.04;
      ambientGroupRef.current.rotation.y = THREE.MathUtils.lerp(ambientGroupRef.current.rotation.y, targetRotY, 0.03);
      ambientGroupRef.current.rotation.x = THREE.MathUtils.lerp(ambientGroupRef.current.rotation.x, targetRotX, 0.03);
    }
  });

  return (
    <>
      <fog attach="fog" args={[palette.fog, 11, 28]} />
      <group ref={mainGroupRef} position={[0, 0.25, -1.5]}>
        <lineSegments geometry={edgeGeo}>
          <lineBasicMaterial
            vertexColors
            transparent
            opacity={palette.edgeOpacity}
            depthWrite={false}
          />
        </lineSegments>
        <points geometry={nodeGeo}>
          <pointsMaterial
            vertexColors
            size={0.16}
            transparent
            opacity={palette.nodeOpacity}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      </group>
      <group ref={ambientGroupRef} position={[0, 0, -2]}>
        <points geometry={ambientGeo}>
          <pointsMaterial
            vertexColors
            size={0.1}
            transparent
            opacity={palette.ambientOpacity}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      </group>
    </>
  );
}

function buildArcGeometry(radius, startAngle, arcLength, segments = 48) {
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const a0 = startAngle + (arcLength * i) / segments;
    const a1 = startAngle + (arcLength * (i + 1)) / segments;
    pts.push(
      Math.cos(a0) * radius,
      Math.sin(a0) * radius,
      0,
      Math.cos(a1) * radius,
      Math.sin(a1) * radius,
      0
    );
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

function buildRingTicksGeometry(radius, tickCount, tickLength) {
  const pts = [];
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    const inner = radius - (i % 4 === 0 ? tickLength * 1.7 : tickLength);
    pts.push(
      Math.cos(a) * inner,
      Math.sin(a) * inner,
      0,
      Math.cos(a) * radius,
      Math.sin(a) * radius,
      0
    );
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

function buildBladeSetGeometry(bladeCount, innerRadius, outerRadius) {
  const pts = [];
  const segs = 16;
  for (let b = 0; b < bladeCount; b++) {
    const baseAngle = (b / bladeCount) * Math.PI * 2;
    const endAngle = baseAngle + Math.PI * 0.44;
    for (let s = 0; s < segs; s++) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      const a0 = THREE.MathUtils.lerp(baseAngle, endAngle, t0);
      const a1 = THREE.MathUtils.lerp(baseAngle, endAngle, t1);
      const r0 = THREE.MathUtils.lerp(innerRadius, outerRadius, Math.pow(t0, 0.85));
      const r1 = THREE.MathUtils.lerp(innerRadius, outerRadius, Math.pow(t1, 0.85));
      pts.push(
        Math.cos(a0) * r0,
        Math.sin(a0) * r0,
        0,
        Math.cos(a1) * r1,
        Math.sin(a1) * r1,
        0
      );
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

const APERTURE_RINGS = [
  { id: 'outer-barrel', radius: 7.2, z: -4.2, speed: 0.035, tone: 'neutral', ticks: 72, tickLen: 0.24 },
  { id: 'focus-ring', radius: 5.9, z: -2.8, speed: -0.055, tone: 'pink', arc: Math.PI * 1.52 },
  { id: 'element-green', radius: 4.9, z: -1.6, speed: 0.075, tone: 'green', ticks: 48, tickLen: 0.18 },
  { id: 'iris-housing', radius: 3.9, z: -0.4, speed: -0.09, tone: 'pink', arc: Math.PI * 1.72 },
  { id: 'front-glass', radius: 2.7, z: 0.9, speed: 0.11, tone: 'green', arc: Math.PI * 1.38 },
  { id: 'inner-stop', radius: 1.75, z: 1.8, speed: -0.14, tone: 'neutral', ticks: 24, tickLen: 0.11 },
];

function OpticalAperture({ theme, isHome }) {
  const rootRef = useRef(null);
  const ringRefs = useRef([]);
  const bladesFrontRef = useRef(null);
  const bladesBackRef = useRef(null);
  const { scrollRef, reducedMotionRef } = useViewportSignals();

  const palette = useMemo(() => {
    if (theme === 'light') {
      return {
        pink: '#c43384',
        green: '#277e16',
        neutral: '#8d8372',
        fog: '#f5f1e8',
        ringOpacity: isHome ? 0.56 : 0.24,
        bladeOpacity: isHome ? 0.42 : 0.18,
        tickOpacity: isHome ? 0.36 : 0.16,
      };
    }
    return {
      pink: '#eb77ba',
      green: '#6be140',
      neutral: '#6d627f',
      fog: '#110e15',
      ringOpacity: isHome ? 0.62 : 0.26,
      bladeOpacity: isHome ? 0.48 : 0.2,
      tickOpacity: isHome ? 0.4 : 0.18,
    };
  }, [theme, isHome]);

  const geometries = useMemo(() => {
    const rings = APERTURE_RINGS.map((cfg, idx) => ({
      id: cfg.id,
      fullCircle: buildArcGeometry(cfg.radius, 0, Math.PI * 2, 96),
      accentArc: cfg.arc ? buildArcGeometry(cfg.radius + 0.16, idx * 0.9, cfg.arc, 72) : null,
      ticks: cfg.ticks ? buildRingTicksGeometry(cfg.radius, cfg.ticks, cfg.tickLen) : null,
    }));
    const frontBlades = buildBladeSetGeometry(9, 1.9, 4.4);
    const backBlades = buildBladeSetGeometry(9, 2.7, 5.7);
    return { rings, frontBlades, backBlades };
  }, []);

  useEffect(() => {
    return () => {
      geometries.rings.forEach((r) => {
        r.fullCircle.dispose();
        r.accentArc?.dispose();
        r.ticks?.dispose();
      });
      geometries.frontBlades.dispose();
      geometries.backBlades.dispose();
    };
  }, [geometries]);

  useFrame((state) => {
    const t = reducedMotionRef.current ? 0 : state.clock.getElapsedTime();
    const scrollFactor = Math.min(scrollRef.current / 1800, 1);

    if (rootRef.current) {
      const targetRotX = 0.18 - state.pointer.y * 0.16 + scrollFactor * 0.15;
      const targetRotY = -0.22 + state.pointer.x * 0.22;
      const targetPosY = 0.2 - scrollFactor * 0.9;

      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, 0.05);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.05);
      rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetPosY, 0.05);
    }

    APERTURE_RINGS.forEach((cfg, idx) => {
      const ringGroup = ringRefs.current[idx];
      if (!ringGroup) return;
      const targetZRot = t * cfg.speed + scrollFactor * (idx % 2 === 0 ? 0.45 : -0.45);
      ringGroup.rotation.z = THREE.MathUtils.lerp(ringGroup.rotation.z, targetZRot, 0.06);
    });

    if (bladesFrontRef.current) {
      const targetRot = t * 0.06 + scrollFactor * 0.65;
      const targetScale = 1 - scrollFactor * 0.14;
      bladesFrontRef.current.rotation.z = THREE.MathUtils.lerp(bladesFrontRef.current.rotation.z, targetRot, 0.06);
      bladesFrontRef.current.scale.setScalar(
        THREE.MathUtils.lerp(bladesFrontRef.current.scale.x, targetScale, 0.06)
      );
    }

    if (bladesBackRef.current) {
      const targetRot = -t * 0.045 - scrollFactor * 0.5;
      bladesBackRef.current.rotation.z = THREE.MathUtils.lerp(bladesBackRef.current.rotation.z, targetRot, 0.06);
    }
  });

  return (
    <>
      <fog attach="fog" args={[palette.fog, 12, 30]} />
      <group ref={rootRef} position={[1.1, 0.2, -1.6]} rotation={[0.18, -0.22, 0]}>
        {APERTURE_RINGS.map((cfg, idx) => {
          const geo = geometries.rings[idx];
          const color = palette[cfg.tone];
          return (
            <group
              key={cfg.id}
              position={[0, 0, cfg.z]}
              ref={(el) => {
                ringRefs.current[idx] = el;
              }}
            >
              <lineSegments geometry={geo.fullCircle}>
                <lineBasicMaterial
                  color={color}
                  transparent
                  opacity={palette.ringOpacity * (cfg.tone === 'neutral' ? 0.65 : 1)}
                  depthWrite={false}
                />
              </lineSegments>
              {geo.accentArc && (
                <lineSegments geometry={geo.accentArc}>
                  <lineBasicMaterial
                    color={color}
                    transparent
                    opacity={palette.ringOpacity}
                    depthWrite={false}
                  />
                </lineSegments>
              )}
              {geo.ticks && (
                <lineSegments geometry={geo.ticks}>
                  <lineBasicMaterial
                    color={color}
                    transparent
                    opacity={palette.tickOpacity}
                    depthWrite={false}
                  />
                </lineSegments>
              )}
            </group>
          );
        })}

        <group ref={bladesFrontRef} position={[0, 0, 0.2]}>
          <lineSegments geometry={geometries.frontBlades}>
            <lineBasicMaterial
              color={palette.pink}
              transparent
              opacity={palette.bladeOpacity}
              depthWrite={false}
            />
          </lineSegments>
        </group>

        <group ref={bladesBackRef} position={[0, 0, -2.1]}>
          <lineSegments geometry={geometries.backBlades}>
            <lineBasicMaterial
              color={palette.green}
              transparent
              opacity={palette.bladeOpacity * 0.85}
              depthWrite={false}
            />
          </lineSegments>
        </group>
      </group>
    </>
  );
}

export default function Background3D() {
  const location = useLocation();
  const { theme } = useTheme();
  const { mode } = useBackground();

  if (location.pathname === '/photographie' || location.pathname.startsWith('/jeux/')) {
    return null;
  }

  const isHome = location.pathname === '/';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none print:hidden transition-colors duration-300"
      style={{ backgroundColor: 'var(--bg-base)' }}
    >
      <Canvas
        camera={{ position: [0, 2.4, 13.2], fov: 44 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        {mode === 'reunion' && <ReunionTerrain theme={theme} isHome={isHome} />}
        {mode === 'constellation' && <ConstellationGraph theme={theme} isHome={isHome} />}
        {mode === 'aperture' && <OpticalAperture theme={theme} isHome={isHome} />}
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
