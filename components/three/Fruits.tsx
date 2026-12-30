import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import * as T from "./textures";

type G = ThreeElements["group"];

const memo = <V,>(fn: () => V) => {
  let v: V | undefined;
  return () => (v ??= fn());
};

const juicy = (map: THREE.Texture, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.34,
    clearcoat: 0.65,
    clearcoatRoughness: 0.22,
    side: THREE.DoubleSide,
    ...extra,
  });

/* ───────── leaves ───────── */
const leafGeo = memo(() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.2, 0.22, 0.17, 0.65, 0, 1);
  s.bezierCurveTo(-0.17, 0.65, -0.2, 0.22, 0, 0);
  const g = new THREE.ShapeGeometry(s, 16);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setZ(i, y * y * 0.35 + Math.abs(p.getX(i)) * 0.5);
  }
  g.computeVertexNormals();
  return g;
});
const leafMat = memo(
  () => new THREE.MeshPhysicalMaterial({ color: "#2f7a1d", roughness: 0.5, clearcoat: 0.3, side: THREE.DoubleSide }),
);
const pineLeafMat = memo(
  () => new THREE.MeshPhysicalMaterial({ color: "#4c7430", roughness: 0.55, clearcoat: 0.2, side: THREE.DoubleSide }),
);

/* ───────── strawberry ───────── */
function berryPoint(x: number, y: number, z: number, out = new THREE.Vector3()) {
  const t = (y + 1) / 2;
  const w = (0.45 + 0.6 * Math.pow(t, 0.7)) * (0.72 + 0.28 * Math.min(1, t * 2.6));
  const yy = y > 0.55 ? 0.55 + (y - 0.55) * 0.55 : y;
  return out.set(x * w, yy * 1.18, z * w);
}

function deformBerry(g: THREE.BufferGeometry) {
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    berryPoint(p.getX(i), p.getY(i), p.getZ(i), v);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

const berryGeo = memo(() => deformBerry(new THREE.SphereGeometry(1, 56, 40)));
const berryHalfGeo = memo(() => deformBerry(new THREE.SphereGeometry(1, 40, 40, 0, Math.PI)));

const berryFaceGeo = memo(() => {
  const pts: THREE.Vector2[] = [];
  const v = new THREE.Vector3();
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * Math.PI;
    berryPoint(Math.sin(th), Math.cos(th), 0, v);
    pts.push(new THREE.Vector2(v.x, v.y));
  }
  for (let i = N - 1; i > 0; i--) pts.push(new THREE.Vector2(-pts[i].x, pts[i].y));
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts));
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.15 + 0.5, p.getY(i) / 2.25 + 0.52);
  return g;
});

const seedGeo = memo(() => new THREE.SphereGeometry(0.038, 8, 6));
const seedMat = memo(() => new THREE.MeshPhysicalMaterial({ color: "#f2c14a", roughness: 0.35, clearcoat: 0.6 }));
const berrySkinMat = memo(() => juicy(T.strawberrySkin(), { roughness: 0.28, clearcoat: 1 }));
const berryCutMat = memo(() => juicy(T.strawberryCut(), { roughness: 0.45 }));

function Seeds({ half }: { half?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const matrices = useMemo(() => {
    const list: THREE.Matrix4[] = [];
    const n = 150;
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const y = 0.72 - (i / n) * 1.66;
      const rad = Math.sqrt(1 - y * y);
      const a = i * 2.39996;
      const x = Math.cos(a) * rad;
      const z = Math.sin(a) * rad;
      if (half && z < 0.08) continue;
      const p = berryPoint(x, y, z);
      o.position.copy(p).multiplyScalar(1.004);
      o.lookAt(p.clone().multiplyScalar(2));
      o.scale.set(0.8, 1.35, 0.55);
      o.updateMatrix();
      list.push(o.matrix.clone());
    }
    return list;
  }, [half]);
  useLayoutEffect(() => {
    matrices.forEach((m, i) => ref.current!.setMatrixAt(i, m));
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [matrices]);
  return <instancedMesh ref={ref} args={[seedGeo(), seedMat(), matrices.length]} />;
}

function Calyx({ half }: { half?: boolean }) {
  return (
    <group position={[0, 0.9, 0]}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        if (half && Math.sin(a) < 0) return null;
        return (
          <group key={i} rotation={[0, -a + Math.PI / 2, 0]}>
            <mesh geometry={leafGeo()} material={leafMat()} rotation={[1.45 + (i % 2) * 0.25, 0, 0]} scale={[1.1, 0.72, 0.8]} />
          </group>
        );
      })}
      <mesh position={[0, 0.18, 0]} rotation={[0, 0, -0.25]} material={leafMat()}>
        <cylinderGeometry args={[0.04, 0.07, 0.4, 8]} />
      </mesh>
    </group>
  );
}

