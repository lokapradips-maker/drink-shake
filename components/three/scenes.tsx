import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { Glass, isSmall } from "./Glass";
import { Splash, liquidMaterial, type SplashHandle } from "./Splash";
import {
  Float,
  KiwiHalf,
  KiwiSlice,
  Mango,
  MangoCube,
  ORANGE_SLICES,
  Orange,
  OrangeSlice,
  OrangeWedge,
  PINE_SEGMENTS,
  PineChunk,
  PineCrown,
  PineSegment,
  Strawberry,
  StrawberryHalf,
  StrawberrySlice,
  orangeSliceX,
  pineSegmentY,
} from "./Fruits";
import { activeScene, clock, lerp, localTime, setShot, useTimeline } from "./rig";
import { rng } from "./textures";
import { HERO_VH, reducedMotion, stage } from "../lib/scroll";

type Refs = (THREE.Group | null)[];
type V3 = [number, number, number];

/* ═════════════ HERO — timed cinematic intro + scroll exit ═════════════ */
const HERO_BERRIES: { p: V3; s: number; from: V3 }[] = [
  { p: [-2.35, 1.75, 0.2], s: 0.46, from: [0, 1.3, 1.2] },
  { p: [2.5, 1.2, 0.8], s: 0.55, from: [9, 4, 2] },
  { p: [2.15, -1.25, 1.6], s: 0.38, from: [8, -5, 4] },
  { p: [-2.0, -0.9, 1.4], s: 0.33, from: [-8, -4, 3] },
  { p: [3.0, 2.6, -2.5], s: 0.5, from: [8, 7, -3] },
  { p: [-2.8, 0.45, -2.8], s: 0.42, from: [-10, 2, -3] },
  { p: [1.25, 3.05, -0.8], s: 0.24, from: [3, 9, 0] },
];

export function HeroScene() {
  const s = useMemo(
    () => ({ cx: 0, cy: 1.5, cz: 3.9, ty: 1.3, gy: -7.5, gr: -2.2, fly: 0, splash: 0 }),
    [],
  );
  const root = useRef<THREE.Group>(null);
  const glass = useRef<THREE.Group>(null);
  const berries = useRef<Refs>([]);
  const drip = useRef<THREE.Mesh>(null);
  const splash = useRef<SplashHandle>(null);
  const dripMat = useMemo(() => liquidMaterial("#f4819b"), []);

  useEffect(() => {
    const end = { cy: 0.55, cz: 10.2, ty: 0.45, gy: 0, gr: 0, fly: 1, splash: 1 };
    if (reducedMotion || stage.units > 20) {
      Object.assign(s, end);
      return;
    }
    const tl = gsap.timeline({ delay: 0.25 });
    tl.to(s, { fly: 1, duration: 2.8, ease: "power2.inOut" }, 0.5)
      .to(s, { cz: 10.2, cy: 0.55, ty: 0.45, duration: 3.1, ease: "power3.inOut" }, 0.35)
      .to(s, { gy: 0, gr: 0, duration: 2.4, ease: "power3.out" }, 1.1)
      .to(s, { splash: 1, duration: 2.2, ease: "power2.out" }, 2.1);
    return () => {
      tl.kill();
    };
  }, [s]);

  useFrame(() => {
    const h = reducedMotion ? (activeScene() === -1 ? 0 : 1) : THREE.MathUtils.clamp(stage.units / HERO_VH, 0, 1.2);
    root.current!.visible = h < 1.05;
    if (!root.current!.visible) return;
    const e = h * h;
    const t = clock.t;
    glass.current!.position.set(0, s.gy - e * 7 + Math.sin(t * 0.9) * 0.07, -e * 4);
    glass.current!.rotation.set(0.02, s.gr + Math.sin(t * 0.35) * 0.18 + h * 2.2, -0.075 + Math.sin(t * 0.6) * 0.015 - h * 0.5);
    HERO_BERRIES.forEach((b, i) => {
      const g = berries.current[i];
      if (!g) return;
      const k = THREE.MathUtils.clamp(s.fly * 1.15 - i * 0.02, 0, 1);
      const spread = 1 + h * 2.4;
      g.position.set(
        lerp(b.from[0], b.p[0], k) * spread,
        lerp(b.from[1], b.p[1], k) * (1 + h * 0.8),
        lerp(b.from[2], b.p[2], k) + h * 3,
      );
      g.scale.setScalar(i === 0 ? lerp(0.8, b.s, k) : b.s);
      g.rotation.set(i * 0.7 + t * 0.12 + h * 3, i * 1.9 + (1 - k) * 4 + t * 0.18, Math.sin(i * 2) * 0.6);
    });
    // a single drop falling into the cream
    const d = (t * 0.55) % 1;
    drip.current!.position.set(0.28, 4.9 - d * d * 2.6, 0.1);
    drip.current!.visible = s.splash > 0.9 && h < 0.15 && !reducedMotion;
    splash.current?.set(s.splash * (1 - h), t);
    if (activeScene() === -1) setShot(s.cx + Math.sin(t * 0.25) * 0.15, s.cy, s.cz - h * 1.5, 0, s.ty);
  });

  return (
    <group ref={root}>
      <group ref={glass}>
        <Glass flavour="strawberry" />
      </group>
      <Splash handle={splash} color="#f58aa2" seed={7} />
      <mesh ref={drip} material={dripMat} scale={[0.07, 0.13, 0.07]}>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>
      {HERO_BERRIES.map((_, i) => (
        <group key={i} ref={(g) => void (berries.current[i] = g)}>
          <Float clock={clock} seed={i * 1.7} amp={0.35} speed={0.8}>
            <Strawberry />
          </Float>
        </group>
      ))}
    </group>
  );
}

