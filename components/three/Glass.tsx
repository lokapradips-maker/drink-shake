import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import * as T from "./textures";
import { getFlavour, type FlavourId } from "../lib/data";
import { KiwiSlice, MangoCube, OrangeSlice, PineChunk, Strawberry } from "./Fruits";

export const isSmall = typeof window !== "undefined" && window.innerWidth < 768;

const memo = <V,>(fn: () => V) => {
  let v: V | undefined;
  return () => (v ??= fn());
};

/** Outer glass radius at height y */
const radiusAt = (y: number) => 0.66 + 0.36 * THREE.MathUtils.clamp((y + 1.6) / 3.2, 0, 1) ** 0.9;

const v2 = (x: number, y: number) => new THREE.Vector2(x, y);

const shellGeo = memo(() => {
  const pts = [v2(0.001, -1.66), v2(0.5, -1.67), v2(0.63, -1.65), v2(0.685, -1.58)];
  for (let i = 0; i <= 30; i++) {
    const y = -1.5 + (i / 30) * 3.08;
    pts.push(v2(radiusAt(y), y));
  }
  pts.push(v2(radiusAt(1.6) + 0.025, 1.62), v2(radiusAt(1.6) + 0.012, 1.655), v2(radiusAt(1.6) - 0.025, 1.64));
  return new THREE.LatheGeometry(pts, 80);
});

const liquidGeo = memo(() => {
  const pts = [v2(0.001, -1.42), v2(0.52, -1.42), v2(0.62, -1.37)];
  for (let i = 0; i <= 30; i++) {
    const y = -1.3 + (i / 30) * 2.77;
    pts.push(v2(radiusAt(y) - 0.035, y));
  }
  pts.push(v2(radiusAt(1.47) - 0.1, 1.52), v2(0.5, 1.53), v2(0.001, 1.56));
  const g = new THREE.LatheGeometry(pts, 80);
  const uv = g.attributes.uv;
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + 1.45) / 3);
  return g;
});

