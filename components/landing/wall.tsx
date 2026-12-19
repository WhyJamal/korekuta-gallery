"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { LandingPhoto } from "@/lib/gallery";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Props = { photos: LandingPhoto[]; title: string; cta: string };

// Galereya devori: uchta ustun turli tezlikda siljiydi (chuqurlik hissi). Faqat keng ekranda.
export function Wall({ photos, title, cta }: Props) {
  const root = useRef<HTMLElement>(null);
  const cols: LandingPhoto[][] = [[], [], []];
  photos.forEach((p, i) => cols[i % 3].push(p));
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

  if (photos.length < 3) return null;
  return (
    <section ref={root} className="overflow-hidden bg-bg px-4 py-24 sm:px-8">
      <h2 className="text-center font-serif text-5xl leading-tight sm:text-6xl">{title}</h2>
      <div className="mx-auto mt-16 grid max-w-5xl grid-cols-2 items-start gap-4 pb-32 md:grid-cols-3 md:gap-8">
        {cols.map((col, ci) => (
          <div key={ci} data-col className={`flex flex-col gap-4 md:gap-8 ${ci === 2 ? "hidden md:flex" : ""} ${ci === 1 ? "md:mt-24" : ""}`}>
            {col.map((p) => (
              <Link key={p.id} href={`/photo/${p.id}`} className="group block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/media/${p.id}-t.webp`} alt={p.title} width={p.width} height={p.height} loading="lazy" className="h-auto w-full bg-soft" />
                <span className="mt-2 flex justify-between gap-3 text-xs">
                  <span className="truncate font-medium group-hover:text-accent">{p.title}</span>
                  <span className="shrink-0 text-muted">{p.author}</span>
                </span>
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="-mt-16 text-center">
        <Link href="/gallery" className="btn btn-ghost">{cta}</Link>
      </div>
    </section>
  );
}
