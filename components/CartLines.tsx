import { SIZES, getFlavour, money, priceOf } from "../lib/data";
import { useCart } from "../lib/cart";
import Stepper from "./Stepper";

export default function CartLines() {
  const { lines, setQty } = useCart();
  if (!lines.length)
    return (
      <div className="grid place-items-center py-10 text-center text-cream/55">
        <p className="serif text-2xl italic text-cream/80">Your cart is thirsty.</p>
        <p className="mt-1 text-sm">Add a milkshake to get started.</p>
      </div>
    );
  return (
    <ul className="divide-y divide-cream/10">
      {lines.map((l) => {
        const f = getFlavour(l.id);
        return (
          <li key={l.id + l.size} className="flex gap-3 py-4">
            <img src={f.image} alt="" className="h-20 w-16 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2">
                <p className="truncate font-bold text-cream">{f.name}</p>
                <p className="font-bold tabular-nums text-cream">{money(priceOf(l.id, l.size) * l.qty)}</p>
              </div>
              <p className="text-xs text-cream/55">{SIZES.find((s) => s.id === l.size)!.label}</p>
              <div className="mt-2 flex items-center justify-between">
                <Stepper small value={l.qty} onChange={(n) => setQty(l.id, l.size, n)} />
                <button onClick={() => setQty(l.id, l.size, 0)} className="text-xs text-cream/50 underline underline-offset-4 hover:text-[#ff8fa6]">
                  Remove
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
