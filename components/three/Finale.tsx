import { useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Studio } from "./Env";
import { Glass, isSmall } from "./Glass";
import { Splash, liquidMaterial, type SplashHandle } from "./Splash";
import { KiwiSlice, Mango, OrangeSlice, Pineapple, Strawberry } from "./Fruits";
import { rng } from "./textures";
import { FLAVOURS } from "../lib/data";
import { reducedMotion } from "../lib/scroll";

function milkWave(phase: number, width: number, y: number, z: number, thick: number) {
  const U = 220;
  const V = 14;
  const curve = (u: number, out: THREE.Vector3) =>
    out.set(
      (u - 0.5) * width,
      y + Math.sin(u * Math.PI * 3 + phase) * 0.75 + Math.sin(u * 17 + phase) * 0.08,
      z + Math.cos(u * Math.PI * 3 + phase) * 1.7,
    );
  const pos: number[] = [];
  const idx: number[] = [];
  const p = new THREE.Vector3();
  const t = new THREE.Vector3();
  const n = new THREE.Vector3();
  const b = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= U; i++) {
    const u = i / U;
    curve(u, p);
    curve(u + 0.003, t).sub(p).normalize();
    n.crossVectors(up, t).normalize();
    b.crossVectors(t, n).normalize();
    const tr = thick * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.6) * (1 + 0.5 * Math.sin(u * 31 + phase)) + 0.005;
    for (let j = 0; j <= V; j++) {
      const a = (j / V) * Math.PI * 2;
      const c = Math.cos(a) * tr * 0.6;
      const s = Math.sin(a) * tr * 1.7;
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

const FRUITS = [
  <Strawberry scale={0.55} />,
  <Mango scale={0.55} />,
  <Pineapple scale={0.42} />,
  <KiwiSlice scale={0.75} />,
  <OrangeSlice scale={[0.6, 0.55, 0.6]} rotation-x={1.2} />,
];

function World({ progress }: { progress: RefObject<number> }) {
  const glasses = useRef<(THREE.Group | null)[]>([]);
  const fruits = useRef<(THREE.Group | null)[]>([]);
  const waves = useRef<THREE.Group>(null);
  const splash = useRef<SplashHandle>(null);
  const smooth = useRef(0);
  const milk = useMemo(() => liquidMaterial("#fff0d8"), []);
  const geos = useMemo(
    () => [milkWave(0, 17, -1.35, 0, 0.19), milkWave(2.4, 15, -0.7, -0.6, 0.11), milkWave(4.1, 13, -1.8, 0.8, 0.13)],
    [],
  );
  const count = isSmall ? 15 : 25;
  const data = useMemo(() => {
    const r = rng(101);
    return Array.from({ length: count }, (_, i) => ({
      a: (i / count) * Math.PI * 2 + r() * 0.3,
      d: 0.75 + r() * 0.45,
      z: -4 + r() * 7,
      ph: r() * 6,
      kind: (i * 2) % 5,
      s: 0.7 + r() * 0.5,
    }));
  }, [count]);

  useFrame(({ camera, size, clock }, dt) => {
    const target = reducedMotion ? 0.85 : (progress.current ?? 0);
    smooth.current += (target - smooth.current) * (1 - Math.exp(-dt * 7));
    const p = smooth.current;
    const t = reducedMotion ? 0 : clock.elapsedTime;
    const e = THREE.MathUtils.smootherstep(p, 0, 0.85);
    const aspect = size.width / size.height;
    const portrait = aspect < 0.95;
    const halfW = portrait ? 3.6 : 6.6;
    const fit = Math.max(halfW / (Math.tan(THREE.MathUtils.degToRad(17.5)) * aspect), portrait ? 23 : 18);
    camera.position.set(Math.sin((1 - e) * 0.7) * 5, 0.6 + e * 1.1, THREE.MathUtils.lerp(7.5, fit, e));
    camera.lookAt(0, THREE.MathUtils.lerp(0.6, portrait ? 1.3 : 1.65, e), 0);
    FLAVOURS.forEach((_, i) => {
      const g = glasses.current[i];
      if (!g) return;
      let x: number, y: number, z: number;
      if (portrait) {
        // two staggered rows keep every glass large on phones
        const back = i % 2 === 0;
        x = back ? (i / 2 - 1) * 2.35 : (i === 1 ? -1.2 : 1.2);
        y = back ? 1.7 : -2.1;
        z = back ? -2.5 : 1;
      } else {
        x = (i - 2) * 2.55;
        y = 0;
        z = -Math.abs(i - 2) * 0.9 + 0.8;
      }
      const k = THREE.MathUtils.clamp(p * 2.6 - Math.abs(i - 2) * 0.22 + 0.45, 0, 1);
      g.position.set(x, y - (1 - k) * 7 + Math.sin(t * 0.8 + i) * 0.08, z);
      g.rotation.set(0, (i - 2) * -0.12 + (1 - k) * 3, (i - 2) * -0.025);
    });
    data.forEach((d, i) => {
      const g = fruits.current[i];
      if (!g) return;
      const spread = 0.4 + e * 0.6;
      const rx = (portrait ? 3.8 : 7.6) * d.d * spread;
      const ry = (portrait ? 5.8 : 3.8) * d.d * spread;
      const a = d.a + p * 0.9;
      g.position.set(Math.cos(a) * rx, 0.5 + Math.sin(a) * ry + Math.sin(t * 0.7 + d.ph) * 0.2, d.z);
      g.rotation.set(d.ph + t * 0.2, d.ph * 2 + t * 0.15 + p * 3, d.ph);
      g.scale.setScalar(d.s);
    });
    waves.current!.children.forEach((m, i) => {
      const geo = (m as THREE.Mesh).geometry;
      const k = THREE.MathUtils.clamp(p * 2.4 - i * 0.15, 0, 1);
      geo.setDrawRange(0, Math.floor(k * 220) * 14 * 6);
      m.position.y = Math.sin(t * 0.9 + i * 2) * 0.12;
    });
    waves.current!.position.y = portrait ? -1.8 : -0.2;
    splash.current?.set(THREE.MathUtils.clamp(p * 2, 0, 1), t);
  });

  return (
    <>
      {FLAVOURS.map((f, i) => (
        <group key={f.id} ref={(g) => void (glasses.current[i] = g)}>
          <Glass flavour={f.id} scale={0.92} />
        </group>
      ))}
      {data.map((d, i) => (
        <group key={i} ref={(g) => void (fruits.current[i] = g)}>
          {FRUITS[d.kind]}
        </group>
      ))}
      <group ref={waves}>
        {geos.map((g, i) => (
          <mesh key={i} geometry={g} material={milk} />
        ))}
      </group>
      <Splash handle={splash} color="#fff0d8" seed={88} scale={1.15} />
    </>
  );
}

export default function Finale({ progress, active }: { progress: RefObject<number>; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, isSmall ? 1.4 : 1.6]}
      camera={{ fov: 35, near: 0.1, far: 200 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}
      style={{ touchAction: "pan-y" }}
    >
      <Studio />
      <World progress={progress} />
    </Canvas>
  );
}
