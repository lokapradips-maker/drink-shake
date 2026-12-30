import { useId } from "react";
import type { FlavourId } from "../lib/data";

/** Lightweight shaded fruit used as floating decoration */
export default function FruitSlice({ id, className = "" }: { id: FlavourId; className?: string }) {
  const u = useId().replace(/:/g, "");
  const grad = (stops: string[]) => (
    <defs>
      <radialGradient id={u} cx="38%" cy="32%" r="75%">
        {stops.map((c, i) => (
          <stop key={c} offset={i / (stops.length - 1)} stopColor={c} />
        ))}
      </radialGradient>
    </defs>
  );
  const fill = `url(#${u})`;
  const spokes = (n: number, r0: number, r1: number, color: string, w: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return <line key={i} x1={50 + Math.cos(a) * r0} y1={50 + Math.sin(a) * r0} x2={50 + Math.cos(a) * r1} y2={50 + Math.sin(a) * r1} stroke={color} strokeWidth={w} strokeLinecap="round" />;
    });
  return (
    <svg viewBox="0 0 100 100" className={`drop-shadow-[0_10px_14px_rgba(0,0,0,.45)] ${className}`} aria-hidden>
      {id === "strawberry" && (
        <>
          {grad(["#ff7a70", "#d9142c", "#8c0418"])}
          <path d="M50 95C22 76 8 52 16 34c6-13 22-14 34-6 12-8 28-7 34 6 8 18-6 42-34 61z" fill={fill} />
          {[[32, 45], [50, 48], [68, 45], [40, 62], [60, 62], [50, 77], [26, 57], [74, 57]].map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.6" ry="2.6" fill="#ffd36b" />
          ))}
          <path d="M50 30L28 20l18 2-2-16 10 13 12-10-4 15 16-2z" fill="#3c8c24" />
        </>
      )}
      {id === "mango" && (
        <>
          {grad(["#ffe36b", "#ffab00", "#d96a00"])}
          <path d="M18 24l48-10 20 18-6 48-48 8-18-20z" fill={fill} />
          <path d="M18 24l20 16 48-8M38 40l-6 48" stroke="#fff3b0" strokeOpacity=".6" strokeWidth="2.5" fill="none" />
        </>
      )}
      {id === "pineapple" && (
        <>
          {grad(["#fff2a0", "#ffd21f", "#d99800"])}
          <circle cx="50" cy="50" r="46" fill="#8a5a08" />
          <circle cx="50" cy="50" r="41" fill={fill} />
          {spokes(28, 14, 38, "#fff4b8", 1.6)}
          <circle cx="50" cy="50" r="10" fill="#3a2602" />
        </>
      )}
      {id === "kiwi" && (
        <>
          {grad(["#e9f7a4", "#8cc820", "#4f8708"])}
          <circle cx="50" cy="50" r="46" fill="#7a5a28" />
          <circle cx="50" cy="50" r="42" fill={fill} />
          {spokes(30, 12, 36, "#dff28c", 1.2)}
          <circle cx="50" cy="50" r="12" fill="#f5f8cf" />
          {Array.from({ length: 18 }, (_, i) => {
            const a = (i / 18) * Math.PI * 2;
            return <ellipse key={i} cx={50 + Math.cos(a) * 21} cy={50 + Math.sin(a) * 21} rx="3" ry="1.7" fill="#14140a" transform={`rotate(${i * 20} ${50 + Math.cos(a) * 21} ${50 + Math.sin(a) * 21})`} />;
          })}
        </>
      )}
      {id === "orange" && (
        <>
          {grad(["#ffd27a", "#ff920a", "#e06000"])}
          <circle cx="50" cy="50" r="46" fill="#ff7f00" />
          <circle cx="50" cy="50" r="41" fill="#fff0d2" />
          <circle cx="50" cy="50" r="37" fill={fill} />
          {spokes(9, 2, 38, "#fff0d2", 3)}
        </>
      )}
    </svg>
  );
}
