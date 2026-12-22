"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { DEFAULT_HERO, DEFAULT_STORY } from "@/lib/landing-defaults";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// photo endi ishlatilmaydi: tik surat har doim o'zimizning public/landing/story.jpg rasmi (foydalanuvchi suratlari emas).
type Props = { photo?: { id: string; title: string; width: number; height: number } | null; title: string; text: string };

// Qora bo'lim: tik surat ochilib (clip-path) boradi, matn so'zma-so'z yorishadi (skroll bilan).
export function Story({ title, text }: Props) {
  // Yangi hero tik tog' suratini ishlatgani uchun bu yerda ikkinchi, qora-oq tog' surati ko'rsatiladi (takrorlanmasin).
  const img = { ...DEFAULT_STORY, src: DEFAULT_HERO, title: "Snow ridge" };
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-img]",
          { scale: 1.25, clipPath: "inset(14% 14% 14% 14%)" },
          {
            scale: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 25%", scrub: true },
          },
        );
        gsap.fromTo(
          ".story-word",
          { opacity: 0.2 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: { trigger: "[data-copy]", start: "top 80%", end: "bottom 55%", scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative z-10 -mt-20 bg-black px-6 pb-28 pt-16 text-white lg:-mt-28">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-12 lg:flex-row lg:justify-between lg:gap-20">
        <div className="overflow-hidden lg:-mt-40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-img
            src={img.src}
            alt={img.title}
            width={img.width}
            height={img.height}
            className="h-[26rem] w-auto max-w-[18rem] object-cover object-[58%_50%] will-change-transform lg:h-[30rem]"
          />
        </div>
        <div data-copy className="max-w-md lg:text-left">
          <h2 className="font-serif text-5xl leading-tight">{title}</h2>
          <p className="mt-6 text-[1.1rem] font-medium leading-snug">
            {text.split(" ").map((w, i) => (
              <span key={i} className="story-word inline-block">{w}&nbsp;</span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}