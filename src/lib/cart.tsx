import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { FLAVOURS, PROMO_CODE, SIZES, priceOf, type FlavourId, type SizeId } from "./data";

export interface Line {
  id: FlavourId;
  size: SizeId;
  qty: number;
}

interface CartApi {
  lines: Line[];
  count: number;
  subtotal: number;
  discount: number;
  total: number;
  promo: boolean;
  open: boolean;
  toast: string | null;
  setOpen: (v: boolean) => void;
  add: (id: FlavourId, size?: SizeId, qty?: number) => void;
  setQty: (id: FlavourId, size: SizeId, qty: number) => void;
  applyPromo: (code: string) => boolean;
  clear: () => void;
}

const Ctx = createContext<CartApi | null>(null);
const KEY = "milkshake-cart-v1";

function load(): { lines: Line[]; promo: boolean } {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "");
    const lines = (d.lines as Line[]).filter(
      (l) => FLAVOURS.some((f) => f.id === l.id) && SIZES.some((s) => s.id === l.size) && l.qty > 0,
    );
    return { lines, promo: !!d.promo };
  } catch {
    return { lines: [], promo: false };
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(load);
  const [lines, setLines] = useState<Line[]>(initial.lines);
  const [promo, setPromo] = useState(initial.promo);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ lines, promo }));
    } catch {
      /* storage unavailable */
    }
  }, [lines, promo]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const api = useMemo<CartApi>(() => {
    const subtotal = lines.reduce((s, l) => s + priceOf(l.id, l.size) * l.qty, 0);
    const discount = promo ? Math.round(subtotal * 20) / 100 : 0;
    return {
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal,
      discount,
      total: subtotal - discount,
      promo,
      open,
      toast,
      setOpen,
      add: (id, size = "M", qty = 1) => {
        setLines((ls) => {
          const i = ls.findIndex((l) => l.id === id && l.size === size);
          if (i < 0) return [...ls, { id, size, qty }];
          return ls.map((l, j) => (j === i ? { ...l, qty: Math.min(99, l.qty + qty) } : l));
        });
        setToast(`${qty} × ${FLAVOURS.find((f) => f.id === id)!.name} added to your cart`);
      },
      setQty: (id, size, qty) =>
        setLines((ls) =>
          qty <= 0
            ? ls.filter((l) => !(l.id === id && l.size === size))
            : ls.map((l) => (l.id === id && l.size === size ? { ...l, qty: Math.min(99, qty) } : l)),
        ),
      applyPromo: (code) => {
        const ok = code.trim().toUpperCase() === PROMO_CODE;
        if (ok) {
          setPromo(true);
          setToast("20% off applied to your order");
        }
        return ok;
      },
      clear: () => {
        setLines([]);
        setPromo(false);
      },
    };
  }, [lines, promo, open, toast]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useCart = () => useContext(Ctx)!;
