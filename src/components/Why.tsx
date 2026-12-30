import { lazy, useRef } from "react";
import { useInView, useReveal } from "../lib/hooks";
import { Safe3D } from "./Safe3D";

const FeatureFruits = lazy(() => import("../three/FeatureFruits"));

const FEATURES = [
  ["100% REAL FRUITS", "Fresh fruit ingredients.", "Whole fruit, cut in our kitchen every morning. No syrups standing in."],
  ["FRESH MILK", "Naturally creamy goodness.", "Chilled, full-bodied milk gives each shake its velvet texture."],
  ["NO ARTIFICIAL COLOURS", "Natural flavours and colours.", "Every pink, gold and green you see comes straight from the fruit."],
  ["MADE WITH LOVE", "Happiness in every glass.", "Blended to order and finished by hand, one glass at a time."],
];

export default function Why() {
  const ref = useReveal<HTMLElement>();
  const host = useRef<HTMLDivElement>(null);
  const { inView, seen } = useInView(host);

  return (
    <section ref={ref} id="about" className="relative overflow-hidden bg-[#f4e4cb] py-24 text-[#2a0f08] md:py-36">
      <div className="pointer-events-none absolute -left-40 top-0 h-[600px] w-[600px] rounded-full bg-[#ff9aad]/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-[600px] w-[600px] rounded-full bg-[#ffc43d]/30 blur-3xl" />
      <div className="relative mx-auto max-w-[1400px] px-5 md:px-10">
        <div data-reveal className="reveal text-center">
          <p className="eyebrow !text-[#8a1c34]">WHY CHOOSE US</p>
          <h2 className="display mx-auto mt-4 max-w-4xl text-[clamp(2.3rem,5.6vw,5rem)] leading-[0.95]">
            WHY OUR MILKSHAKES <span className="serif font-light italic text-[#8a1c34]">are different</span>
          </h2>
        </div>
        <div ref={host} className="relative mt-12 md:mt-20">
          <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {FEATURES.map(([title, sub, body]) => (
              <div key={title} className="flex flex-col rounded-[2rem] border border-[#2a0f08]/10 bg-white/45 p-4 text-center shadow-[0_30px_60px_-40px_rgba(90,30,10,.5)] md:p-7">
                <div data-slot className="h-32 md:h-52" />
                <h3 className="display mt-4 text-lg leading-tight md:text-2xl">{title}</h3>
                <p className="serif mt-2 text-sm italic text-[#8a1c34] md:text-lg">{sub}</p>
                <p className="mt-3 hidden text-sm text-[#2a0f08]/65 sm:block">{body}</p>
              </div>
            ))}
          </div>
          {seen && (
            <div className="pointer-events-none absolute inset-0">
              <Safe3D>
                <FeatureFruits host={host} active={inView} />
              </Safe3D>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
