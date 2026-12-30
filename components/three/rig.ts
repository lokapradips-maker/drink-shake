import { useMemo } from "react";
import gsap from "gsap";
import * as THREE from "three";
import { HERO_VH, SCENE_COUNT, SCENE_VH, reducedMotion, stage } from "../lib/scroll";

/** Camera request written by whichever scene currently owns the frame */
export const shot = { x: 0, y: 0.55, z: 10, tx: 0, ty: 0.45, tz: 0 };
/** Shared idle-animation clock (frozen for reduced motion) */
export const clock = { t: 0 };

export const PRE = 0.2;

export const activeScene = () =>
  stage.units < HERO_VH * 0.74
    ? -1
    : THREE.MathUtils.clamp(Math.floor((stage.units - HERO_VH + SCENE_VH * 0.06) / SCENE_VH), 0, SCENE_COUNT - 1);

/** Scroll-local time of a scene, or null when the scene should be hidden */
export function localTime(i: number) {
  if (reducedMotion) return activeScene() === i ? 0.74 : null;
  const t = (stage.units - HERO_VH - i * SCENE_VH) / SCENE_VH;
  if (t < -0.18 || (t > 1.02 && i < SCENE_COUNT - 1)) return null;
  return t;
}

type Vals = Record<string, number>;
export type Key<S> = (to: Partial<S>, from: number, until: number, ease?: string) => void;

/** A scrubbable GSAP timeline that animates a plain state object */
export function useTimeline<S extends Vals>(initial: S, build: (key: Key<S>) => void) {
  return useMemo(() => {
    const s: S = { ...initial };
    const tl = gsap.timeline({ paused: true });
    build((to, from, until, ease = "power2.inOut") => {
      tl.to(s, { ...(to as gsap.TweenVars), duration: until - from, ease }, from + PRE);
    });
    tl.progress(1).progress(0);
    return { s, seek: (local: number) => tl.seek(Math.max(0, local + PRE), false) };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

export function setShot(x: number, y: number, z: number, tx = 0, ty = 0.45, tz = 0) {
  shot.x = x;
  shot.y = y;
  shot.z = z;
  shot.tx = tx;
  shot.ty = ty;
  shot.tz = tz;
}

export const lerp = THREE.MathUtils.lerp;