export function Strawberry(props: G) {
  return (
    <group {...props}>
      <mesh geometry={berryGeo()} material={berrySkinMat()} />
      <Seeds />
      <Calyx />
    </group>
  );
}

export function StrawberryHalf(props: G) {
  return (
    <group {...props}>
      <mesh geometry={berryHalfGeo()} material={berrySkinMat()} />
      <mesh geometry={berryFaceGeo()} material={berryCutMat()} />
      <Seeds half />
      <Calyx half />
    </group>
  );
}

const sliceGeo = memo(() => {
  const face = berryFaceGeo().clone();
  return face;
});
export function StrawberrySlice(props: G) {
  return (
    <group {...props}>
      {[-0.1, -0.05, 0, 0.05, 0.1].map((z, i) => (
        <mesh
          key={z}
          geometry={sliceGeo()}
          material={i === 0 || i === 4 ? berryCutMat() : berrySkinMat()}
          position-z={z}
          scale={i === 0 || i === 4 ? 0.985 : 1}
        />
      ))}
    </group>
  );
}

/* ───────── mango ───────── */
const mangoGeo = memo(() => {
  const g = new THREE.SphereGeometry(1, 56, 44);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const taper = 1 - 0.16 * Math.max(0, -y) + 0.05 * y;
    p.setXYZ(i, x * 0.92 * taper + 0.24 * y * y - 0.1, y * 1.22, z * 0.78 * taper);
  }
  g.computeVertexNormals();
  return g;
});
const mangoMat = memo(() => juicy(T.mangoSkin(), { roughness: 0.38 }));

export function Mango(props: G) {
  return (
    <group {...props}>
      <mesh geometry={mangoGeo()} material={mangoMat()} />
      <mesh position={[0.14, 1.27, 0]} rotation-z={-0.3}>
        <cylinderGeometry args={[0.035, 0.06, 0.22, 8]} />
        <meshStandardMaterial color="#5a3a12" />
      </mesh>
      <mesh geometry={leafGeo()} material={leafMat()} position={[0.14, 1.3, 0]} rotation={[0.4, 0, -1.1]} scale={1.1} />
    </group>
  );
}

const cubeGeo = memo(() => new RoundedBoxGeometry(1, 1, 1, 4, 0.14));
const cubeMat = memo(() => juicy(T.mangoFlesh(), { roughness: 0.22, clearcoat: 1, emissive: "#6a2c00", emissiveIntensity: 0.25 }));
export function MangoCube(props: G) {
  return (
    <group {...props}>
      <mesh geometry={cubeGeo()} material={cubeMat()} />
    </group>
  );
}

/* ───────── pineapple ───────── */
export const PINE_SEGMENTS = 8;
const PINE_H = 2.6;
const pineRadius = (y: number) => 0.88 * Math.sqrt(1 - Math.pow(y / 1.8, 2));

