import { useImperativeHandle, useMemo, useRef, type Ref } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { rng } from "./textures";
import { isSmall } from "./Glass";

export interface SplashHandle {
  set: (progress: number, time: number) => void;
}

/** Glossy liquid crown: a wavy sheet that rises into finger-like tips */
function crownGeometry(seed: number) {
  const r = rng(seed);
  const A = 180;
  const H = 18;
  const fingers = 17;
  const heights = Array.from({ length: fingers }, () => 0.22 + r() * 0.62);
  const pos: number[] = [];
  const idx: number[] = [];
  const tips: THREE.Vector3[] = [];
  const shape = (a: number) => {
    const u = (a / (Math.PI * 2)) * fingers;
    const i = Math.floor(u) % fingers;
    const local = u - Math.floor(u);
    const spike = Math.pow(Math.sin(local * Math.PI), 9);
    return 0.2 + 0.07 * Math.sin(a * 5 + seed) + 0.05 * Math.sin(a * 11) + spike * heights[i];
  };
  for (let j = 0; j <= H; j++) {
    const h = j / H;
    for (let i = 0; i <= A; i++) {
      const a = (i / A) * Math.PI * 2;
      const height = shape(a);
      const rad = 0.75 + Math.pow(h, 0.6) * 0.8 + h * h * h * height * 0.6 + 0.04 * Math.sin(a * 9 + h * 4);
      pos.push(Math.cos(a) * rad, h * height, Math.sin(a) * rad);
      if (j < H && i < A) {
        const k = j * (A + 1) + i;
        idx.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1);
      }
    }
  }
  for (let i = 0; i < fingers; i++) {
    const a = ((i + 0.5) / fingers) * Math.PI * 2;
    const height = shape(a);
    const rad = 1.55 + height * 0.6 + 0.04 * Math.sin(a * 9 + 4);
    tips.push(new THREE.Vector3(Math.cos(a) * rad, height, Math.sin(a) * rad));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return { g, tips };
}

/** A tapered spiralling ribbon of liquid */
function ribbonGeometry(start: number, turns: number, y0: number, y1: number, radius: number, thick: number) {
  const U = 140;
  const V = 14;
  const curve = (u: number, out: THREE.Vector3) => {
    const a = start + u * Math.PI * 2 * turns;
    const rr = radius + Math.sin(u * 9 + start) * 0.14;
    return out.set(Math.cos(a) * rr, y0 + (y1 - y0) * u + Math.sin(u * 13 + start) * 0.1, Math.sin(a) * rr);
  };
  const pos: number[] = [];
  const idx: number[] = [];
  const p = new THREE.Vector3();
  const q = new THREE.Vector3();
  const t = new THREE.Vector3();
  const n = new THREE.Vector3();
  const b = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= U; i++) {
    const u = i / U;
    curve(u, p);
    curve(u + 0.004, q);
    t.subVectors(q, p).normalize();
    n.crossVectors(up, t).normalize();
    b.crossVectors(t, n).normalize();
    const w = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7) * (1 + 0.45 * Math.sin(u * 23 + start * 3));
    const tr = thick * w + 0.004;
    for (let j = 0; j <= V; j++) {
      const phi = (j / V) * Math.PI * 2;
      const c = Math.cos(phi) * tr * 0.55;
      const s = Math.sin(phi) * tr * 1.5; // flattened into a sheet
      pos.push(p.x + n.x * c + b.x * s, p.y + n.y * c + b.y * s, p.z + n.z * c + b.z * s);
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
}

export const liquidMaterial = (color: string) =>
  new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.1,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.5,
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.14,
    side: THREE.DoubleSide,
  });

const dropGeo = new THREE.SphereGeometry(1, 14, 10);

