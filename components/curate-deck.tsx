"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useT } from "@/lib/i18n/client";

export type QueuePhoto = {
  id: string;
  title: string;
  description: string;
  category: string;
  width: number;
  height: number;
  author: { name: string; username: string };
};

export function CurateDeck({ photos }: { photos: QueuePhoto[] }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const photo = photos[index];

  const vote = useCallback(
    async (value: 1 | -1) => {
      if (!photo || busy) return;
      setBusy(true);
      setNote("");
      try {
        const res = await fetch(`/api/photos/${photo.id}/vote`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value }),
        });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) return setNote(j.error ?? t("err.generic"));
        setNote(j.status === "PUBLISHED" ? t("curate.nowPublished") : j.status === "REJECTED" ? t("curate.nowRejected") : t("curate.voted"));
        setIndex((i) => i + 1);
      } finally {
        setBusy(false);
      }
    },
    [photo, busy, t],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || e.metaKey || e.ctrlKey) return;
      if (e.key === "y" || e.key === "ArrowRight") vote(1);
      if (e.key === "n" || e.key === "ArrowLeft") vote(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [vote]);

  if (!photo) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-serif text-3xl">{t("curate.emptyTitle")}</h1>
        <p className="mt-2 text-muted">{t("curate.emptyText")}</p>
        {note && <p className="mt-4 text-sm">{note}</p>}
        <Link href="/gallery" className="btn btn-ghost mt-8">{t("curate.back")}</Link>
      </div>
    );
  }

  // Telefonda juda uzun (tik) suratda ramka rasm bilan birga uzayadi va butun sahifa skroll bo'ladi. Kompyuterda hamma surat ekranga sig'adi, skroll yo'q.
  const tall = photo.width / photo.height < 0.75;
  return (
    <div className="flex flex-col max-lg:min-h-[calc(100dvh-4.4rem)] max-lg:pb-48 lg:h-dvh lg:overflow-hidden">
      <div className={`flex flex-1 justify-center bg-soft p-2 sm:p-6 ${tall ? "items-start lg:items-center" : "items-center"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={photo.id}
          src={`/media/${photo.id}.jpg`}
          alt={photo.title}
          width={photo.width}
          height={photo.height}
          className={tall ? "h-auto max-w-full lg:max-h-[calc(100dvh-9rem)] lg:w-auto lg:object-contain" : "h-auto max-h-[calc(100dvh-20rem)] w-auto max-w-full object-contain lg:max-h-[calc(100dvh-9rem)]"}
        />
      </div>
      {/* Buyruqlar telefonda ekran pastiga qotirilgan (sahifa ichida alohida skroll yo'q), kompyuterda ostida turadi (uzun rasmda ham yuqorida qolib ketmaydi). */}
      <div className="fixed inset-x-0 bottom-0 z-10 grid lg:static items-center gap-3 border-t border-line bg-bg px-4 py-3 max-lg:pb-24 sm:grid-cols-[auto_1fr_auto] sm:gap-6 sm:px-6">
        <button type="button" onClick={() => vote(-1)} disabled={busy} className="btn btn-ghost order-2 sm:order-none">
          {t("curate.reject")} <kbd className="text-xs text-muted">N</kbd>
        </button>
        <div className="min-w-0 text-center">
          <p className="truncate font-medium">{photo.title}</p>
          <p className="truncate text-sm text-muted">
            {photo.author.name} · {t(`cat.${photo.category}`)} · {index + 1} / {photos.length}
          </p>
          {note && <p role="status" className="text-xs text-danger">{note}</p>}
        </div>
        <button type="button" onClick={() => vote(1)} disabled={busy} className="btn btn-primary order-3 sm:order-none">
          <span className="dot" /> {t("curate.publish")} <kbd className="text-xs opacity-60">Y</kbd>
        </button>
      </div>
    </div>
  );
}