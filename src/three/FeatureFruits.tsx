import { useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Studio } from "./Env";
import { KiwiHalf, KiwiSlice, Orange, Strawberry, StrawberrySlice } from "./Fruits";
import { Splash, type SplashHandle } from "./Splash";
import { isSmall } from "./Glass";
import { reducedMotion } from "../lib/scroll";

function Items({ host }: { host: RefObject<HTMLDivElement | null> }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const milk = useRef<SplashHandle>(null);

  useFrame(({ clock }) => {
    const el = host.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const t = reducedMotion ? 0 : clock.elapsedTime;
    el.querySelectorAll<HTMLElement>("[data-slot]").forEach((slot, i) => {
      const g = refs.current[i];
      if (!g) return;
      const r = slot.getBoundingClientRect();
      const x = r.left - box.left + r.width / 2 - box.width / 2;
      const y = box.height / 2 - (r.top - box.top + r.height / 2);
      const s = r.height / 3.4;
      const scrollTurn = reducedMotion ? 0 : (window.innerHeight - r.top) * 0.0025;
      g.position.set(x, y + Math.sin(t * 1.2 + i * 1.6) * s * 0.14, 0);
      g.scale.setScalar(s);
      if (i !== 1) g.rotation.set(0.25 + Math.sin(t * 0.6 + i) * 0.15, t * 0.25 + scrollTurn + i, Math.sin(t * 0.5 + i) * 0.15);
      else g.rotation.set(0.28, t * 0.15 + scrollTurn, 0);
    });
    milk.current?.set(1, t);
  });

  return (
    <>
      <group ref={(g) => void (refs.current[0] = g)}>
        <Strawberry scale={1.15} rotation-z={-0.25} />
        <StrawberrySlice scale={0.45} position={[1.4, -0.7, 0.5]} rotation={[0.2, 0.4, -0.6]} />
      </group>
      <group ref={(g) => void (refs.current[1] = g)}>
        <Splash handle={milk} color="#fff2dc" seed={14} scale={0.72} position-y={0.55} />
      </group>
      <group ref={(g) => void (refs.current[2] = g)}>
        <KiwiHalf rotation={[-1.1, 0, 0.35]} position-x={-0.2} />
        <KiwiSlice scale={0.7} position={[0.9, -0.55, 0.7]} rotation={[0.2, -0.3, 0.3]} />
      </group>
      <group ref={(g) => void (refs.current[3] = g)}>
        <Orange scale={1.05} />
      </group>
    </>
  );
}

export default function FeatureFruits({ host, active }: { host: RefObject<HTMLDivElement | null>; active: boolean }) {
  return (
    <Canvas
      orthographic
      frameloop={active ? "always" : "never"}
      dpr={[1, isSmall ? 1.4 : 1.6]}
      camera={{ position: [0, 0, 1000], zoom: 1, near: 0.1, far: 3000 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}
      style={{ touchAction: "pan-y", pointerEvents: "none" }}
      resize={{ scroll: false }}
    >
      <Studio />
      <Items host={host} />
    </Canvas>
  );
}