export function Splash({
  color,
  seed = 3,
  handle,
  ...props
}: ThreeElements["group"] & { color: string; seed?: number; handle: Ref<SplashHandle> }) {
  const mat = useMemo(() => liquidMaterial(color), [color]);
  const crown = useMemo(() => crownGeometry(seed), [seed]);
  const ribbons = useMemo(
    () => [
      ribbonGeometry(seed, 0.85, -1.5, -0.1, 1.55, 0.13),
      ribbonGeometry(seed + 2.4, 0.7, -1.2, 0.7, 1.42, 0.085),
      ribbonGeometry(seed + 4.3, 0.6, -1.65, -0.9, 1.9, 0.11),
    ],
    [seed],
  );
  const count = isSmall ? 45 : 90;
  const drops = useMemo(() => {
    const r = rng(seed * 31 + 5);
    return Array.from({ length: count }, () => ({
      a: r() * Math.PI * 2,
      dist: 1.3 + r() * r() * 2.4,
      h: -1.5 + r() * 2.8,
      s: 0.014 + Math.pow(r(), 3) * 0.075,
      ph: r() * 6,
    }));
  }, [seed, count]);

  const root = useRef<THREE.Group>(null);
  const crownRef = useRef<THREE.Group>(null);
  const ribbonRef = useRef<THREE.Group>(null);
  const dropRef = useRef<THREE.InstancedMesh>(null);
  const o = useMemo(() => new THREE.Object3D(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const dir = useMemo(() => new THREE.Vector3(), []);

  useImperativeHandle(
    handle,
    () => ({
      set(progress: number, time: number) {
        if (!root.current) return;
        const p = THREE.MathUtils.clamp(progress, 0, 1);
        root.current.visible = p > 0.005;
        if (!root.current.visible) return;
        const e = 1 - Math.pow(1 - p, 3);
        const c = crownRef.current!;
        c.scale.set(0.45 + 0.55 * e, e * (1 + Math.sin(time * 1.6) * 0.035), 0.45 + 0.55 * e);
        c.rotation.y = time * 0.06 + e * 0.8;
        const rg = ribbonRef.current!;
        rg.children.forEach((m, i) => {
          const g = (m as THREE.Mesh).geometry;
          const total = g.index!.count;
          g.setDrawRange(0, Math.floor((total * THREE.MathUtils.clamp(e * 1.15 - i * 0.07, 0, 1)) / 84) * 84);
          m.rotation.y = e * 1.6 + time * (0.12 + i * 0.04) * (i % 2 ? -1 : 1);
        });
        const d = dropRef.current!;
        drops.forEach((k, i) => {
          const dist = 0.6 + (k.dist - 0.6) * e;
          const y = -1.5 + (k.h + 1.5) * e + Math.sin(time * 1.1 + k.ph) * 0.07;
          o.position.set(Math.cos(k.a) * dist, y, Math.sin(k.a) * dist);
          dir.set(Math.cos(k.a) * 0.8, (k.h + 0.4) * 0.6, Math.sin(k.a) * 0.8).normalize();
          o.quaternion.setFromUnitVectors(up, dir);
          const s = k.s * Math.min(1, p * 2.5);
          o.scale.set(s, s * 1.55, s);
          o.updateMatrix();
          d.setMatrixAt(i, o.matrix);
        });
        d.instanceMatrix.needsUpdate = true;
      },
    }),
    [drops, o, up, dir],
  );

  return (
    <group {...props}>
      <group ref={root} visible={false}>
        <group ref={crownRef} position-y={-1.68}>
          <mesh geometry={crown.g} material={mat} />
          {crown.tips.map((t, i) => (
            <group key={i} position={t}>
              <mesh geometry={dropGeo} material={mat} scale={0.042 + (i % 3) * 0.01} />
              <mesh geometry={dropGeo} material={mat} scale={0.024} position={[t.x * 0.08, 0.2 + (i % 4) * 0.07, t.z * 0.08]} />
            </group>
          ))}
        </group>
        {/* pool under the glass */}
        <mesh position-y={-1.69} material={mat} scale={[1.55, 0.05, 1.55]} geometry={dropGeo} />
        <group ref={ribbonRef}>
          {ribbons.map((g, i) => (
            <mesh key={i} geometry={g} material={mat} />
          ))}
        </group>
        <instancedMesh ref={dropRef} args={[dropGeo, mat, count]} frustumCulled={false} />
      </group>
    </group>
  );
}
