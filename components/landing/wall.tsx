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

// Galereya devori: uchta ustun turli tezlikda siljiydi (chuqurlik hissi). Faqat keng ekranda.
export function Wall({ photos, title, cta }: Props) {
  const root = useRef<HTMLElement>(null);
  // Haqiqiy suratlar yetmasa, standart suratlar bilan to'ldiriladi (ular havolasiz).
  type Tile = { key: string; href?: string; src: string; title: string; author: string; width: number; height: number };
  const real: Tile[] = photos.map((p) => ({ key: p.id, href: `/photo/${p.id}`, src: `/media/${p.id}-t.webp`, title: p.title, author: p.author, width: p.width, height: p.height }));
  const fill: Tile[] = DEFAULT_WALL.slice(0, Math.max(0, 6 - real.length)).map((d) => ({ key: d.src, ...d }));
  const tiles = [...real, ...fill];
  const cols: Tile[][] = [[], [], []];
  tiles.forEach((p, i) => cols[i % 3].push(p));
  const travel = [90, 25, 140];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-col]").forEach((el, i) => {
          gsap.fromTo(
            el,
            { y: travel[i] },
            { y: -travel[i], ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="overflow-hidden bg-bg px-4 py-24 sm:px-8">
      <h2 className="text-center font-serif text-5xl leading-tight sm:text-6xl">{title}</h2>
      <div className="mx-auto mt-16 grid max-w-5xl grid-cols-2 items-start gap-4 pb-32 md:grid-cols-3 md:gap-8">
        {cols.map((col, ci) => (
          <div key={ci} data-col className={`flex flex-col gap-4 md:gap-8 ${ci === 2 ? "hidden md:flex" : ""} ${ci === 1 ? "md:mt-24" : ""}`}>
            {col.map((p) => {
              const inner = (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.src} alt={p.title} width={p.width} height={p.height} loading="lazy" className="h-auto w-full bg-soft" />
                  <span className="mt-2 flex justify-between gap-3 text-xs">
                    <span className="truncate font-medium group-hover:text-accent">{p.title}</span>
                    <span className="shrink-0 text-muted">{p.author}</span>
                  </span>
                </>
              );
              return p.href ? (
                <Link key={p.key} href={p.href} className="group block">{inner}</Link>
              ) : (
                <div key={p.key} className="group block">{inner}</div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="-mt-16 text-center">
        <Link href="/gallery" className="btn btn-ghost">{cta}</Link>
      </div>
    </section>
  );
}