/* ═════════════ 01 STRAWBERRY — approach, split, pour, macro ═════════════ */
const PIECES: { kind: 0 | 1; to: V3; rot: V3; s: number }[] = [
  { kind: 0, to: [-2.35, 2.0, 0.2], rot: [0.2, Math.PI + 0.45, 0.45], s: 0.85 },
  { kind: 0, to: [2.9, -0.2, 0.9], rot: [-0.1, Math.PI - 0.5, -0.4], s: 0.75 },
  { kind: 1, to: [-1.9, -1.5, 1.6], rot: [0.5, 0.7, 2.2], s: 0.5 },
  { kind: 1, to: [2.5, 2.35, -0.6], rot: [-0.4, -0.5, 4.1], s: 0.65 },
  { kind: 1, to: [-1.9, 3.0, -1.6], rot: [0.9, 0.2, 1.1], s: 0.55 },
  { kind: 1, to: [3.7, 1.2, -2.2], rot: [0.1, 0.9, 5.2], s: 0.7 },
  { kind: 1, to: [-3.0, -0.6, -2.6], rot: [0.7, -0.8, 3.0], s: 0.7 },
  { kind: 1, to: [1.9, -1.55, 2.1], rot: [-0.6, 0.4, 0.8], s: 0.36 },
];
const FALLERS: V3[] = [
  [-2.4, 0, -0.5], [1.9, 2.4, 0.6], [-1.6, 4.1, 0.9], [2.7, 5.3, -1.5], [-3.3, 6.2, -1], [0.9, 7.1, -2.4],
];