const rimMat = memo(
  () =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; varying float vY;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          vN = normalize(normalMatrix * normal); vV = -mv.xyz; vY = position.y;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; varying float vY;
        void main(){
          vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
          float f = 1.0 - abs(dot(n, normalize(vV)));
          float fres = pow(f, 3.2) * 0.75;
          float fade = smoothstep(-1.7,-1.1,vY) * (1.0 - smoothstep(1.1,1.65,vY));
          float s1 = smoothstep(0.075, 0.0, abs(n.x + 0.66)) * 0.6 * fade;
          float s2 = smoothstep(0.022, 0.0, abs(n.x + 0.5)) * 0.35 * fade;
          float s3 = smoothstep(0.05, 0.0, abs(n.x - 0.74)) * 0.3 * fade;
          float lip = smoothstep(0.035, 0.0, abs(vY - 1.63)) * 0.6;
          float base = (1.0 - smoothstep(-1.5,-1.4,vY)) * 0.16;
          float a = clamp(0.025 + fres + s1 + s2 + s3 + lip + base, 0.0, 0.92);
          gl_FragColor = vec4(mix(vec3(1.0,0.93,0.86), vec3(1.0), s1 + lip), a);
          #include <colorspace_fragment>
        }`,
      side: THREE.DoubleSide,
    }),
);

const dropGeo = memo(() => new THREE.SphereGeometry(1, 10, 8));
const dropMat = memo(
  () =>
    new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      roughness: 0.02,
      metalness: 0.1,
      transparent: true,
      opacity: 0.38,
      envMapIntensity: 3,
      clearcoat: 1,
      depthWrite: false,
    }),
);

function Condensation() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = isSmall ? 160 : 340;
  useLayoutEffect(() => {
    const r = T.rng(91);
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2;
      const y = -1.35 + Math.pow(r(), 1.15) * 2.65;
      const rad = radiusAt(y) + 0.004;
      const big = r() > 0.95;
      const s = big ? 0.028 + r() * 0.018 : 0.006 + r() * 0.015;
      o.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      o.lookAt(0, y, 0);
      o.scale.set(s, s * (big ? 1.7 : 1.15), s * 0.55);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [count]);
  return <instancedMesh ref={ref} args={[dropGeo(), dropMat(), count]} renderOrder={3} />;
}

/* ───────── whipped cream: piped star-nozzle swirl ───────── */
const creamGeo = memo(() => {
  const U = 280;
  const V = 56;
  const curve = (s: number, out: THREE.Vector3) => {
    const a = s * Math.PI * 2 * 3.4;
    const R = 0.68 * Math.pow(1 - s, 0.85);
    return out.set(Math.cos(a) * R, s * 1.02, Math.sin(a) * R);
  };
  const pos: number[] = [];
  const idx: number[] = [];
  const p = new THREE.Vector3();
  const q = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const n = new THREE.Vector3();
  const b = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= U; i++) {
    const s = i / U;
    curve(s, p);
    curve(Math.min(1, s + 0.002), q);
    curve(Math.max(0, s - 0.002), tan);
    tan.subVectors(q, tan).normalize();
    n.crossVectors(up, tan).normalize();
    b.crossVectors(tan, n).normalize();
    const tr = (0.27 * Math.pow(1 - s, 0.5) + 0.012) * Math.min(1, s * 14 + 0.35);
    for (let j = 0; j <= V; j++) {
      const phi = (j / V) * Math.PI * 2;
      const rr = tr * (1 + 0.17 * Math.cos(8 * phi + s * 26));
      pos.push(
        p.x + (n.x * Math.cos(phi) + b.x * Math.sin(phi)) * rr,
        p.y + (n.y * Math.cos(phi) + b.y * Math.sin(phi)) * rr,
        p.z + (n.z * Math.cos(phi) + b.z * Math.sin(phi)) * rr,
      );
      if (i < U && j < V) {
        const k = i * (V + 1) + j;
        idx.push(k, k + V + 1, k + 1, k + 1, k + V + 1, k + V + 2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
});
const creamMat = memo(
  () =>
    new THREE.MeshPhysicalMaterial({
      color: "#fff3e0",
      roughness: 0.55,
      sheen: 0.6,
      sheenColor: new THREE.Color("#ffffff"),
      emissive: "#5a4434",
      emissiveIntensity: 0.22,
      side: THREE.DoubleSide,
    }),
);

function Garnish({ id }: { id: FlavourId }) {
  switch (id) {
    case "strawberry":
      return (
        <>
          <Strawberry position={[0.86, 1.82, 0.42]} rotation={[0.15, -0.3, -0.35]} scale={0.4} />
          <Strawberry position={[0.02, 2.66, 0]} rotation={[0, 0, 0.15]} scale={0.19} />
        </>
      );
    case "mango":
      return (
        <>
          <MangoCube position={[0.52, 2.0, 0.38]} rotation={[0.4, 0.6, 0.2]} scale={0.32} />
          <MangoCube position={[-0.4, 2.05, 0.42]} rotation={[-0.3, 0.2, 0.5]} scale={0.27} />
          <MangoCube position={[0.05, 2.65, 0.02]} rotation={[0.6, 0.7, 0.4]} scale={0.24} />
        </>
      );
    case "pineapple":
      return (
        <>
          <PineChunk position={[0.95, 1.8, 0.25]} rotation={[0, -0.25, -0.75]} scale={0.95} />
          <PineChunk position={[0.1, 2.55, 0.05]} rotation={[0.2, 0.5, 0.3]} scale={0.45} />
        </>
      );
    case "kiwi":
      return (
        <>
          <KiwiSlice position={[0.93, 1.82, 0.3]} rotation={[0, -0.35, -0.3]} scale={0.66} />
          <KiwiSlice position={[-0.1, 2.5, 0.15]} rotation={[-0.3, 0.3, 0.4]} scale={0.34} />
        </>
      );
    case "orange":
      return (
        <>
          <OrangeSlice position={[0.98, 1.8, 0.25]} rotation={[Math.PI / 2, -0.35, -0.3]} scale={[0.62, 0.45, 0.62]} />
          <OrangeSlice position={[-0.08, 2.48, 0.15]} rotation={[1.25, 0.3, 0.3]} scale={[0.32, 0.3, 0.32]} />
        </>
      );
  }
}

export function Glass({ flavour: id, ...props }: ThreeElements["group"] & { flavour: FlavourId }) {
  const f = getFlavour(id);
  const liquidMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: T.shakeTexture(id, f.liquid),
        roughness: 0.3,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        sheen: 0.3,
        emissive: new THREE.Color(f.liquid),
        emissiveIntensity: 0.1,
        side: THREE.DoubleSide,
      }),
    [id, f.liquid],
  );
  const straw = useMemo(() => new THREE.MeshPhysicalMaterial({ map: T.strawTexture(f.accent), roughness: 0.3, clearcoat: 0.6 }), [f.accent]);
  const label = useMemo(() => new THREE.MeshBasicMaterial({ map: T.labelTexture(), transparent: true, depthWrite: false, toneMapped: false }), []);

  return (
    <group {...props}>
      <mesh geometry={liquidGeo()} material={liquidMat} />
      {/* brand print */}
      <mesh material={label} renderOrder={1}>
        <cylinderGeometry args={[radiusAt(0.3) + 0.006, radiusAt(-0.25) + 0.006, 0.55, 48, 1, true, -1.15, 2.3]} />
      </mesh>
      <mesh geometry={shellGeo()} material={rimMat()} renderOrder={2} />
      <Condensation />
      {/* cream */}
      <mesh position-y={1.52} scale={[1, 0.32, 1]} material={creamMat()}>
        <sphereGeometry args={[0.9, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh geometry={creamGeo()} material={creamMat()} position-y={1.72} />
      {/* straw */}
      <mesh position={[-0.55, 2.05, -0.12]} rotation={[0, 0, 0.27]} material={straw}>
        <cylinderGeometry args={[0.085, 0.085, 2.3, 24]} />
      </mesh>
      <Garnish id={id} />
    </group>
  );
}