const pineSegGeos = memo(() =>
  Array.from({ length: PINE_SEGMENTS }, (_, i) => {
    const h = PINE_H / PINE_SEGMENTS;
    const cy = -PINE_H / 2 + h * (i + 0.5);
    const g = new THREE.CylinderGeometry(pineRadius(cy + h / 2), pineRadius(cy - h / 2), h, 96, 6, false);
    const p = g.attributes.position;
    const uv = g.attributes.uv;
    const n = g.attributes.normal;
    for (let k = 0; k < p.count; k++) {
      if (Math.abs(n.getY(k)) > 0.95) continue; // caps keep their own UVs
      const x = p.getX(k);
      const z = p.getZ(k);
      const y = p.getY(k) + cy;
      const a = uv.getX(k) * Math.PI * 2;
      const s = 0.95 + 0.11 * Math.pow(T.pineBump(a, y), 0.6);
      p.setXYZ(k, x * s, p.getY(k), z * s);
      uv.setY(k, y / 3 + 0.5);
    }
    g.computeVertexNormals();
    return g;
  }),
);
const pineSkinMat = memo(() => juicy(T.pineappleSkin(), { roughness: 0.5, clearcoat: 0.35 }));
const pineFaceMat = memo(() => juicy(T.pineappleFace(), { roughness: 0.3, emissive: "#3d2a00", emissiveIntensity: 0.3 }));

export function PineSegment({ i, ...props }: G & { i: number }) {
  return (
    <group {...props}>
      <mesh geometry={pineSegGeos()[i]} material={[pineSkinMat(), pineFaceMat(), pineFaceMat()]} />
    </group>
  );
}
export const pineSegmentY = (i: number) => -PINE_H / 2 + (PINE_H / PINE_SEGMENTS) * (i + 0.5);

export function PineCrown(props: G) {
  return (
    <group {...props}>
      {Array.from({ length: 26 }, (_, i) => {
        const a = i * 2.39996;
        const k = i / 26;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh
              geometry={leafGeo()}
              material={pineLeafMat()}
              rotation={[0.85 - k * 0.8, 0, 0]}
              scale={[1.1, 0.75 + k * 0.75, -0.9]}
            />
          </group>
        );
      })}
    </group>
  );
}

export function Pineapple(props: G) {
  return (
    <group {...props}>
      {Array.from({ length: PINE_SEGMENTS }, (_, i) => (
        <PineSegment key={i} i={i} position-y={pineSegmentY(i)} />
      ))}
      <PineCrown position-y={PINE_H / 2 - 0.05} />
    </group>
  );
}

const chunkGeo = memo(() => {
  const s = new THREE.Shape();
  s.absarc(0, -0.65, 1.15, Math.PI * 0.32, Math.PI * 0.68, false);
  s.absarc(0, -0.65, 0.45, Math.PI * 0.68, Math.PI * 0.32, true);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 24 });
  g.center();
  return g;
});
const chunkMat = memo(() => {
  const t = T.mangoFlesh().clone();
  t.repeat.set(0.9, 0.9);
  t.needsUpdate = true;
  return juicy(t, { color: "#fff3a0", roughness: 0.25, clearcoat: 1, emissive: "#4a3800", emissiveIntensity: 0.35 });
});
const chunkRindMat = memo(() => juicy(T.pineappleSkin(), { roughness: 0.5 }));
export function PineChunk(props: G) {
  return (
    <group {...props}>
      <mesh geometry={chunkGeo()} material={[chunkMat(), chunkRindMat()]} />
    </group>
  );
}

/* ───────── kiwi ───────── */
const kiwiSkinMat = memo(
  () => new THREE.MeshPhysicalMaterial({ map: T.kiwiSkin(), bumpMap: T.kiwiSkin(), bumpScale: 2, roughness: 0.8, sheen: 1, sheenColor: new THREE.Color("#d8bd85") }),
);
const kiwiFaceMat = memo(() => juicy(T.kiwiFace(), { roughness: 0.22, clearcoat: 1, emissive: "#1c2b00", emissiveIntensity: 0.3 }));
const kiwiHalfGeo = memo(() => new THREE.SphereGeometry(0.9, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2));
const kiwiFaceGeo = memo(() => new THREE.CircleGeometry(0.9, 48));

/** A half kiwi with its cut face on the y=0 plane, pointing down (-y) */
export function KiwiHalf(props: G) {
  return (
    <group {...props}>
      <mesh geometry={kiwiHalfGeo()} material={kiwiSkinMat()} scale={[1, 1.3, 1]} />
      <mesh geometry={kiwiFaceGeo()} material={kiwiFaceMat()} rotation-x={Math.PI / 2} />
    </group>
  );
}