export function StrawberryScene() {
  const { s, seek } = useTimeline(
    { bx: 2.5, by: 0.3, bz: -26, br: 0, split: 0, gy: -8, fall: 0, splash: 0, cx: 0, cy: 0.55, cz: 10, tx: 0, ty: 0.45, out: 0 },
    (key) => {
      key({ bx: 0, by: 0.55, bz: 3.1, br: 5.2 }, -0.18, 0.2, "power2.out");
      key({ split: 1 }, 0.21, 0.4, "power3.out");
      key({ gy: 0 }, 0.3, 0.52, "power3.out");
      key({ fall: 1 }, 0.34, 0.95, "none");
      key({ splash: 1 }, 0.43, 0.66, "power1.out");
      key({ cx: 1.3, cy: 2.1, cz: 4.9, tx: 0.55, ty: 1.75 }, 0.5, 0.62);
      key({ cx: -0.4, cy: 0.7, cz: 10.4, tx: 0, ty: 0.45 }, 0.63, 0.75);
      key({ cx: 0.5 }, 0.75, 0.88, "none");
      key({ out: 1 }, 0.87, 1.02, "power2.in");
    },
  );
  const root = useRef<THREE.Group>(null);
  const whole = useRef<THREE.Group>(null);
  const glass = useRef<THREE.Group>(null);
  const pieces = useRef<Refs>([]);
  const fallers = useRef<Refs>([]);
  const splash = useRef<SplashHandle>(null);

  useFrame(() => {
    const l = localTime(0);
    root.current!.visible = l !== null;
    if (l === null) return;
    seek(l);
    const t = clock.t;
    whole.current!.visible = s.split < 0.015;
    whole.current!.position.set(s.bx, s.by, s.bz);
    whole.current!.rotation.set(0.15 + Math.sin(s.br) * 0.1, s.br + t * 0.1, -0.25);
    PIECES.forEach((p, i) => {
      const g = pieces.current[i]!;
      const k = s.split;
      g.visible = k >= 0.015;
      const drift = Math.sin(t * 0.8 + i * 1.3) * 0.12 * k;
      g.position.set(lerp(i % 2 ? 0.25 : -0.25, p.to[0], k), lerp(0.55, p.to[1], k) + drift, lerp(3.1, p.to[2], k));
      g.rotation.set(p.rot[0] * k + drift, i < 2 ? lerp(Math.PI, p.rot[1], k) : p.rot[1] * k + t * 0.15, p.rot[2] * k);
      g.scale.setScalar(lerp(i < 2 ? 1.5 : 0.3, p.s, k));
    });
    FALLERS.forEach((f, i) => {
      const g = fallers.current[i]!;
      g.visible = s.fall > 0.001;
      g.position.set(f[0], 6.5 + f[1] - s.fall * 13, f[2]);
      g.rotation.set(s.fall * 6 + i, i * 2, s.fall * 4 - i);
    });
    glass.current!.position.y = s.gy + Math.sin(t * 0.9) * 0.05;
    glass.current!.rotation.set(0, lerp(-2, 0, (s.gy + 8) / 8) + (s.cx - 0.2) * 0.12, 0.03);
    root.current!.position.x = -s.out * 15;
    root.current!.rotation.z = s.out * 0.5;
    splash.current?.set(s.splash, t);
    if (activeScene() === 0) setShot(s.cx, s.cy, s.cz, s.tx, s.ty);
  });

  return (
    <group ref={root}>
      <group ref={whole} scale={1.55}>
        <Strawberry />
      </group>
      {PIECES.map((p, i) => (
        <group key={i} ref={(g) => void (pieces.current[i] = g)}>
          {p.kind === 0 ? <StrawberryHalf /> : <StrawberrySlice />}
        </group>
      ))}
      {FALLERS.map((_, i) => (
        <group key={i} ref={(g) => void (fallers.current[i] = g)}>
          <Strawberry scale={0.34} />
        </group>
      ))}
      <group ref={glass}>
        <Glass flavour="strawberry" />
      </group>
      <Splash handle={splash} color="#f58aa2" seed={11} />
    </group>
  );
}

