import { useEffect, useRef, useState, type RefObject } from "react";

export function useInView(ref: RefObject<Element | null>, rootMargin = "200px") {
  const [inView, set] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        set(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { rootMargin },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return { inView, seen };
}

/** Adds `.is-in` to every [data-reveal] element inside the container as it appears */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 },
    );
    ref.current?.querySelectorAll("[data-reveal]").forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
  return ref;
}

export const webglAvailable = (() => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
})();
