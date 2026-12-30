import { lazy, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Safe3D } from "./Safe3D";
import { useInView, webglAvailable } from "../lib/hooks";
import { FLAVOURS, money, type FlavourId } from "../lib/data";
import { useCart } from "../lib/cart";
import { HERO_VH, SCENE_VH, STAGE_VH, reducedMotion, scrollToId, scrollToScene, stage } from "../lib/scroll";

const Stage = lazy(() => import("../three/Stage"));
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export default function Experience({ onDetails, onOrder }: { onDetails: (id: FlavourId) => void; onOrder: (id: FlavourId) => void }) {
  const section = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const words = useRef<(HTMLDivElement | null)[]>([]);
  const hint = useRef<HTMLButtonElement>(null);
  const [panel, setPanel] = useState(-1);
  const { inView } = useInView(section, "0px");
  const { add } = useCart();

  useEffect(() => {
    const update = (progress: number) => {
      const u = progress * STAGE_VH;
      stage.units = u;
      FLAVOURS.forEach((_, i) => {
        const start = i === 0 ? HERO_VH * 0.55 : HERO_VH + i * SCENE_VH - SCENE_VH * 0.1;
        const layer = layers.current[i];
        if (layer) layer.style.opacity = String(clamp01((u - start) / (SCENE_VH * 0.16)));
        const word = words.current[i];
        if (word) {
          const l = (u - HERO_VH - i * SCENE_VH) / SCENE_VH;
          word.style.opacity = String(clamp01((l + 0.05) * 8) * clamp01((0.98 - l) * 8));
          if (!reducedMotion) word.style.transform = `translate3d(${(0.5 - l) * 24}vw,0,0)`;
        }
      });
      if (hint.current) hint.current.style.opacity = String(clamp01(1 - u / 30));
      const l0 = (u - HERO_VH) / SCENE_VH;
      const next = u < HERO_VH * 0.6 ? -1 : Math.max(0, Math.min(4, Math.floor(l0 + 0.03)));
      // fade text out between scenes
      const local = l0 - next;
      const hidden = next >= 0 ? local < 0.04 || (local > 0.93 && next < 4) : u > HERO_VH * 0.35;
      setPanel(hidden ? -2 : next);
    };
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => update(s.progress),
      onRefresh: (s) => update(s.progress),
    });
    return () => st.kill();
  }, []);

  // staggered text reveal for whichever panel becomes active
  useEffect(() => {
    if (reducedMotion) return;
    const els = sticky.current?.querySelectorAll(`[data-panel="${panel}"] [data-line]`);
    if (!els?.length) return;
    const tween = gsap.fromTo(
      els,
      { y: 46, opacity: 0, filter: "blur(10px)" },
      { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.95, stagger: 0.09, ease: "power3.out", delay: panel === -1 && stage.units < 5 ? 0.9 : 0 },
    );
    return () => {
      tween.kill();
    };
  }, [panel]);

  const show = (i: number) =>
    `absolute inset-0 transition-opacity duration-500 ${panel === i ? "opacity-100" : "pointer-events-none opacity-0 invisible"}`;

  return (
    <section ref={section} id="home" className="relative" style={{ height: `${STAGE_VH + 100}svh` }}>
      <div ref={sticky} data-sticky className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* backdrops */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_80%_at_68%_45%,#6b321c_0%,#2e130b_42%,#0f0604_100%)]" />
        {FLAVOURS.map((f, i) => (
          <div
            key={f.id}
            ref={(el) => void (layers.current[i] = el)}
            className="absolute inset-0 opacity-0"
            style={{ background: `radial-gradient(ellipse 85% 75% at 68% 46%, ${f.bg[0]} 0%, ${f.bg[1]} 68%, #0b0403 100%)` }}
          />
        ))}
        <div className="spotlight absolute inset-0" />

        {/* giant type behind the product */}
        <div
          aria-hidden
          className={`display pointer-events-none absolute inset-x-0 top-[14%] select-none whitespace-nowrap text-right text-[24vw] leading-none text-cream/[0.07] transition-opacity duration-700 md:top-[9%] md:pr-[2vw] ${panel === -1 ? "opacity-100" : "opacity-0"}`}
        >
          FRESH
        </div>
        {FLAVOURS.map((f, i) => (
          <div
            key={f.id}
            ref={(el) => void (words.current[i] = el)}
            aria-hidden
            className="display pointer-events-none absolute inset-x-0 top-[12%] flex select-none justify-center whitespace-nowrap text-[21vw] uppercase leading-none opacity-0 md:top-[8%]"
            style={{ color: f.accent }}
          >
            <span className="opacity-[0.17]">{f.name}</span>
          </div>
        ))}

        {/* 3D */}
        <div className="absolute inset-0">
          <Safe3D
            fallback={
              <img
                src={FLAVOURS[Math.max(0, panel)].image}
                alt=""
                className="absolute right-0 top-0 h-full w-full object-cover opacity-60 [mask-image:linear-gradient(90deg,transparent,#000_60%)] md:w-2/3"
              />
            }
          >
            <Stage active={inView} />
          </Safe3D>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/85 via-black/40 to-transparent md:hidden" />
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[52%] bg-gradient-to-r from-black/75 via-black/45 to-transparent md:block" />

        {/* hero copy */}
        <div data-panel="-1" className={show(-1)}>
          <div className="mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 pb-10 md:justify-center md:px-10 md:pb-0 lg:px-14">
            <p data-line className="mb-3 flex items-center gap-3 text-[11px] font-bold tracking-[0.35em] text-[#ffb3bf] md:mb-5 md:text-xs">
              <span className="h-px w-10 bg-[#ffb3bf]" /> REAL FRUITS. REAL TASTE.
            </p>
            <h1 className="display text-cream">
              <span data-line className="block text-[clamp(3rem,7.2vw,7rem)] leading-[0.86]">
                MILKSHAKE
              </span>
              <span data-line className="serif mt-2 block text-[clamp(1.7rem,4.2vw,4rem)] font-light italic leading-[1.02] text-[#ffc7cf]">
                Goodness
                <br />
                in every sip.
              </span>
            </h1>
            <p data-line className="mt-4 max-w-sm text-sm leading-relaxed text-cream/75 md:mt-6 md:text-lg">
              Fresh fruits, creamy milk and happiness in every glass.
            </p>
            <div data-line className="mt-6 flex flex-wrap gap-3 md:mt-9">
              <button onClick={() => scrollToScene(0)} className="btn btn-primary">
                EXPLORE FLAVOURS
              </button>
              <button onClick={() => scrollToId("order")} className="btn btn-ghost">
                ORDER NOW
              </button>
            </div>
          </div>
        </div>

        {/* flavour scenes */}
        {FLAVOURS.map((f, i) => (
          <div key={f.id} data-panel={i} className={show(i)}>
            <div className="mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 pb-10 md:justify-center md:px-10 md:pb-0 lg:px-14">
              <p data-line className="mb-2 flex items-center gap-3 text-[11px] font-bold tracking-[0.3em] md:mb-5" style={{ color: f.accent }}>
                SCENE 0{i + 1}
                <span className="h-px w-10 bg-current" />
                {f.tagline.toUpperCase()}
              </p>
              <h2 data-line className="display text-[clamp(2.5rem,5.6vw,5.8rem)] uppercase leading-[0.9] text-cream">
                {f.name}
              </h2>
              <p data-line className="serif mt-1 text-[clamp(1.4rem,2.8vw,2.7rem)] font-light italic leading-tight text-cream/90">
                {f.headline[0]} <br className="hidden md:block" />
                {f.headline[1]}
              </p>
              <p data-line className="mt-3 max-w-sm text-sm leading-relaxed text-cream/70 md:mt-5 md:text-base">
                {f.short}
              </p>
              <div data-line className="mt-5 flex flex-wrap items-center gap-3 md:mt-8">
                <button onClick={() => add(f.id)} className="btn text-[#1c0803]" style={{ background: f.accent }}>
                  ADD · {money(f.price)}
                </button>
                <button onClick={() => onDetails(f.id)} className="btn btn-ghost">
                  DETAILS
                </button>
                <button onClick={() => onOrder(f.id)} className="hidden text-xs font-bold tracking-widest text-cream/60 underline-offset-4 hover:text-cream hover:underline lg:block">
                  CUSTOMISE
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* scene index */}
        <div
          className={`absolute right-3 top-1/2 flex -translate-y-1/2 flex-col items-end gap-1 transition-opacity md:right-7 ${panel === -1 ? "pointer-events-none opacity-0" : ""}`}
        >
          {FLAVOURS.map((f, i) => (
            <button key={f.id} onClick={() => scrollToScene(i)} aria-label={`Show ${f.name} scene`} className="group flex items-center gap-3 py-2">
              <span className={`hidden text-[10px] font-bold tracking-[0.25em] transition lg:block ${panel === i ? "text-cream" : "text-cream/0 group-hover:text-cream/70"}`}>
                {f.name.toUpperCase()}
              </span>
              <span className="block w-1.5 rounded-full transition-all duration-500" style={{ height: panel === i ? 28 : 6, background: panel === i ? f.accent : "rgba(255,240,225,.4)" }} />
            </button>
          ))}
        </div>

        <button
          ref={hint}
          onClick={() => scrollToScene(0)}
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-bold tracking-[0.35em] text-cream/70 md:flex"
        >
          SCROLL
          <span className="relative block h-11 w-6 rounded-full border border-cream/40">
            <span className="scroll-dot absolute left-1/2 top-2 h-2 w-1 -translate-x-1/2 rounded-full bg-cream" />
          </span>
        </button>
        {!webglAvailable && <p className="absolute bottom-2 right-3 text-[10px] text-cream/50">3D is unavailable on this device</p>}
      </div>
    </section>
  );
}
