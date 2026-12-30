import { useState } from "react";
import { FLAVOURS, getFlavour, money, priceOf, type FlavourId, type SizeId } from "../lib/data";
import { useCart } from "../lib/cart";
import { useReveal } from "../lib/hooks";
import SizePicker from "./SizePicker";
import Stepper from "./Stepper";
import CartLines from "./CartLines";

export default function Order({ flavour, onFlavour }: { flavour: FlavourId; onFlavour: (id: FlavourId) => void }) {
  const ref = useReveal<HTMLElement>();
  const { add, lines, subtotal, discount, total, setOpen } = useCart();
  const [size, setSize] = useState<SizeId>("M");
  const [qty, setQty] = useState(1);
  const f = getFlavour(flavour);

  return (
    <section ref={ref} id="order" className="relative bg-[#160806] py-20 md:py-28">
      <div className="pointer-events-none absolute inset-0 transition-all duration-700" style={{ background: `radial-gradient(ellipse 60% 50% at 30% 45%, ${f.accent}2e, transparent 70%)` }} />
      <div className="relative mx-auto max-w-[1400px] px-4 md:px-10">
        <div data-reveal className="reveal mb-10 md:mb-14">
          <p className="eyebrow">ORDER ONLINE</p>
          <h2 className="display mt-3 text-[clamp(2.4rem,5.5vw,5rem)] leading-[0.95] text-cream">
            MAKE IT <span className="serif font-light italic" style={{ color: f.accent }}>yours.</span>
          </h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
          <div data-reveal className="reveal panel min-w-0 p-5 md:p-8">
            <p className="label">1 · CHOOSE YOUR FLAVOUR</p>
            <div className="mt-3 grid grid-cols-5 gap-2 md:gap-3">
              {FLAVOURS.map((x) => (
                <button key={x.id} aria-pressed={flavour === x.id} onClick={() => onFlavour(x.id)} className="group min-w-0 text-center">
                  <span className="block aspect-[3/4] overflow-hidden rounded-xl border-2 transition md:rounded-2xl" style={{ borderColor: flavour === x.id ? x.accent : "transparent", opacity: flavour === x.id ? 1 : 0.55 }}>
                    <img src={x.image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  </span>
                  <span className={`mt-2 block truncate text-[10px] font-bold md:text-sm ${flavour === x.id ? "text-cream" : "text-cream/55"}`}>{x.name}</span>
                </button>
              ))}
            </div>
            <p className="label mt-8">2 · CHOOSE CUP SIZE</p>
            <SizePicker id={flavour} value={size} onChange={setSize} accent={f.accent} />
            <p className="label mt-8">3 · QUANTITY</p>
            <div className="mt-3">
              <Stepper value={qty} onChange={(n) => setQty(Math.max(1, n))} />
            </div>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-cream/10 pt-6">
              <div>
                <p className="text-sm text-cream/60">
                  {money(priceOf(flavour, size))} × {qty} {f.name}
                </p>
                <p className="serif text-5xl text-cream">{money(priceOf(flavour, size) * qty)}</p>
              </div>
              <button
                className="btn !px-10 !py-4 text-[#1c0803]"
                style={{ background: f.accent }}
                onClick={() => {
                  add(flavour, size, qty);
                  setQty(1);
                }}
              >
                ADD TO CART
              </button>
            </div>
          </div>

          <aside data-reveal className="reveal panel flex min-w-0 flex-col p-5 md:p-8">
            <h3 className="display text-2xl text-cream">YOUR CART</h3>
            <div data-lenis-prevent className="mt-4 max-h-[420px] flex-1 overflow-y-auto">
              <CartLines />
            </div>
            <div className="mt-4 space-y-1 border-t border-cream/10 pt-4 text-sm text-cream/70">
              <p className="flex justify-between">
                <span>Subtotal</span>
                <span>{money(subtotal)}</span>
              </p>
              {discount > 0 && (
                <p className="flex justify-between text-[#ffc43d]">
                  <span>20% offer</span>
                  <span>−{money(discount)}</span>
                </p>
              )}
              <p className="flex justify-between pt-2 text-xl font-bold text-cream">
                <span>Total</span>
                <span>{money(total)}</span>
              </p>
            </div>
            <button disabled={!lines.length} onClick={() => setOpen(true)} className="btn btn-primary mt-5 w-full !py-4 disabled:cursor-not-allowed disabled:opacity-40">
              PROCEED TO CHECKOUT
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
