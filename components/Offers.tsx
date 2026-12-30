import { useEffect, useRef } from "react";
import gsap from "gsap";
import offer from "../assets/offer.webp";
import { useCart } from "../lib/cart";
import { PROMO_CODE } from "../lib/data";
import { useReveal } from "../lib/hooks";
import { reducedMotion } from "../lib/scroll";
import FruitSlice from "./FruitSlice";

export default function Offers({ onOrder }: { onOrder: () => void }) {
  const ref = useReveal<HTMLElement>();
  const img = useRef<HTMLImageElement>(null);
  const { applyPromo, promo } = useCart();

  useEffect(() => {
    if (reducedMotion) return;
    const tween = gsap.fromTo(
      img.current,
      { scale: 1.3, yPercent: -7 },
      { scale: 1.04, yPercent: 2, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [ref]);

  return (
    <section ref={ref} id="offers" className="relative overflow-hidden bg-[#160806] px-3 py-16 md:px-10 md:py-28">
      <div className="relative mx-auto grid max-w-[1400px] overflow-hidden rounded-[2.5rem] bg-[#2a1206] lg:min-h-[640px] lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative z-10 order-2 flex flex-col justify-center p-7 md:p-14 lg:order-1">
          <p data-reveal className="reveal eyebrow !text-[#ffc43d]">
            SPECIAL OFFER
          </p>
          <h2 data-reveal className="reveal serif mt-3 text-[clamp(1.9rem,3.6vw,3.4rem)] font-light italic leading-tight text-cream">
            A LITTLE MORE HAPPINESS.
          </h2>
          <p data-reveal className="reveal display mt-5 text-[clamp(4rem,8.4vw,8rem)] leading-[0.82] text-[#ffc43d]">
            GET 20%
            <br />
            OFF
          </p>
          <p data-reveal className="reveal mt-6 max-w-sm text-lg text-cream/70">
            Enjoy your favourite milkshakes with our special offer.
          </p>
          <div data-reveal className="reveal mt-9 flex flex-wrap items-center gap-5">
            <button
              className="btn glow !px-10 !py-5 text-[#2a1206]"
              style={{ background: "#ffc43d" }}
              onClick={() => {
                applyPromo(PROMO_CODE);
                onOrder();
              }}
            >
              ORDER NOW
            </button>
            <p className="text-xs tracking-widest text-cream/55">
              {promo ? "✓ APPLIED TO YOUR CART" : "CODE"} <b className="ml-1 rounded border border-dashed border-cream/40 px-2 py-1 text-cream">{PROMO_CODE}</b>
            </p>
          </div>
        </div>
        <div className="relative order-1 min-h-[320px] overflow-hidden md:min-h-[460px] lg:order-2">
          <img ref={img} src={offer} alt="Mango milkshake surrounded by mango pieces and a creamy splash" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2a1206] via-transparent to-transparent lg:bg-gradient-to-r lg:via-transparent" />
          <FruitSlice id="mango" className="fruit-float absolute left-8 top-10 w-16" />
          <FruitSlice id="mango" className="fruit-float2 absolute bottom-12 right-8 w-20 blur-[2px]" />
        </div>
      </div>
    </section>
  );
}