const kiwiSliceGeo = memo(() => new THREE.CylinderGeometry(0.8, 0.8, 0.16, 48));
export function KiwiSlice(props: G) {
  return (
    <group {...props}>
      <mesh geometry={kiwiSliceGeo()} material={[kiwiSkinMat(), kiwiFaceMat(), kiwiFaceMat()]} rotation-x={Math.PI / 2} />
    </group>
  );
}

/* ───────── orange ───────── */
const orangeSkinMat = memo(() =>
  juicy(T.orangeSkin(), { bumpMap: T.poreBump(), bumpScale: 3, roughness: 0.42, clearcoat: 0.5 }),
);
const orangeFaceMat = memo(() => juicy(T.orangeFace(), { roughness: 0.2, clearcoat: 1, emissive: "#3b1400", emissiveIntensity: 0.3 }));

export const ORANGE_SLICES = 7;
const ORANGE_R = 1.1;
const orangeR = (x: number) => Math.sqrt(Math.max(0.015, ORANGE_R * ORANGE_R - x * x));
export const orangeSliceX = (i: number) => (i - (ORANGE_SLICES - 1) / 2) * ((ORANGE_R * 1.94) / ORANGE_SLICES);

const orangeSliceGeos = memo(() =>
  Array.from({ length: ORANGE_SLICES }, (_, i) => {
    const h = (ORANGE_R * 1.94) / ORANGE_SLICES;
    const x = orangeSliceX(i);
    const g = new THREE.CylinderGeometry(orangeR(x + h / 2), orangeR(x - h / 2), h, 64, 3);
    const p = g.attributes.position;
    const n = g.attributes.normal;
    for (let k = 0; k < p.count; k++) {
      if (Math.abs(n.getY(k)) > 0.95) continue;
      const r = orangeR(x + p.getY(k));
      const s = r / Math.hypot(p.getX(k), p.getZ(k));
      p.setXYZ(k, p.getX(k) * s, p.getY(k), p.getZ(k) * s);
    }
    g.computeVertexNormals();
    return g;
  }),
);

/** Slice i, with its thickness along the local Y axis */
export function OrangeSlice({ i = 3, ...props }: G & { i?: number }) {
  return (
    <group {...props}>
      <mesh geometry={orangeSliceGeos()[i]} material={[orangeSkinMat(), orangeFaceMat(), orangeFaceMat()]} />
    </group>
  );
}

export function Orange(props: G) {
  return (
    <group {...props}>
      {Array.from({ length: ORANGE_SLICES }, (_, i) => (
        <OrangeSlice key={i} i={i} position-x={orangeSliceX(i)} rotation-z={-Math.PI / 2} />
      ))}
      <mesh geometry={leafGeo()} material={leafMat()} position={[0, 1.05, 0]} rotation={[0.9, 0.4, -0.7]} />
    </group>
  );
}

const wedgeSkinGeo = memo(() => new THREE.SphereGeometry(1, 24, 32, 0, 0.75));
const wedgeFaceGeo = memo(() => {
  const g = new THREE.CircleGeometry(1, 40, -Math.PI / 2, Math.PI);
  return g;
});
export function OrangeWedge(props: G) {
  // sphere phi=0 lies on -X, sweeping toward +Z
  return (
    <group {...props}>
      <group position-x={0.55}>
        <mesh geometry={wedgeSkinGeo()} material={orangeSkinMat()} />
        <mesh geometry={wedgeFaceGeo()} material={orangeFaceMat()} rotation-y={Math.PI} />
        <mesh geometry={wedgeFaceGeo()} material={orangeFaceMat()} rotation-y={0.75 + Math.PI} />
      </group>
    </group>
  );
}

export function Float({ children, speed = 1, amp = 0.12, seed = 0, clock }: { children: ReactNode; speed?: number; amp?: number; seed?: number; clock: { t: number } }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const t = clock.t * speed + seed;
    if (!ref.current) return;
    ref.current.position.y = Math.sin(t) * amp;
    ref.current.rotation.x = Math.sin(t * 0.7) * 0.14;
    ref.current.rotation.z = Math.cos(t * 0.5) * 0.12;
  });
  return <group ref={ref}>{children}</group>;
}
