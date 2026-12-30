export default function Stepper({ value, onChange, small }: { value: number; onChange: (n: number) => void; small?: boolean }) {
  const btn = `${small ? "h-8 w-8" : "h-11 w-11"} grid place-items-center rounded-full text-lg text-cream transition hover:bg-cream/15 active:scale-90`;
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-cream/20 p-1">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} aria-label="Decrease quantity">
        −
      </button>
      <span className="w-8 text-center font-bold tabular-nums text-cream" aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(Math.min(99, value + 1))} aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}
