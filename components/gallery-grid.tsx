"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import type { GalleryItem } from "@/lib/gallery";
import type { Sort, View } from "@/lib/gallery-query";
import { FlowDetail } from "./flow-detail";
import { LikeButton } from "./like-button";
import { useT } from "@/lib/i18n/client";
import { useChrome } from "./chrome-state";

type Props = {
  initial: GalleryItem[];
  nextCursor: string | null;
  category?: string | null;
  username?: string | null;
  awarded?: boolean;
  curator?: string | null;
  sort?: Sort;
  view?: View;
  loggedIn?: boolean;
  /** Profil sahifasi: katta, markazdagi rasmlar, yonida faqat sarlavha. */
  profile?: boolean;
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export function GalleryGrid({ initial, nextCursor, category, username, awarded, curator, sort, view = "thumbs", loggedIn = false, profile = false }: Props) {
  const t = useT();
  const [items, setItems] = useState(initial);
  const [cursor, setCursor] = useState(nextCursor);
  const [busy, setBusy] = useState(false);
  // "Lenta"da hozir ochiq turgan surat va ilgari ochilgan suratlar (yopilganda ham panel animatsiya uchun DOMda qoladi).
  const [openId, setOpenId] = useState<string | null>(null);
  const [mounted, setMounted] = useState<Set<string>>(new Set());

  const { setPhotoOpen } = useChrome();
  // Surat ochilganda chap panel yig'iladi, yopilganda yoki sahifadan chiqilganda qaytadi.
  useEffect(() => {
    setPhotoOpen(openId !== null);
    return () => setPhotoOpen(false);
  }, [openId, setPhotoOpen]);

  const patch = (id: string, p: Partial<GalleryItem>) => setItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...p } : x)));

  function toggle(id: string) {
    setOpenId((cur) => (cur === id ? null : id));
    setMounted((m) => (m.has(id) ? m : new Set(m).add(id)));
  }

  // Ochilganda suratni ekran tepasiga silliq olib keladi (oldingi ochiq surat yopilishi bilan joy o'zgargani uchun ikki marta).
  useEffect(() => {
    if (!openId) return;
    const el = document.getElementById(`flow-${openId}`);
    if (!el) return;
    const t1 = window.setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
    const t2 = window.setTimeout(() => {
      if (Math.abs(el.getBoundingClientRect().top) > 48) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 620);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  async function loadMore() {
    if (!cursor || busy) return;
    setBusy(true);
    const q = new URLSearchParams({ cursor });
    if (category) q.set("category", category);
    if (username) q.set("username", username);
    if (awarded) q.set("awarded", "1");
    if (curator) q.set("curator", curator);
    if (sort) q.set("sort", sort);
    try {
      const res = await fetch(`/api/photos?${q}`);
      if (res.ok) {
        const data: { items: GalleryItem[]; nextCursor: string | null } = await res.json();
        // Offset asosidagi sahifalashda yangi surat chiqib qolsa takrorlanish bo'lishi mumkin, shuning uchun id bo'yicha tozalaymiz.
        setItems((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          return [...prev, ...data.items.filter((p) => !seen.has(p.id))];
        });
        setCursor(data.nextCursor);
      }
    } finally {
      setBusy(false);
    }
  }

  const collapse = (open: boolean): CSSProperties => ({
    display: "grid",
    gridTemplateRows: open ? "1fr" : "0fr",
    opacity: open ? 1 : 0,
    transition: `grid-template-rows 0.55s ${EASE}, opacity 0.4s ease`,
  });

  return (
    <>
      {view === "flow" ? (
        <ul className={profile ? "flow flow-profile" : "flow"}>
          {items.map((p) => {
            const open = openId === p.id;
            return (
              <li key={p.id} id={`flow-${p.id}`} data-open={open} className="scroll-mt-20">
                {/* Hamma rasm bir xil enda, navbat bilan chapga/o'ngga siljigan (1x.com dagi kabi). Ochiq rasm markazga o'tadi. */}
                <div className="flow-fig">
                  <div className="relative md:pr-7">
                    <a
                      href={`/photo/${p.id}`}
                      aria-expanded={open}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                        e.preventDefault();
                        toggle(p.id);
                      }}
                      className={`block bg-soft ${open ? "cursor-zoom-out" : "cursor-zoom-in"}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/media/${p.id}-t.webp`}
                        alt={p.title}
                        width={p.width}
                        height={p.height}
                        loading="lazy"
                        decoding="async"
                        className="flow-img"
                        style={{ "--ar": p.width / p.height } as CSSProperties}
                      />
                    </a>
                    {/* Muallif va sarlavha rasm o'ng tomonida vertikal yoziladi. */}
                    <Link
                      href={`/u/${p.author.username}`}
                      tabIndex={open ? -1 : 0}
                      className="absolute bottom-0 right-0 hidden max-h-[70%] overflow-hidden text-[11px] leading-tight transition-opacity duration-300 [writing-mode:vertical-rl] md:block"
                      style={{ opacity: open ? 0 : 1 }}
                    >
                      {profile ? (
                        <b className="rotate-180 text-base font-semibold">{p.title}</b>
                      ) : (
                        <>
                          <b className="font-semibold">{p.author.name}</b>
                          <span className="text-muted"> {p.title}</span>
                        </>
                      )}
                    </Link>
                  </div>
                  <div style={collapse(!open)} aria-hidden={open} inert={open}>
                    <div className="min-h-0 overflow-hidden">
                      <div className="flex items-center gap-5 px-2 pt-2 text-[15px] md:gap-3 md:px-0 md:text-sm">
                        <LikeButton id={p.id} count={p.likes} liked={p.liked} loggedIn={loggedIn} onChange={(s) => patch(p.id, { liked: s.liked, likes: s.likes })} />
                        {/* Telefonda muallif nomi rasm ostida (desktopda rasm yonida vertikal yoziladi). */}
                        <Link href={`/u/${p.author.username}`} className="font-semibold md:hidden">{p.author.name}</Link>
                      </div>
                    </div>
                  </div>
                </div>
                <div style={collapse(open)} aria-hidden={!open} inert={!open}>
                  <div className="min-h-0 overflow-hidden">
                    {mounted.has(p.id) && (
                      <FlowDetail
                        id={p.id}
                        ar={p.width / p.height}
                        onPatch={(x) => patch(p.id, x)}
                        onRemove={() => {
                          setOpenId(null);
                          setItems((prev) => prev.filter((x) => x.id !== p.id));
                        }}
                        onClose={() => setOpenId(null)}
                      />
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className="jgrid">
          {items.map((p) => {
            const ar = p.width / p.height;
            const style: CSSProperties = { flexGrow: ar * 100, flexBasis: `calc(${ar} * var(--h))` };
            return (
              <li key={p.id} style={style}>
                <Link href={`/photo/${p.id}`} className="block size-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/media/${p.id}-t.webp`} alt={p.title} width={p.width} height={p.height} loading="lazy" decoding="async" />
                  <span className="cap">
                    <span className="dot cap-dot" />
                    <span className="cap-title truncate">{p.title}</span>
                    <span className="cap-author ml-auto shrink-0 opacity-80">{p.author.name}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {cursor && (
        <div className="flex justify-center py-10">
          <button type="button" onClick={loadMore} disabled={busy} className="btn btn-ghost">
            {busy ? t("grid.loading") : t("grid.more")}
          </button>
        </div>
      )}
    </>
  );
}
