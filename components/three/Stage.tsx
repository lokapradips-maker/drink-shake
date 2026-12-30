import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Studio } from "./Env";
import { activeScene, clock, shot } from "./rig";
import { Bokeh, HeroScene, KiwiScene, MangoScene, OrangeScene, PineappleScene, StrawberryScene } from "./scenes";
import { glowTexture } from "./textures";
import { isSmall } from "./Glass";
import { reducedMotion } from "../lib/scroll";

const SCENES = [StrawberryScene, MangoScene, PineappleScene, KiwiScene, OrangeScene];

/** Applies the requested shot, adapting framing to the viewport */
function CameraRig() {
  const cur = useRef({ p: new THREE.Vector3(shot.x, 1.5, 3.9), t: new THREE.Vector3(0, 1.3, 0) });
  const goal = useRef({ p: new THREE.Vector3(), t: new THREE.Vector3() });
  useFrame(({ camera, size, clock: c }, dt) => {
    clock.t = reducedMotion ? 0 : c.elapsedTime;
    const aspect = size.width / size.height;
    const portrait = aspect < 0.95;
    const k = portrait ? THREE.MathUtils.clamp(0.98 / Math.pow(aspect, 0.66), 1.1, 1.7) : aspect < 1.45 ? 1.2 : 1;
    const g = goal.current;
    g.t.set(shot.tx, shot.ty, shot.tz);
    g.p.set(shot.x, shot.y, shot.z).sub(g.t).multiplyScalar(k).add(g.t);
    const a = reducedMotion ? 1 : 1 - Math.exp(-dt * 9);
    cur.current.p.lerp(g.p, a);
    cur.current.t.lerp(g.t, a);
    camera.position.copy(cur.current.p);
    camera.lookAt(cur.current.t);
    // shift the picture so copy and product never collide
    const sx = portrait ? 0 : aspect < 1.45 ? 0.22 : 0.2;
    const sy = portrait ? 0.14 : -0.02;
    (camera as THREE.PerspectiveCamera).setViewOffset(size.width, size.height, -sx * size.width, sy * size.height, size.width, size.height);
  }, -1);
  return null;
}

/** Mounts only the current scene and its neighbours (next one is preloaded) */
function Director() {
  const [active, setActive] = useState(activeScene);
  useFrame(() => {
    const i = activeScene();
    if (i !== active) setActive(i);
  });
  return (
    <>
      {active <= 1 && <HeroScene />}
      {SCENES.map((Scene, i) => (Math.abs(i - active) <= 1 ? <Scene key={i} /> : null))}
    </>
  );
}

export default function Stage({ active }: { active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, isSmall ? 1.5 : 1.75]}
      camera={{ fov: 35, near: 0.1, far: 80, position: [0, 1.5, 3.9] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
      style={{ touchAction: "pan-y" }}
    >
      <Studio />
      <CameraRig />
      <Director />
      <Bokeh map={glowTexture()} />
    </Canvas>
  );
}
