"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { DEFAULT_STORY } from "@/lib/landing-defaults";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// heroId ishlatilmaydi: hero har doim o'zimizning public/landing/story.webp rasmini ko'rsatadi.
type Props = { heroId?: string | null; title: string; text: string; tagline: string; cta: string; href: string };

// Jurnal uslubi: bitta katta surat o'ng tomonda ikki chetga tegib turadi, sarlavha uning "tinch" osmoni ustiga
// chiqadi (mix-blend: yorug' joyda qora, qorong'i joyda oq). Suratning 3 barobar yaqinlashtirilgan detali
// uning chetini kesib o'tadi va logotip ramkasi bilan o'ralgan.
export function Hero({ title, text, tagline, cta, href }: Props) {
  const root = useRef<HTMLElement>(null);
  const img = DEFAULT_STORY;

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const lead = el.querySelector<HTMLElement>("[data-leadimg]");
      const detail = el.querySelector<HTMLElement>("[data-detailmove]");
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Kirish: yetakchi surat birinchi (o'ngdan ochiladi), detal 0.55 s dan keyin ustiga ko'tariladi,
        // sarlavha so'zlari notekis oraliq bilan chiqadi, yordamchi matn oxirida.
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.fromTo("[data-lead]", { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" }, 0)
          .fromTo(lead, { scale: 1.25 }, { scale: 1, duration: 2.2, ease: "power3.out" }, 0)
          .fromTo("[data-detail]", { clipPath: "inset(100% 0% 0% 0%)", y: 50 }, { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.3, clearProps: "clipPath" }, 0.55)
          .from(".hero-word", { yPercent: 115, duration: 1.1, stagger: { each: 0.1, ease: "power2.in" } }, 0.75)
          .from(".hero-fade", { opacity: 0, y: 14, duration: 0.9, ease: "power3.out", stagger: 0.12 }, 1.3);

        // Chuqurlik: kursor bilan orqa qatlam (surat) sekin, old qatlam (detal) tezroq siljiydi.
        const qLead = lead ? gsap.quickTo(lead, "x", { duration: 0.9, ease: "power3" }) : null;
        const qDet = detail ? gsap.quickTo(detail, "x", { duration: 0.9, ease: "power3" }) : null;
        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          qLead?.(nx * -14);
          qDet?.(nx * 26);
        };
        el.addEventListener("pointermove", onMove);

        // Skroll: orqa fon 0.1x, sarlavha sekin, detal tezroq ko'tariladi (tezlik nisbati chuqurlik beradi).
        const st = { trigger: el, start: "top top", end: "bottom top", scrub: true };
        gsap.to(lead, { yPercent: 10, ease: "none", scrollTrigger: st });
        gsap.to("[data-title]", { y: -40, ease: "none", scrollTrigger: st });
        gsap.to(detail, { y: -90, ease: "none", scrollTrigger: st });

        return () => el.removeEventListener("pointermove", onMove);
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative min-h-[calc(62svh+24rem)] overflow-hidden bg-bg lg:min-h-[100svh]"
      style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 90%)" }}
    >
      <div data-lead className="absolute inset-x-0 top-0 h-[62svh] overflow-hidden lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:w-[64%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-leadimg
          src={img.src}
          alt={img.title}
          width={img.width}
          height={img.height}
          className="absolute inset-x-0 -top-[6%] h-[112%] w-full object-cover will-change-transform"
          style={{ objectPosition: "50% 70%" }}
        />
      </div>

      {/* Yaqinlashtirilgan detal: cho'qqi, suratning chetini kesib o'tadi (faqat keng ekranda) */}
      <div data-detailmove className="absolute bottom-[24%] left-[29%] z-10 hidden lg:block">
        <div data-detail>
          <div className="relative h-64 w-48">
            <div className="size-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt="" width={img.width} height={img.height} className="size-full object-cover" style={{ transform: "scale(3.6) translate(-2%, 12.6%)" }} />
            </div>
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute -inset-2.5 h-[calc(100%+1.25rem)] w-[calc(100%+1.25rem)] text-white mix-blend-difference">
              <polyline points="0,12 0,0 100,0 100,100 0,100 0,88" fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <p className="mt-5 flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-white mix-blend-difference">
            <span className="size-1.5 rounded-full bg-accent" />
            {img.title}
            <span className="opacity-60">{img.author}</span>
          </p>
        </div>
      </div>

      <div className="relative flex min-h-[inherit] flex-col justify-between gap-16 px-6 pb-36 pt-28 lg:pb-44 sm:px-12 lg:px-16">
        <h1 data-title className="max-w-none font-serif text-[2.4rem] sm:text-[clamp(3rem,7.4vw,7.5rem)] lg:max-w-[11ch] leading-[0.92] tracking-tight text-white mix-blend-difference">
          {title.split(" ").map((w, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <span className="hero-word inline-block">{w}&nbsp;</span>
            </span>
          ))}
        </h1>
        <div className="max-w-xs">
          <p className="hero-fade text-[15px] leading-relaxed">{text}</p>
          <p className="hero-fade mt-4 text-[15px] italic text-muted">{tagline}</p>
          <Link href={href} className="hero-fade mt-7 inline-flex items-center gap-3 bg-fg px-8 py-3 text-sm font-semibold text-bg transition-colors duration-300 hover:bg-accent hover:text-black">
            {cta}
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}