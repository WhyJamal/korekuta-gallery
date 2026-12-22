"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { LandingPhoto } from "@/lib/gallery";
import { DEFAULT_WALL } from "@/lib/landing-defaults";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Props = { photos: LandingPhoto[]; title: string; cta: string };

// Teng ustunlar o'rniga bitta tarmoqda uch xil o'lcham (katta, o'rta, kichik) va chekka tekislanishi. Har bir surat o'z
// nisbatida kesiladi, navbat bilan chap va o'ngdan ochiladi va turli tezlikda siljiydi.
const SLOTS = [
  { cls: "col-span-2 md:col-span-7 md:col-start-1", ratio: "aspect-[4/5]", speed: 30 },
  { cls: "md:col-span-4 md:col-start-9 md:mt-28", ratio: "aspect-square", speed: 90 },
  { cls: "md:col-span-4 md:col-start-2", ratio: "aspect-square", speed: 50 },
  { cls: "md:col-span-6 md:col-start-7 md:-mt-28", ratio: "aspect-[3/2]", speed: 70 },
  { cls: "md:col-span-5 md:col-start-1", ratio: "aspect-[3/2]", speed: 40 },
  { cls: "md:col-span-5 md:col-start-7 md:mt-16", ratio: "aspect-[3/2]", speed: 100 },
];
// Standart suratlar slot nisbatiga mos tartibda: tik, kvadrat, kvadrat, keng, keng, keng.
const FILL_ORDER = [1, 4, 2, 0, 3, 5];

export function Wall({ photos, title, cta }: Props) {
  const root = useRef<HTMLElement>(null);
  type Tile = { key: string; href?: string; src: string; title: string; author: string; width: number; height: number };
  const real: Tile[] = photos.map((p) => ({ key: p.id, href: `/photo/${p.id}`, src: `/media/${p.id}-t.webp`, title: p.title, author: p.author, width: p.width, height: p.height }));
  const fill: Tile[] = FILL_ORDER.map((i) => DEFAULT_WALL[i]).filter(Boolean).slice(0, Math.max(0, 6 - real.length)).map((d) => ({ key: d.src, ...d }));
  const tiles = [...real, ...fill].slice(0, 6);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((tile, i) => {
          const st = { trigger: tile, start: "top 90%" };
          // Navbat bilan chapdan va o'ngdan ochiladi.
          const from = i % 2 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
          gsap.fromTo(tile, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.out", scrollTrigger: st });
          gsap.fromTo(tile.querySelector("img"), { scale: 1.2 }, { scale: 1, duration: 1.8, ease: "expo.out", scrollTrigger: st });
        });
      });

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-slot]").forEach((el, i) => {
          const s = SLOTS[i]?.speed ?? 50;
          gsap.fromTo(el, { y: s }, { y: -s, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="overflow-hidden bg-bg px-4 py-24 sm:px-8">
      <h2 className="text-center font-serif text-5xl leading-tight sm:text-6xl">{title}</h2>
      <div className="mx-auto mt-16 grid max-w-6xl grid-cols-2 items-start gap-x-4 gap-y-12 pb-32 md:grid-cols-12 md:gap-x-8 md:gap-y-20">
        {tiles.map((p, i) => {
          const slot = SLOTS[i];
          const inner = (
            <>
              <span className="block overflow-hidden bg-soft">
                <span className="block transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.src} alt={p.title} width={p.width} height={p.height} loading="lazy" className={`${slot.ratio} w-full object-cover`} />
                </span>
              </span>
              <span className="mt-3 flex items-baseline justify-between gap-3 text-xs">
                <span className="truncate font-medium">{p.title}</span>
                <span className="shrink-0 text-muted">{p.author}</span>
              </span>
            </>
          );
          return (
            <div key={p.key} data-slot className={slot.cls}>
              {p.href ? (
                <Link href={p.href} data-tile className="group block">{inner}</Link>
              ) : (
                <div data-tile className="group block">{inner}</div>
              )}
            </div>
          );
        })}
      </div>
      <div className="-mt-16 text-center">
        <Link href="/gallery" className="btn btn-ghost">{cta}</Link>
      </div>
    </section>
  );
} 