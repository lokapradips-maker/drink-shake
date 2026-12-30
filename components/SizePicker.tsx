import { SIZES, money, priceOf, type FlavourId, type SizeId } from "../lib/data";

export default function SizePicker({ id, value, onChange, accent }: { id: FlavourId; value: SizeId; onChange: (s: SizeId) => void; accent: string }) {
  return (
    <div className="mt-3 grid grid-cols-3 gap-2">
      {SIZES.map((s, i) => (
        <button
          key={s.id}
          type="button"
          aria-pressed={value === s.id}
          onClick={() => onChange(s.id)}
          className="flex flex-col items-center rounded-2xl border border-cream/15 px-2 py-3 transition hover:border-cream/40"
          style={value === s.id ? { borderColor: accent, background: `${accent}22` } : undefined}
        >
          <svg viewBox="0 0 24 32" className="w-auto" style={{ height: 20 + i * 6 }} fill={value === s.id ? accent : "none"} stroke="#f7e7cf" strokeWidth="1.5">
            <path d="M3 6h18l-2.5 24h-13z" />
          </svg>
          <span className="mt-2 text-sm font-bold text-cream">{s.label}</span>
          <span className="text-[11px] text-cream/55">
            {s.ml} ml · {money(priceOf(id, s.id))}
          </span>
        </button>
      ))}
    </div>
  );
}
