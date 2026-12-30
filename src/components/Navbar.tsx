import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useCart } from "../lib/cart";
import { scrollToId } from "../lib/scroll";

const LINKS = [
  ["home", "Home"],
  ["flavours", "Flavours"],
  ["about", "About"],
  ["offers", "Offers"],
  ["contact", "Contact"],
] as const;

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`display flex items-center gap-2 text-xl tracking-tight text-cream md:text-2xl ${className}`}>
      <svg viewBox="0 0 32 40" className="h-7 w-6" aria-hidden>
        <path d="M5 13h22l-3 24a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" fill="#ff6b8b" />
        <path d="M3 13c0-4 3-6 6-5 1-5 12-6 14 0 3-1 6 1 6 5z" fill="#f7e7cf" />
        <path d="M19 8l5-8" stroke="#ffbd2e" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      MILKSHAKE
    </span>
  );
}

export default function Navbar() {
  const { count, setOpen } = useCart();
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState("home");
  const [menu, setMenu] = useState(false);
  const bar = useRef<HTMLSpanElement>(null);
  const nav = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 40);
      let cur = "home";
      for (const [id] of LINKS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) cur = id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useLayoutEffect(() => {
    const place = () => {
      const el = nav.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
      if (el && bar.current) {
        bar.current.style.width = `${el.offsetWidth - 28}px`;
        bar.current.style.transform = `translateX(${el.offsetLeft + 14}px)`;
      }
    };
    place();
    document.fonts.ready.then(place);
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  const go = (id: string) => {
    setMenu(false);
    scrollToId(id);
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${solid || menu ? "bg-[#150805]/80 shadow-2xl shadow-black/30 backdrop-blur-xl" : ""}`}>
      <div className="mx-auto flex h-[68px] max-w-[1400px] items-center justify-between px-4 md:h-20 md:px-10 lg:px-14">
        <button onClick={() => go("home")} aria-label="Milkshake home">
          <Logo />
        </button>
        <nav ref={nav} className="relative hidden lg:flex">
          {LINKS.map(([id, label]) => (
            <button
              key={id}
              data-id={id}
              onClick={() => go(id)}
              aria-current={active === id ? "page" : undefined}
              className={`px-3.5 py-2 text-sm font-semibold transition hover:-translate-y-0.5 hover:text-cream ${active === id ? "text-cream" : "text-cream/60"}`}
            >
              {label}
            </button>
          ))}
          <span ref={bar} className="absolute -bottom-0.5 left-0 h-0.5 rounded-full bg-[#ff6b8b] transition-all duration-500" />
        </nav>
        <div className="flex items-center gap-2 md:gap-3">
          <button onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`} className="relative grid h-11 w-11 place-items-center rounded-full border border-cream/20 text-cream transition hover:scale-105 hover:bg-cream/10">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 8h14l-1.2 12H6.2zM9 9V6a3 3 0 0 1 6 0v3" />
            </svg>
            {count > 0 && (
              <span key={count} className="pop absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#ff6b8b] px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </button>
          <button onClick={() => go("order")} className="btn btn-primary !hidden !py-3 sm:!inline-flex">
            Order Now
          </button>
          <button onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu} className="grid h-11 w-11 place-items-center text-cream lg:hidden">
            <svg viewBox="0 0 24 24" className="h-6 w-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d={menu ? "M6 6l12 12M18 6L6 18" : "M4 8h16M4 16h16"} />
            </svg>
          </button>
        </div>
      </div>
      {menu && (
        <nav className="flex flex-col px-5 pb-6 lg:hidden">
          {LINKS.map(([id, label]) => (
            <button key={id} onClick={() => go(id)} className={`display border-b border-cream/10 py-3 text-left text-2xl ${active === id ? "text-[#ff8fa6]" : "text-cream"}`}>
              {label}
            </button>
          ))}
          <button onClick={() => go("order")} className="btn btn-primary mt-4">
            Order Now
          </button>
        </nav>
      )}
    </header>
  );
}
