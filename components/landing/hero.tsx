"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { DEFAULT_HERO, DEFAULT_STORY, DEFAULT_WALL } from "@/lib/landing-defaults";
import { Framed } from "./frame";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// heroId ishlatilmaydi: ramkada o'zimizning public/landing suratlari navbat bilan osiladi.
type Props = { heroId?: string | null; title: string; text: string; tagline: string; cta: string; href: string };

// Beshta ish: ramka har birining nisbatiga qarab o'zgaradi (galereyada suratlar qayta osilgandek).
const WORKS = [
  { src: DEFAULT_HERO, title: "Snow ridge", ar: 2558 / 1600 },
  { src: DEFAULT_STORY.src, title: "Quiet ridge", ar: 1728 / 2304 },
  { src: DEFAULT_WALL[1].src, title: "Painted ceiling", ar: 2160 / 2700 },
  { src: DEFAULT_WALL[4].src, title: "Island at dusk", ar: 1 },
  { src: DEFAULT_WALL[5].src, title: "Forest bridge", ar: 1920 / 1080 },
];
const N = WORKS.length;

// Muzey devori: qorong'i xona, qog'oz (passe-partout) ichida bitta surat, tepasida rasm chirog'i. Skroll ramkani
// pinlaydi va suratni almashtiradi: yangi surat pastdan "ko'tariladi", ramka nisbati silliq o'zgaradi, yorliq yangilanadi.
export function Hero({ title, text, tagline, cta, href }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const photo = el.querySelector<HTMLElement>("[data-photo]");
        const hang = el.querySelector<HTMLElement>("[data-hang]");
        const slides = gsap.utils.toArray<HTMLElement>("[data-slide]");
        gsap.set(slides.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });

        // 1) Kirish: chiroq ikki marta pirpirab yonadi, keyin ramka va matn chiqadi.
        const intro = gsap.timeline();
        intro
          .fromTo("[data-wall]", { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power2.out" }, 0)
          .to("[data-lamp]", { keyframes: [{ opacity: 0.45, duration: 0.12 }, { opacity: 0.1, duration: 0.1 }, { opacity: 0.75, duration: 0.15 }, { opacity: 0.3, duration: 0.1 }, { opacity: 1, duration: 0.6 }] }, 0.5)
          .fromTo("[data-mat]", { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1.4, ease: "expo.out" }, 1.1)
          .from(".hero-word", { yPercent: 115, duration: 1.1, ease: "expo.out", stagger: { each: 0.09, ease: "power2.in" } }, 1.2)
          .from(".hero-fade", { opacity: 0, y: 14, duration: 0.9, ease: "power3.out", stagger: 0.12 }, 1.7);

        // 2) Skroll: ekran pinlanadi, har bosqichda keyingi surat osiladi. Bosqichlarga yopishadi (snap).
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: `+=${(N - 1) * 90}%`,
            pin: true,
            scrub: 0.6,
            snap: { snapTo: "labelsDirectional", duration: { min: 0.15, max: 0.5 }, ease: "power1.inOut" },
          },
        });
        tl.addLabel("l0", 0);
        for (let i = 1; i < N; i++) {
          const t = i - 1;
          tl.to(photo, { "--ar": WORKS[i].ar, duration: 1 }, t)
            .to(slides[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, t)
            .to(slides[i - 1].querySelector("img"), { yPercent: -10, duration: 1 }, t)
            .fromTo(slides[i].querySelector("img"), { yPercent: 10 }, { yPercent: 0, duration: 1 }, t)
            .to(`[data-label="${i - 1}"]`, { opacity: 0, y: -10, duration: 0.45, ease: "power2.in" }, t)
            .fromTo(`[data-label="${i}"]`, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, t + 0.5)
            .to("[data-roll]", { yPercent: -(100 / N) * i, duration: 1 }, t)
            .addLabel(`l${i}`, i);
        }

        // 3) Ramka kursorga juda sal ergashadi (±2°), xuddi devorga osilgandek.
        const rx = gsap.quickTo(hang, "rotationY", { duration: 1, ease: "power3" });
        const ry = gsap.quickTo(hang, "rotationX", { duration: 1, ease: "power3" });
        const onMove = (e: PointerEvent) => {
          hang?.style.setProperty("--gx", String(50 + (e.clientX / window.innerWidth - 0.5) * 100));
          rx((e.clientX / window.innerWidth - 0.5) * 4);
          ry((e.clientY / window.innerHeight - 0.5) * -3);
        };
        el.addEventListener("pointermove", onMove);
        return () => el.removeEventListener("pointermove", onMove);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-[100svh] min-h-[40rem] overflow-hidden bg-[#0d0c0b] text-[#ece9e2]" style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 94%)" }}>
      <div data-wall className="absolute inset-0">
        <div className="relative flex h-full flex-col px-6 pb-24 pt-24 lg:block lg:p-0">
          {/* Chap ustun: sarlavha va matn */}
          <div className="z-10 flex flex-col justify-between lg:absolute lg:bottom-36 lg:left-16 lg:top-28 lg:w-[30%]">
            <h1 className="font-serif text-[2.2rem] leading-[0.98] tracking-tight lg:text-[clamp(2.6rem,4.6vw,5rem)]">
              {title.split(" ").map((w, i) => (
                <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                  <span className="hero-word inline-block">{w}&nbsp;</span>
                </span>
              ))}
            </h1>
            <div className="hidden max-w-xs lg:block">
              <p className="hero-fade text-[15px] leading-relaxed text-[#ece9e2]/85">{text}</p>
              <p className="hero-fade mt-4 text-[15px] italic text-[#ece9e2]/60">{tagline}</p>
              <Link href={href} className="hero-fade mt-7 inline-flex items-center gap-3 border border-[#ece9e2]/60 px-8 py-3 text-sm font-semibold transition-colors duration-300 hover:bg-[#ece9e2] hover:text-black">
                {cta}
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>

          {/* Osilgan ish */}
          <div className="flex flex-1 items-center justify-center lg:absolute lg:inset-y-0 lg:right-0 lg:w-[64%]" style={{ perspective: 1400 }}>
            <div data-hang className="relative" style={{ transformStyle: "preserve-3d" }}>
              {/* Rasm chirog'i: mis plank va pastga tushuvchi yorug'lik konusi */}
              <div data-lamp className="pointer-events-none absolute -top-5 left-1/2 w-[46%] -translate-x-1/2">
                <div className="h-[5px] rounded-full bg-gradient-to-b from-[#e3c88e] to-[#7a6137] shadow-[0_0_24px_6px_rgba(255,226,170,.35)]" />
                <div className="absolute left-1/2 top-1 h-[80vh] w-[210%] -translate-x-1/2" style={{ background: "radial-gradient(ellipse 50% 100% at 50% 0%, rgba(255,236,200,.17), transparent 72%)" }} />
              </div>
              <Framed data-mat>
                <div
                  data-photo
                  className="relative overflow-hidden bg-black [--cap:calc(100vw-7rem)] [--h:min(42svh,30rem)] lg:[--cap:48vw] lg:[--h:min(50svh,30rem)]"
                  style={{ ["--ar" as string]: WORKS[0].ar, width: "min(calc(var(--h) * var(--ar)), var(--cap))", aspectRatio: "var(--ar)" } as React.CSSProperties}
                >
                  {WORKS.map((w, i) => (
                    <div key={w.src} data-slide className="absolute inset-0 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={w.src} alt={w.title} className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover" loading={i ? "lazy" : "eager"} />
                    </div>
                  ))}
                </div>
              </Framed>
              {/* Devor yorlig'i */}
              <div className="relative z-10 mt-5 flex items-start justify-between text-[11px] uppercase tracking-[0.18em]">
                <div className="relative h-4 flex-1">
                  {WORKS.map((w, i) => (
                    <span key={w.title} data-label={i} className={`absolute left-0 top-0 whitespace-nowrap ${i ? "opacity-0" : ""}`}>
                      {w.title} <span className="hidden text-[#ece9e2]/50 sm:inline">· Korekutā</span>
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-1 tabular-nums">
                  <div className="h-4 overflow-hidden">
                    <div data-roll>
                      {WORKS.map((_, i) => (
                        <div key={i} className="h-4 leading-4">{String(i + 1).padStart(2, "0")}</div>
                      ))}
                    </div>
                  </div>
                  <span className="text-[#ece9e2]/50">/ {String(N).padStart(2, "0")}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Telefonda: tagline va tugma pastda */}
          <div className="z-10 mt-4 lg:hidden">
            <p className="hero-fade text-[15px] italic text-[#ece9e2]/70">{tagline}</p>
            <Link href={href} className="hero-fade mt-4 inline-flex items-center gap-3 border border-[#ece9e2]/60 px-7 py-3 text-sm font-semibold">
              {cta}
              <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}