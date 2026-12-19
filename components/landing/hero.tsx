"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { DEFAULT_HERO } from "@/lib/landing-defaults";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// heroId endi ishlatilmaydi: hero har doim o'zimizning public/landing/hero.jpg rasmini ko'rsatadi (foydalanuvchi suratlari emas).
type Props = { heroId?: string | null; title: string; text: string; tagline: string; cta: string; href: string };

export function Hero({ title, text, tagline, cta, href }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Fon surat sekinroq siljiydi (uzoq qatlam), matn esa sahifa bilan birga.
        gsap.to("[data-bg]", {
          yPercent: 12,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.from(".hero-word", { yPercent: 115, duration: 1.1, ease: "expo.out", stagger: 0.07, delay: 0.1 });
        gsap.from(".hero-fade", { opacity: 0, y: 14, duration: 0.9, ease: "power3.out", stagger: 0.12, delay: 0.55 });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative min-h-[36rem] overflow-hidden bg-bg lg:min-h-[44rem]"
      style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 86%)" }}
    >
      <div data-bg className="absolute inset-x-0 -top-[8%] h-[116%] will-change-transform">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={DEFAULT_HERO} alt="" className="size-full object-cover grayscale" />
        <div className="absolute inset-0 bg-bg/60" />
      </div>
      <div className="relative flex min-h-[inherit] items-center justify-center px-6 pb-40 pt-28 lg:justify-end lg:pr-24">
        <div className="max-w-xl text-center">
          <h1 className="font-serif text-5xl leading-[1.05] sm:text-[3.6rem]">
            {title.split(" ").map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
                <span className="hero-word inline-block">{w}&nbsp;</span>
              </span>
            ))}
          </h1>
          <p className="hero-fade mt-7 text-[15px] leading-relaxed">{text}</p>
          <p className="hero-fade mt-6 text-[15px] italic">{tagline}</p>
          <Link href={href} className="hero-fade btn btn-black mt-9">{cta}</Link>
        </div>
      </div>
    </section>
  );
}