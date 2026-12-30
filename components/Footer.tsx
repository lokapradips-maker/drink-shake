import { scrollToId } from "../lib/scroll";
import { Logo } from "./Navbar";

const SOCIAL: [string, string, string][] = [
  ["Instagram", "https://instagram.com", "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.2-1.6v.1"],
  ["Facebook", "https://facebook.com", "M14 21v-8h3l.5-3.5H14V7.4c0-1 .4-1.9 2-1.9h1.7V2.6S16.3 2.3 15 2.3c-2.7 0-4.3 1.6-4.3 4.6v2.6H8V13h2.7v8"],
  ["X", "https://x.com", "M4 4l16 16M20 4L4 20"],
  ["YouTube", "https://youtube.com", "M3 8c0-2 1-3 3-3h12c2 0 3 1 3 3v8c0 2-1 3-3 3H6c-2 0-3-1-3-3zM10 9l5 3-5 3z"],
];

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-cream/10 bg-[#0e0503] pb-8 pt-20">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <p className="display text-[clamp(2.2rem,7.5vw,7rem)] leading-none text-cream">
          SIP THE <span className="serif font-light italic text-[#ff8fa6]">HAPPINESS.</span>
        </p>
        <div className="mt-14 grid gap-10 border-t border-cream/10 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-cream/55">Real fruit, fresh milk and a little happiness, blended to order.</p>
            <div className="mt-5 flex gap-2">
              {SOCIAL.map(([name, url, d]) => (
                <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name} className="grid h-10 w-10 place-items-center rounded-full border border-cream/20 text-cream transition hover:-translate-y-1 hover:bg-cream hover:text-[#2a0f08]">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d={d} />
                  </svg>
                </a>
              ))}
            </div>
          </div>
          <nav>
            <p className="label">EXPLORE</p>
            <ul className="mt-4 space-y-2">
              {["Home", "Flavours", "About", "Offers", "Contact"].map((l) => (
                <li key={l}>
                  <button onClick={() => scrollToId(l.toLowerCase())} className="text-cream/75 transition hover:translate-x-1 hover:text-cream">
                    {l}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="label">CONTACT</p>
            <ul className="mt-4 space-y-2 text-cream/75">
              <li>
                <a href="mailto:hello@milkshake.example" className="hover:text-cream">
                  hello@milkshake.example
                </a>
              </li>
              <li>
                <a href="tel:+15550142368" className="hover:text-cream">
                  +1 (555) 014-2368
                </a>
              </li>
              <li>24 Orchard Lane, Your City</li>
            </ul>
          </div>
          <div>
            <p className="label">OPENING HOURS</p>
            <ul className="mt-4 space-y-2 text-cream/75">
              <li>Mon – Fri · 10am – 9pm</li>
              <li>Sat – Sun · 10am – 11pm</li>
            </ul>
          </div>
        </div>
        <p className="mt-14 text-xs text-cream/40">© {new Date().getFullYear()} MILKSHAKE. All rights reserved.</p>
      </div>
    </footer>
  );
}
