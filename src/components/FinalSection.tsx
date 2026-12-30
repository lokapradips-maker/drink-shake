import { lazy, useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Safe3D } from "./Safe3D";
import { useInView } from "../lib/hooks";
import { scrollToId } from "../lib/scroll";
import { FLAVOURS } from "../lib/data";

const Finale = lazy(() => import("../three/Finale"));

export default function FinalSection() {
  const ref = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const title = useRef<HTMLDivElement>(null);
  const { inView } = useInView(ref, "0px");
  const near = useInView(ref, "2200px");

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: "top 75%",
      end: "bottom bottom",
      onUpdate: (s) => {
        progress.current = s.progress;
        title.current?.classList.toggle("is-in", s.progress > 0.45);
      },
    });
    return () => st.kill();
  }, []);

  return (
    <section ref={ref} className="relative h-[260svh] bg-[#160806]">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[radial-gradient(ellipse_80%_65%_at_50%_52%,#7a2634_0%,#38100f_45%,#120604_100%)]">
        <div className="spotlight absolute inset-0" />
        <div className="absolute inset-0">
          <Safe3D
            fallback={
              <div className="flex h-full items-center justify-center gap-2 px-4">
                {FLAVOURS.map((f) => (
                  <img key={f.id} src={f.image} alt={f.name} className="w-1/5 max-w-[220px] rounded-2xl" />
                ))}
              </div>
            }
          >
            {near.seen && <Finale progress={progress} active={inView} />}
          </Safe3D>
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-black/70 via-black/35 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
        <div ref={title} className="finale pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-4 pb-8 pt-24 text-center md:pb-12 md:pt-28">
          <h2 className="display text-[clamp(2.2rem,6vw,5.6rem)] leading-[0.92] text-cream drop-shadow-[0_8px_30px_rgba(0,0,0,.6)]">
            <span className="block">FIVE FLAVOURS.</span>
            <span className="serif block font-light italic text-[#ffc7cf]">INFINITE HAPPINESS.</span>
          </h2>
          <button onClick={() => scrollToId("flavours")} className="btn btn-primary pointer-events-auto !px-10 !py-4">
            EXPLORE OUR MENU
          </button>
        </div>
      </div>
    </section>
  );
}