/* ═════════════ 02 MANGO — fly-in, dice, rain, orbit ═════════════ */
export function MangoScene() {
  const { s, seek } = useTimeline(
    { mx: -12, my: 3.5, mz: -2, mr: 0, morph: 0, fall: 0, gy: -8, splash: 0, orbit: -0.85, rad: 12, cy: 0.9, out: 0 },
    (key) => {
      key({ mx: 0, my: 0.6, mz: 2.8, mr: 6.6 }, -0.1, 0.2, "power3.out");
      key({ morph: 1 }, 0.21, 0.38, "power2.out");
      key({ fall: 1 }, 0.3, 1.02, "none");
      key({ gy: 0 }, 0.31, 0.53, "back.out(1.1)");
      key({ splash: 1 }, 0.43, 0.66, "power1.out");
      key({ orbit: 0.75, rad: 7.6, cy: 1.7 }, 0.38, 0.6, "sine.inOut");
      key({ orbit: 0.1, rad: 10.4, cy: 0.7 }, 0.6, 0.76, "sine.inOut");
      key({ orbit: -0.3 }, 0.76, 0.9, "none");
      key({ out: 1 }, 0.88, 1.02, "power2.in");
    },
  );
  const count = isSmall ? 12 : 20;
  const cubes = useMemo(() => {
    const r = rng(52);
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + r() * 0.4;
      const d = 2 + r() * 2;
      return { x: Math.cos(a) * d, y: (r() - 0.5) * 7, z: Math.sin(a) * d * 0.8, s: 0.26 + r() * 0.32, rx: r() * 6, ry: r() * 6 };
    });
  }, [count]);
  const root = useRef<THREE.Group>(null);
  const mango = useRef<THREE.Group>(null);
  const glass = useRef<THREE.Group>(null);
  const refs = useRef<Refs>([]);
  const splash = useRef<SplashHandle>(null);

  useFrame(() => {
    const l = localTime(1);
    root.current!.visible = l !== null;
    if (l === null) return;
    seek(l);
    const t = clock.t;
    const shrink = Math.max(0, 1 - s.morph * 2.2);
    mango.current!.visible = shrink > 0.001;
    mango.current!.position.set(s.mx, s.my, s.mz);
    mango.current!.rotation.set(s.mr * 0.5, s.mr, -0.45 + Math.sin(t) * 0.05);
    mango.current!.scale.setScalar(1.5 * shrink);
    cubes.forEach((c, i) => {
      const g = refs.current[i]!;
      g.visible = s.morph > 0.01;
      const y = ((((c.y - s.fall * 9 + 4) % 9) + 9) % 9) - 4;
      g.position.set(lerp(0, c.x, s.morph), lerp(0.6, y, s.morph), lerp(2.8, c.z, s.morph));
      g.rotation.set(c.rx + s.fall * 5 + t * 0.1, c.ry + s.fall * 3 + t * 0.14, s.morph * 2);
      g.scale.setScalar(c.s * Math.min(1, s.morph * 3) * lerp(1.8, 1, s.morph));
    });
    glass.current!.position.y = s.gy + Math.sin(t * 0.9) * 0.05;
    splash.current?.set(s.splash, t);
    root.current!.position.y = -s.out * 13;
    if (activeScene() === 1) setShot(Math.sin(s.orbit) * s.rad, s.cy, Math.cos(s.orbit) * s.rad);
  });

  return (
    <group ref={root}>
      <group ref={mango}>
        <Mango />
      </group>
      {cubes.map((_, i) => (
        <group key={i} ref={(g) => void (refs.current[i] = g)}>
          <MangoCube />
        </group>
      ))}
      <group ref={glass}>
        <Glass flavour="mango" />
      </group>
      <Splash handle={splash} color="#ffb31a" seed={23} />
    </group>
  );
}

