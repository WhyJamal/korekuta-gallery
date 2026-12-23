"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { LandingPhoto } from "@/lib/gallery";
import { DEFAULT_WALL } from "@/lib/landing-defaults";
import { Framed } from "./frame";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Props = { photos: LandingPhoto[]; title: string; cta: string };

// Salon uslubida osish: har bir surat qog'oz ramka ichida, uch xil o'lcham, turli chekka. Standart suratlarning
// nomlari haqiqiy mazmuniga moslangan.
const SLOTS = [
  { cls: "col-span-2 md:col-span-7 md:col-start-1", ratio: "aspect-[4/5]", speed: 30 },
  { cls: "md:col-span-4 md:col-start-9 md:mt-28", ratio: "aspect-square", speed: 90 },
  { cls: "md:col-span-4 md:col-start-2", ratio: "aspect-square", speed: 50 },
  { cls: "md:col-span-5 md:col-start-8 md:-mt-28", ratio: "aspect-[3/2]", speed: 70 },
  { cls: "md:col-span-5 md:col-start-1", ratio: "aspect-[3/2]", speed: 40 },
  { cls: "md:col-span-5 md:col-start-7 md:mt-16", ratio: "aspect-[3/2]", speed: 100 },
];
const FILL_ORDER = [1, 4, 2, 0, 3, 5];
const TITLES: Record<string, string> = {
  "/landing/w1.webp": "Tatami room",
  "/landing/w2.webp": "Painted ceiling",
  "/landing/w3.webp": "Orbit",
  "/landing/w4.webp": "Shoreline",
  "/landing/w5.webp": "Island at dusk",
  "/landing/w6.webp": "Forest bridge",
};

export function Wall({ photos, title, cta }: Props) {
  const root = useRef<HTMLElement>(null);
  type Tile = { key: string; href?: string; src: string; title: string; author: string; width: number; height: number };
  const real: Tile[] = photos.map((p) => ({ key: p.id, href: `/photo/${p.id}`, src: `/media/${p.id}-t.webp`, title: p.title, author: p.author, width: p.width, height: p.height }));
  const fill: Tile[] = FILL_ORDER.map((i) => DEFAULT_WALL[i]).filter(Boolean).slice(0, Math.max(0, 6 - real.length)).map((d) => ({ key: d.src, ...d, title: TITLES[d.src] ?? d.title }));
  const tiles = [...real, ...fill].slice(0, 6);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((tile, i) => {
          const st = { trigger: tile, start: "top 90%" };
          const from = i % 2 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
          gsap.fromTo(tile, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.out", clearProps: "clipPath", scrollTrigger: st });
          gsap.fromTo(tile.querySelector("img"), { scale: 1.2 }, { scale: 1, duration: 1.8, ease: "expo.out", scrollTrigger: st });
        });

      });
      // Yorliqlar: faqat sig'masa yonga oqadi. Tomosha boshlangach 1 s kutadi va 1.6 s ichida sekin tezlashadi.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const section = root.current;
        if (!section) return;
        let undo: Array<() => void> = [];
        const build = () => {
          undo.forEach((f) => f());
          undo = [];
          section.querySelectorAll<HTMLElement>("[data-cap]").forEach((cap) => {
            const stat = cap.querySelector<HTMLElement>("[data-static]");
            const t = cap.querySelector<HTMLElement>("[data-t]");
            const a = cap.querySelector<HTMLElement>("[data-a]");
            const run = cap.querySelector<HTMLElement>("[data-run]");
            const track = cap.querySelector<HTMLElement>("[data-track]");
            const group = cap.querySelector<HTMLElement>("[data-group]");
            if (!stat || !t || !a || !run || !track || !group) return;
            if (t.scrollWidth + a.offsetWidth + 12 <= cap.clientWidth) return; // sig'adi: oddiy ko'rinishda qoladi
            stat.style.display = "none";
            run.style.display = "block";
            const fade = "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)";
            cap.style.setProperty("mask-image", fade);
            cap.style.setProperty("-webkit-mask-image", fade);
            const w = group.getBoundingClientRect().width;
            const tween = gsap.to(track, { xPercent: -50, duration: Math.max(4, w / 36), ease: "none", repeat: -1 });
            tween.timeScale(0);
            let live = false;
            const trig = ScrollTrigger.create({
              trigger: cap,
              start: "top 90%",
              once: true,
              onEnter: () => {
                live = true;
                gsap.to(tween, { timeScale: 1, duration: 1.6, delay: 1, ease: "power2.in" });
              },
            });
            const tile = cap.closest("[data-tile]");
            const slow = () => live && gsap.to(tween, { timeScale: 0.15, duration: 0.4, overwrite: "auto" });
            const fast = () => live && gsap.to(tween, { timeScale: 1, duration: 0.4, overwrite: "auto" });
            tile?.addEventListener("pointerenter", slow);
            tile?.addEventListener("pointerleave", fast);
            undo.push(() => {
              tween.kill();
              trig.kill();
              tile?.removeEventListener("pointerenter", slow);
              tile?.removeEventListener("pointerleave", fast);
              stat.style.display = "";
              run.style.display = "";
              cap.style.removeProperty("mask-image");
              cap.style.removeProperty("-webkit-mask-image");
              gsap.set(track, { clearProps: "transform" });
            });
          });
        };
        let timer = 0;
        const onResize = () => {
          window.clearTimeout(timer);
          timer = window.setTimeout(build, 250);
        };
        window.addEventListener("resize", onResize);
        build();
        document.fonts?.ready.then(build);
        return () => {
          window.removeEventListener("resize", onResize);
          window.clearTimeout(timer);
          undo.forEach((f) => f());
        };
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
              <Framed soft fw="clamp(7px, 1.1vw, 13px)" pad="3.4%" bevel={2} className="transition-transform duration-500 ease-out group-hover:-translate-y-1">
                <span className="block overflow-hidden bg-black">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.src} alt={p.title} width={p.width} height={p.height} loading="lazy" className={`${slot.ratio} w-full object-cover`} />
                </span>
              </Framed>
              {/* Yorliq: sig'sa nom chapda, muallif o'ngda. Sig'masa yozuv sekin tezlashib yonga oqadi. */}
              <span data-cap className="relative z-10 mt-4 block overflow-hidden whitespace-nowrap text-[11px] uppercase tracking-[0.18em]">
                <span data-static className="flex items-baseline justify-between gap-3">
                  <span data-t className="min-w-0 truncate">{p.title}</span>
                  <span data-a className="shrink-0 text-muted">{p.author}</span>
                </span>
                <span data-run className="hidden" aria-hidden>
                  <span data-track className="inline-flex will-change-transform">
                    {[0, 1].map((g) => (
                      <span key={g} {...(g === 0 ? { "data-group": "1" } : {})} className="inline-flex shrink-0">
                        {[0, 1, 2].map((k) => (
                          <span key={k} className="shrink-0 pr-8">
                            {p.title}<span className="ml-3 text-muted">· {p.author}</span>
                          </span>
                        ))}
                      </span>
                    ))}
                  </span>
                </span>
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