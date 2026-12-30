import { useEffect, useRef, useState } from "react";
import { SIZES, getFlavour, money, priceOf, type FlavourId, type SizeId } from "../lib/data";
import { useCart } from "../lib/cart";
import { lockScroll } from "../lib/scroll";
import FruitSlice from "./FruitSlice";
import Stepper from "./Stepper";
import SizePicker from "./SizePicker";

export default function FlavourModal({ id, onClose }: { id: FlavourId; onClose: () => void }) {
  const f = getFlavour(id);
  const { add, setOpen } = useCart();
  const [size, setSize] = useState<SizeId>("M");
  const [qty, setQty] = useState(1);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    lockScroll(true);
    const previous = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", key);
      previous?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={`${f.name} milkshake`} className="fade-in fixed inset-0 z-[70] flex items-end justify-center bg-black/75 backdrop-blur-md md:items-center md:p-8" onClick={onClose}>
      <div data-lenis-prevent onClick={(e) => e.stopPropagation()} className="rise relative grid max-h-[94svh] w-full max-w-5xl overflow-y-auto rounded-t-[2rem] md:grid-cols-2 md:rounded-[2rem]" style={{ background: f.bg[1] }}>
        <button ref={close} onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/50 text-xl text-cream backdrop-blur hover:bg-black/70">
          ×
        </button>
        <div className="relative h-[42svh] md:h-auto md:min-h-[600px]">
          <img src={f.image} alt={`${f.name} milkshake`} className="absolute inset-0 h-full w-full object-cover" />
          <FruitSlice id={f.id} className="fruit-float absolute bottom-6 left-5 w-20" />
          <FruitSlice id={f.id} className="fruit-float2 absolute right-6 top-20 w-12" />
        </div>
        <div className="p-6 md:p-10">
          <p className="eyebrow" style={{ color: f.accent }}>
            {f.tagline.toUpperCase()}
          </p>
          <h3 className="display mt-2 text-5xl uppercase text-cream md:text-6xl">{f.name}</h3>
          <p className="mt-4 text-cream/75">{f.long}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {f.ingredients.map((x) => (
              <li key={x} className="rounded-full border border-cream/15 px-3 py-1 text-xs text-cream/80">
                {x}
              </li>
            ))}
          </ul>
          <p className="label mt-7">CUP SIZE</p>
          <SizePicker id={id} value={size} onChange={setSize} accent={f.accent} />
          <div className="mt-6 flex items-center justify-between">
            <Stepper value={qty} onChange={(n) => setQty(Math.max(1, n))} />
            <div className="text-right">
              <p className="label">TOTAL · {SIZES.find((s) => s.id === size)!.ml} ML EACH</p>
              <p className="serif text-4xl text-cream">{money(priceOf(id, size) * qty)}</p>
            </div>
          </div>
          <button
            className="btn mt-6 w-full !py-4 text-[#1c0803]"
            style={{ background: f.accent }}
            onClick={() => {
              add(id, size, qty);
              onClose();
              setOpen(true);
            }}
          >
            ADD TO CART
          </button>
        </div>
      </div>
    </div>
  );
}