/* ═════════════ 03 PINEAPPLE — macro, slice apart, chunk burst, pull-out ═════════════ */
export function PineappleScene() {
  const { s, seek } = useTimeline(
    { py: 8, pr: -3, sep: 0, ring: 0, chunks: 0, gs: 0, splash: 0, cx: 0.7, cy: 0.6, cz: 5.4, ty: 0.3, out: 0 },
    (key) => {
      key({ py: 0.1, pr: 0 }, -0.14, 0.11, "power3.out");
      key({ pr: 2.6, cx: -0.6, cy: 0.1 }, 0.11, 0.22, "none");
      key({ sep: 1 }, 0.19, 0.39, "power2.inOut");
      key({ cx: 0, cz: 11.5, cy: 0.8, ty: 0.5 }, 0.17, 0.42);
      key({ ring: 1 }, 0.38, 0.58);
      key({ chunks: 1 }, 0.36, 0.66, "power2.out");
      key({ gs: 1 }, 0.42, 0.62, "power3.out");
      key({ splash: 1 }, 0.52, 0.73, "power1.out");
      key({ cz: 10.3, cy: 0.7 }, 0.58, 0.76);
      key({ pr: 4.2, cx: -0.7 }, 0.68, 0.9, "none");
      key({ out: 1 }, 0.88, 1.02, "power2.in");
    },
  );
  const count = isSmall ? 10 : 16;
  const chunks = useMemo(() => {
    const r = rng(77);
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + r() * 0.5;
      const z = -2.5 + r() * 7;
      const d = z > 2 ? 2.3 + r() : 2.2 + r() * 2.4;
      return { x: Math.cos(a) * d, y: 0.4 + Math.sin(a) * d * 0.8, z, s: 0.55 + r() * 0.45, rx: r() * 6, ry: r() * 6 };
    });
  }, [count]);
  const root = useRef<THREE.Group>(null);
  const segs = useRef<Refs>([]);
  const crown = useRef<THREE.Group>(null);
  const glass = useRef<THREE.Group>(null);
  const refs = useRef<Refs>([]);
  const splash = useRef<SplashHandle>(null);

  useFrame(() => {
    const l = localTime(2);
    root.current!.visible = l !== null;
    if (l === null) return;
    seek(l);
    const t = clock.t;
    for (let i = 0; i < PINE_SEGMENTS; i++) {
      const g = segs.current[i]!;
      const home = pineSegmentY(i);
      // stacked → separated column → halo of slices behind the product
      const a = (i / PINE_SEGMENTS) * Math.PI * 2 + s.pr * 0.35 + 0.4;
      const sx = Math.sin(i * 1.9) * s.sep * 0.7;
      const sy = s.py + home * (1 + s.sep * 1.25);
      g.position.set(lerp(sx, Math.cos(a) * 3.9, s.ring), lerp(sy, 0.5 + Math.sin(a) * 2.9, s.ring), lerp(1, -2.4, s.ring));
      g.rotation.set(lerp(s.sep * 0.55, Math.PI / 2 - 0.35, s.ring), s.pr + i * s.sep * 0.5 + t * 0.15 * s.ring, lerp(0, a * 0.3, s.ring));
      g.scale.setScalar(lerp(1.15, 0.78, s.ring));
    }
    const cr = crown.current!;
    cr.position.set(lerp(0, -0.5, s.ring), s.py + 1.45 * (1 + s.sep * 1.6) + s.ring * 4, lerp(1, -4, s.ring));
    cr.rotation.y = s.pr;
    chunks.forEach((c, i) => {
      const g = refs.current[i]!;
      g.visible = s.chunks > 0.005;
      g.position.set(c.x * s.chunks, lerp(0.3, c.y, s.chunks) + Math.sin(t + i) * 0.1, lerp(-5, c.z, s.chunks));
      g.rotation.set(c.rx + s.chunks * 3 + t * 0.2, c.ry + s.chunks * 2, c.rx);
      g.scale.setScalar(c.s * s.chunks);
    });
    glass.current!.visible = s.gs > 0.005;
    glass.current!.scale.setScalar(s.gs);
    glass.current!.rotation.set(0, (1 - s.gs) * -6.28, -0.04);
    glass.current!.position.y = (1 - s.gs) * -1 + Math.sin(t * 0.9) * 0.05;
    splash.current?.set(s.splash, t);
    root.current!.position.y = s.out * 14;
    root.current!.rotation.y = s.out * 2.4;
    if (activeScene() === 2) setShot(s.cx, s.cy, s.cz, 0, s.ty);
  });

  return (
    <group ref={root}>
      {Array.from({ length: PINE_SEGMENTS }, (_, i) => (
        <group key={i} ref={(g) => void (segs.current[i] = g)}>
          <PineSegment i={i} />
        </group>
      ))}
      <group ref={crown}>
        <PineCrown scale={1.15} />
      </group>
      {chunks.map((_, i) => (
        <group key={i} ref={(g) => void (refs.current[i] = g)}>
          <PineChunk />
        </group>
      ))}
      <group ref={glass}>
        <Glass flavour="pineapple" />
      </group>
      <Splash handle={splash} color="#ffdc4a" seed={37} />
    </group>
  );
}

