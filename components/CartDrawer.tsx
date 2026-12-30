import { useEffect, useRef, useState, type FormEvent } from "react";
import { useCart } from "../lib/cart";
import { PROMO_CODE, money } from "../lib/data";
import { lockScroll } from "../lib/scroll";
import CartLines from "./CartLines";

type Step = "cart" | "checkout" | "done";

export default function CartDrawer() {
  const { open, setOpen, lines, subtotal, discount, total, promo, applyPromo, clear, toast } = useCart();
  const [step, setStep] = useState<Step>("cart");
  const [code, setCode] = useState("");
  const [bad, setBad] = useState(false);
  const [method, setMethod] = useState<"pickup" | "delivery">("pickup");
  const [order, setOrder] = useState({ no: "", name: "", total: 0, method: "pickup" });
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      setStep("cart");
      return;
    }
    lockScroll(true);
    const previous = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", key);
      previous?.focus({ preventScroll: true });
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setOrder({ no: `MS-${Math.floor(1000 + Math.random() * 9000)}`, name: String(data.get("name")).trim(), total, method });
    setStep("done");
    clear();
  };

  return (
    <>
      <div aria-live="polite" className={`pointer-events-none fixed bottom-5 left-1/2 z-[80] w-max max-w-[92vw] -translate-x-1/2 rounded-full bg-cream px-6 py-3 text-sm font-bold text-[#2a0f08] shadow-2xl transition-all duration-500 ${toast && !open ? "" : "invisible translate-y-6 opacity-0"}`}>
        {toast}
      </div>
      <div className={`fixed inset-0 z-[75] bg-black/60 backdrop-blur-sm transition ${open ? "" : "invisible opacity-0"}`} onClick={() => setOpen(false)} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className={`fixed inset-y-0 right-0 z-[76] flex w-full max-w-md flex-col bg-[#1b0a07] shadow-2xl transition-all duration-500 ${open ? "" : "invisible translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-cream/10 p-5">
          <h3 className="display text-2xl text-cream">{step === "cart" ? "YOUR CART" : step === "checkout" ? "CHECKOUT" : "THANK YOU"}</h3>
          <button ref={close} onClick={() => setOpen(false)} aria-label="Close cart" className="grid h-10 w-10 place-items-center rounded-full border border-cream/20 text-xl text-cream hover:bg-cream/10">
            ×
          </button>
        </div>

        {step === "cart" && (
          <>
            <div data-lenis-prevent className="flex-1 overflow-y-auto px-5">
              <CartLines />
            </div>
            <div className="border-t border-cream/10 p-5">
              {!promo && lines.length > 0 && (
                <form
                  className="mb-4 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setBad(!applyPromo(code));
                  }}
                >
                  <input value={code} onChange={(e) => setCode(e.target.value)} placeholder={`Promo code (${PROMO_CODE})`} aria-label="Promo code" className="field min-w-0 flex-1" />
                  <button className="btn btn-ghost !py-2">Apply</button>
                </form>
              )}
              {bad && !promo && <p className="-mt-2 mb-3 text-xs text-[#ff8fa6]">That code isn't valid.</p>}
              <div className="space-y-1 text-sm text-cream/70">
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
              <button disabled={!lines.length} onClick={() => setStep("checkout")} className="btn btn-primary mt-4 w-full !py-4 disabled:opacity-40">
                PROCEED TO CHECKOUT
              </button>
            </div>
          </>
        )}

        {step === "checkout" && (
          <form onSubmit={place} data-lenis-prevent className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
            <div className="grid grid-cols-2 gap-2">
              {(["pickup", "delivery"] as const).map((m) => (
                <button type="button" key={m} onClick={() => setMethod(m)} aria-pressed={method === m} className={`btn capitalize ${method === m ? "bg-cream text-[#2a0f08]" : "btn-ghost"}`}>
                  {m}
                </button>
              ))}
            </div>
            <label className="label mt-2">
              NAME
              <input required name="name" autoComplete="name" pattern=".*\S.*" className="field mt-1 w-full" />
            </label>
            <label className="label">
              PHONE
              <input required name="phone" type="tel" autoComplete="tel" minLength={7} className="field mt-1 w-full" />
            </label>
            {method === "delivery" && (
              <label className="label">
                DELIVERY ADDRESS
                <textarea required name="address" rows={3} autoComplete="street-address" className="field mt-1 w-full" />
              </label>
            )}
            <label className="label">
              NOTES (OPTIONAL)
              <textarea name="notes" rows={2} className="field mt-1 w-full" />
            </label>
            <p className="rounded-xl bg-cream/5 p-3 text-xs text-cream/60">Demo checkout: no payment is taken and no order is sent to a store.</p>
            <div className="mt-auto pt-3">
              <p className="mb-3 flex justify-between text-xl font-bold text-cream">
                <span>Total</span>
                <span>{money(total)}</span>
              </p>
              <button className="btn btn-primary w-full !py-4">PLACE ORDER</button>
              <button type="button" onClick={() => setStep("cart")} className="mt-3 w-full text-sm text-cream/60 hover:text-cream">
                ← Back to cart
              </button>
            </div>
          </form>
        )}

        {step === "done" && (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="pop grid h-20 w-20 place-items-center rounded-full bg-[#ff6b8b] text-4xl text-white">✓</div>
            <p className="serif mt-6 text-3xl italic text-cream">Sip the happiness, {order.name}.</p>
            <p className="mt-3 text-cream/65">
              Demo order <b className="text-cream">{order.no}</b> · {money(order.total)} · {order.method}
            </p>
            <p className="mt-2 text-xs text-cream/45">No payment was taken.</p>
            <button onClick={() => setOpen(false)} className="btn btn-ghost mt-8">
              KEEP EXPLORING
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
