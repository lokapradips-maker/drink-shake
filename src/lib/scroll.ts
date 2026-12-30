import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Scroll distances (in vh) used by the cinematic stage */
export const HERO_VH = 100;
export const SCENE_VH = 240;
export const SCENE_COUNT = 5;
export const STAGE_VH = HERO_VH + SCENE_VH * SCENE_COUNT;

/** Mutable state read by the render loop (no React re-renders). */
export const stage = { units: 0, visible: true };

let lenis: Lenis | null = null;

export function initSmoothScroll() {
  if (reducedMotion) return () => {};
  const l = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
  lenis = l;
  l.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => l.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    l.destroy();
    lenis = null;
  };
}

export function lockScroll(lock: boolean) {
  if (lock) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = lock ? "hidden" : "";
}

export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.6 });
  else window.scrollTo({ top: y });
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  scrollToY(id === "home" ? 0 : el.getBoundingClientRect().top + window.scrollY);
}

/** Jump into the middle (hero shot) of a flavour scene */
export function scrollToScene(i: number) {
  const el = document.getElementById("home");
  if (!el) return;
  const vh = el.querySelector<HTMLElement>("[data-sticky]")?.offsetHeight ?? window.innerHeight;
  const top = el.getBoundingClientRect().top + window.scrollY;
  scrollToY(top + ((HERO_VH + SCENE_VH * (i + 0.72)) / 100) * vh);
}