/* ═════════════ 04 KIWI — hinge open, slice field, camera fly-through ═════════════ */
export function KiwiScene() {
  const { s, seek } = useTimeline(
    { kx: 11, roll: -9, split: 0, away: 0, burst: 0, gz: -28, splash: 0, cx: 0, cy: 0.5, cz: 10, out: 0 },
    (key) => {
      key({ kx: 0, roll: 0 }, -0.1, 0.17, "power3.out");
      key({ split: 1 }, 0.2, 0.37, "power3.inOut");
      key({ burst: 1 }, 0.33, 0.56, "power2.out");
      key({ away: 1 }, 0.37, 0.55);
      key({ cz: 15, cx: -1.6 }, 0.3, 0.42, "sine.inOut");
      key({ gz: 0 }, 0.38, 0.64, "power3.out");
      key({ splash: 1 }, 0.53, 0.74, "power1.out");
      key({ cz: 10.2, cx: 0.5, cy: 0.7 }, 0.44, 0.76, "sine.inOut");
      key({ cz: 9, cx: -0.3 }, 0.76, 0.9, "none");
      key({ out: 1 }, 0.87, 1.02, "power2.in");
    },
  );
  const count = isSmall ? 11 : 18;
  const slices = useMemo(() => {
    const r = rng(19);
    return Array.from({ length: count }, (_, i) => {
      const a = i * 2.39996;
      const z = -5 + (i / count) * 12 + r();
      // keep a clear corridor around the glass
      const d = 2.35 + r() * (z > 3 ? 0.7 : 2.4);
      return { x: Math.cos(a) * d, y: 0.4 + Math.sin(a) * d * 0.85, z, s: 0.5 + r() * 0.45, rx: r() - 0.5, ry: r() - 0.5, rz: r() * 6 };
    });
  }, [count]);
  const root = useRef<THREE.Group>(null);
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  const refs = useRef<Refs>([]);
  const glass = useRef<THREE.Group>(null);
  const splash = useRef<SplashHandle>(null);

  useFrame(() => {
    const l = localTime(3);
    root.current!.visible = l !== null;
    if (l === null) return;
    seek(l);
    const t = clock.t;
    const k = s.split;
    const px = lerp(1.8 * k, 3.3, s.away);
    const py = lerp(0.5, 1.6, s.away);
    const pz = lerp(2.2, -1.5, s.away);
    const sc = lerp(1.55, 0.9, s.away);
    a.current!.position.set(s.kx - px, py, pz);
    a.current!.rotation.set(lerp(0, -Math.PI / 2, k), 0.35 * k, s.roll + lerp(0.5, 0, k));
    a.current!.scale.setScalar(sc);
    b.current!.position.set(s.kx + px, lerp(0.5, -0.4, s.away), pz);
    b.current!.rotation.set(lerp(Math.PI, Math.PI * 1.5, k), -0.35 * k, -(s.roll + lerp(0.5, 0, k)));
    b.current!.scale.setScalar(sc);
    slices.forEach((c, i) => {
      const g = refs.current[i]!;
      g.visible = s.burst > 0.005;
      g.position.set(c.x * s.burst, lerp(0.5, c.y, s.burst) + Math.sin(t * 0.7 + i) * 0.12, lerp(0, c.z, s.burst) + s.out * 20);
      g.rotation.set(c.rx + Math.sin(t * 0.4 + i) * 0.2, c.ry + (1 - s.burst) * 5, c.rz + t * 0.1);
      g.scale.setScalar(c.s * Math.min(1, s.burst * 2));
    });
    glass.current!.visible = s.gz > -27;
    glass.current!.position.set(-s.out * 14, Math.sin(t * 0.9) * 0.05, s.gz);
    glass.current!.rotation.set(0, s.gz * 0.12, 0.05);
    splash.current?.set(s.splash * (1 - s.out), t);
    if (activeScene() === 3) setShot(s.cx, s.cy, s.cz);
  });

  return (
    <group ref={root}>
      <group ref={a}>
        <KiwiHalf />
      </group>
      <group ref={b}>
        <KiwiHalf />
      </group>
      {slices.map((_, i) => (
        <group key={i} ref={(g) => void (refs.current[i] = g)}>
          <KiwiSlice />
        </group>
      ))}
      <group ref={glass}>
        <Glass flavour="kiwi" />
      </group>
      <Splash handle={splash} color="#a9d94a" seed={41} />
    </group>
  );
}

