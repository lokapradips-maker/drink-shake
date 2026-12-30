import { useState, type PointerEvent } from "react";
import { FLAVOURS, money, type FlavourId } from "../lib/data";
import { useCart } from "../lib/cart";
import { useReveal } from "../lib/hooks";
import { reducedMotion } from "../lib/scroll";
import FruitSlice from "./FruitSlice";

export default function Collection({ onDetails }: { onDetails: (id: FlavourId) => void }) {
  const ref = useReveal<HTMLElement>();
  const { add } = useCart();
  const [glow, setGlow] = useState<string | null>(null);

  const tilt = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || reducedMotion) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 11}deg) rotateX(${-y * 9}deg) translateZ(28px)`;
  };
  const reset = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.transform = "";
    setGlow(null);
  };

  return (
    <section ref={ref} id="flavours" className="relative overflow-hidden bg-[#160806] py-24 md:py-36">
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-1000"
        style={{ background: `radial-gradient(ellipse 70% 55% at 50% 58%, ${glow ?? "#5a1a22"}55, transparent 70%)` }}
      />
      <div className="relative mx-auto max-w-[1400px] px-5 md:px-10">
        <div data-reveal className="reveal mb-14 flex flex-wrap items-end justify-between gap-6 md:mb-20">
          <div>
            <p className="eyebrow">THE COLLECTION</p>
            <h2 className="display mt-3 text-[clamp(2.6rem,6.5vw,6rem)] leading-[0.9] text-cream">
              FIVE WAYS TO
              <br />
              <span className="serif font-light italic text-[#ffc7cf]">fall in love.</span>
            </h2>
          </div>
          <p className="max-w-xs text-cream/65">Made to order with whole fruit and fresh milk. Choose your favourite, or try them all.</p>
        </div>

        <div className="flex flex-wrap justify-center gap-5 lg:gap-7">
          {FLAVOURS.map((f, i) => (
            <div key={f.id} data-reveal className="reveal w-full max-w-sm sm:w-[calc(50%-0.7rem)] lg:w-[calc(33.333%-1.2rem)]" style={{ transitionDelay: `${(i % 3) * 110}ms` }}>
              <article
                onPointerMove={tilt}
                onPointerEnter={() => setGlow(f.accent)}
                onPointerLeave={reset}
                onClick={() => onDetails(f.id)}
                className="group relative cursor-pointer rounded-[2rem] border border-cream/10 bg-gradient-to-b from-cream/[0.07] to-cream/[0.02] p-3 transition-[transform,box-shadow,border-color] duration-300 ease-out hover:border-cream/25 hover:shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)]"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem]" style={{ background: f.bg[0] }}>
                  <img src={f.image} alt={`${f.name} milkshake`} loading="lazy" className="h-full w-full object-cover transition duration-[1100ms] ease-out group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-black/35 px-3 py-1 text-[11px] font-bold tracking-widest text-cream backdrop-blur">
                    {f.kcal} KCAL
                  </span>
                </div>
                <FruitSlice id={f.id} className="fruit-float pointer-events-none absolute -right-3 top-12 w-16 opacity-0 transition duration-500 group-hover:opacity-100" />
                <FruitSlice id={f.id} className="fruit-float2 pointer-events-none absolute -left-4 top-[52%] w-11 opacity-0 transition duration-700 group-hover:opacity-100" />
                <div className="px-3 pb-3 pt-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="display text-3xl uppercase text-cream">{f.name}</h3>
                    <span className="serif text-2xl" style={{ color: f.accent }}>
                      {money(f.price)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-cream/65">{f.short}</p>
                  <div className="mt-5 flex gap-2">
                    <button className="btn btn-ghost flex-1 !px-3">View Details</button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        add(f.id);
                      }}
                      className="btn flex-1 !px-3 text-[#1c0803]"
                      style={{ background: f.accent }}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