/* ═════════════ 05 ORANGE — bloom into a citrus wheel, slide-in, pull-back ═════════════ */
export function OrangeScene() {
  const { s, seek } = useTimeline(
    { os: 0, spin: -5, fan: 0, turn: 0, juice: 0, wedge: 0, gx: 11, splash: 0, cy: 0.7, cz: 7.6 },
    (key) => {
      key({ os: 1, spin: 0 }, -0.08, 0.18, "back.out(1.3)");
      key({ fan: 1 }, 0.21, 0.43, "power3.inOut");
      key({ juice: 1 }, 0.22, 0.6, "power2.out");
      key({ turn: 1 }, 0.3, 1, "none");
      key({ wedge: 1 }, 0.33, 0.66, "power1.out");
      key({ gx: 0 }, 0.4, 0.62, "power3.out");
      key({ splash: 1 }, 0.52, 0.74, "power1.out");
      key({ cz: 11.4, cy: 0.6 }, 0.3, 0.8, "sine.inOut");
      key({ cz: 12.2 }, 0.8, 1, "none");
    },
  );
  const root = useRef<THREE.Group>(null);
  const whole = useRef<THREE.Group>(null);
  const slices = useRef<Refs>([]);
  const wedges = useRef<Refs>([]);
  const glass = useRef<THREE.Group>(null);
  const splash = useRef<SplashHandle>(null);
  const drops = useRef<THREE.InstancedMesh>(null);
  const dropCount = isSmall ? 50 : 110;
  const dropData = useMemo(() => {
    const r = rng(63);
    return Array.from({ length: dropCount }, () => ({ a: r() * 6.283, d: 1 + r() * 4.5, z: (r() - 0.4) * 5, s: 0.02 + r() * r() * 0.09 }));
  }, [dropCount]);
  const dropMat = useMemo(() => liquidMaterial("#ff8a12"), []);
  const q = useMemo(() => {
    const stacked = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2));
    return { stacked, o: new THREE.Object3D(), target: new THREE.Quaternion(), e: new THREE.Euler() };
  }, []);

  useFrame(() => {
    const l = localTime(4);
    root.current!.visible = l !== null;
    if (l === null) return;
    seek(l);
    const t = clock.t;
    whole.current!.visible = s.fan < 0.01 && s.os > 0.01;
    whole.current!.scale.setScalar(1.45 * s.os);
    whole.current!.rotation.set(0.1, s.spin, 0);
    for (let i = 0; i < ORANGE_SLICES; i++) {
      const g = slices.current[i]!;
      g.visible = s.fan >= 0.01;
      const a = (i / ORANGE_SLICES) * Math.PI * 2 + s.turn * 1.8 + 0.3;
      g.position.set(
        lerp(orangeSliceX(i) * 1.45, Math.cos(a) * 3.5, s.fan),
        lerp(0.5, 0.5 + Math.sin(a) * 2.75, s.fan),
        lerp(0, -1.3, s.fan),
      );
      q.target.setFromEuler(q.e.set(Math.PI / 2 + Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.35));
      g.quaternion.slerpQuaternions(q.stacked, q.target, s.fan);
      g.scale.setScalar(lerp(1.45, 0.82, s.fan));
    }
    wedges.current.forEach((g, i) => {
      if (!g) return;
      const k = THREE.MathUtils.clamp(s.wedge * 1.5 - i * 0.1, 0, 1);
      const side = i % 2 ? 1 : -1;
      g.visible = k > 0.001;
      g.position.set(side * lerp(0.4, 2.3 + (i % 3) * 0.4, k), lerp(0.5, -1.6 + i * 0.7, k), lerp(-4, 4.5 - (i % 3) * 1.3, k));
      g.rotation.set(k * 3 + i + t * 0.2, k * 4 + i * 2, k * side + t * 0.1);
    });
    dropData.forEach((d, i) => {
      const r = d.d * s.juice;
      q.o.position.set(Math.cos(d.a) * r, 0.5 + Math.sin(d.a) * r * 0.7 + Math.sin(t + i) * 0.06, d.z * s.juice - 0.5);
      q.o.scale.setScalar(d.s * Math.min(1, s.juice * 3));
      q.o.updateMatrix();
      drops.current!.setMatrixAt(i, q.o.matrix);
    });
    drops.current!.visible = s.juice > 0.01;
    drops.current!.instanceMatrix.needsUpdate = true;
    glass.current!.visible = s.gx < 10.9;
    glass.current!.position.set(s.gx, Math.sin(t * 0.9) * 0.05, 0);
    glass.current!.rotation.set(0, s.gx * 0.4, -s.gx * 0.12);
    splash.current?.set(s.splash, t);
    if (activeScene() === 4) setShot(Math.sin(s.turn * 3) * 0.6, s.cy, s.cz);
  });

  return (
    <group ref={root}>
      <group ref={whole} position-y={0.5}>
        <Orange />
      </group>
      {Array.from({ length: ORANGE_SLICES }, (_, i) => (
        <group key={i} ref={(g) => void (slices.current[i] = g)}>
          <OrangeSlice i={i} />
        </group>
      ))}
      {Array.from({ length: isSmall ? 4 : 6 }, (_, i) => (
        <group key={i} ref={(g) => void (wedges.current[i] = g)}>
          <OrangeWedge scale={0.6} />
        </group>
      ))}
      <instancedMesh ref={drops} args={[undefined, dropMat, dropCount]} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 8]} />
      </instancedMesh>
      <group ref={glass}>
        <Glass flavour="orange" />
      </group>
      <Splash handle={splash} color="#ff8f14" seed={55} />
    </group>
  );
}

/** Soft out-of-focus particles for depth */
export function Bokeh({ map }: { map: THREE.Texture }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const r = rng(5);
    const n = isSmall ? 40 : 80;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([(r() - 0.5) * 30, (r() - 0.5) * 18, -5 - r() * 14], i * 3);
    return a;
  }, []);
  useLayoutEffect(() => void ref.current?.geometry.computeBoundingSphere(), [positions]);
  useFrame(() => {
    ref.current!.position.y = Math.sin(clock.t * 0.15) * 0.6 + ((stage.units * 0.004) % 1) * 0.8;
    ref.current!.position.x = Math.sin(clock.t * 0.1) * 0.5;
  });
  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={map} size={0.55} transparent opacity={0.2} color="#ffd2b0" depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}
