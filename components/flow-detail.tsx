"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { GalleryItem } from "@/lib/gallery";
import type { PhotoDetail } from "@/lib/photo-detail";
import { useT } from "@/lib/i18n/client";
import { AwardBadge } from "./badges";
import { LoadingLabel } from "./loading-dots";
import { AwardProvider, AwardShowcase } from "./award-state";
import { AwardControl } from "./award-control";
import { LikeButton } from "./like-button";
import { ShareLinks } from "./share-links";

type Props = {
  id: string;
  /** Rasm nisbati (eni / bo'yi): yuklanish ramkasi rasm eniga teng bo'lishi uchun. */
  ar: number;
  onPatch: (patch: Partial<GalleryItem>) => void;
  onRemove: () => void;
  onClose: () => void;
};

// "Lenta" ko'rinishida surat bosilganda uning ostida joyida ochiladigan ma'lumot paneli.
export function FlowDetail({ id, ar, onPatch, onRemove, onClose }: Props) {
  const t = useT();
  const [d, setD] = useState<PhotoDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/photos/${id}/detail`);
      if (!res.ok) throw new Error("detail failed");
      setD(await res.json());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function call(url: string, init: RequestInit) {
    setError("");
    const res = await fetch(url, init);
    if (!res.ok) {
      setError((await res.json().catch(() => ({}))).error ?? t("err.generic"));
      return false;
    }
    return true;
  }

  async function remove() {
    if (busy || !window.confirm(t("photo.deleteConfirm"))) return;
    setBusy(true);
    const ok = await call(`/api/photos/${id}`, { method: "DELETE" });
    setBusy(false);
    if (ok) onRemove();
  }

  async function postComment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = String(new FormData(form).get("body") ?? "");
    setBusy(true);
    const ok = await call(`/api/photos/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    setBusy(false);
    if (ok) {
      form.reset();
      await load();
    }
  }

  async function removeComment(cid: string) {
    if (await call(`/api/comments/${cid}`, { method: "DELETE" })) await load();
  }

  if (failed) return <p className="py-10 text-center text-sm text-danger">{t("err.generic")}</p>;
  if (!d) {
    // Rasm pastiga ulangan ramka: rasm bilan bir xil o'ramda (md:pr-7) turadi, shuning uchun chap/o'ng chetlari rasm bilan mos tushadi.
    // Foni yo'q (shaffof), faqat chetlari chizilgan; yuqori chizig'i yo'q, rasm tagiga yopishib turadi.
    return (
      <div className="pb-8">
        <div className="mx-auto w-fit max-w-full md:pr-7">
          <div
            role="status"
            aria-busy="true"
            className="flex h-20 max-w-full items-center justify-center border border-t-0 border-line"
            style={{ width: `min(var(--fw), calc(var(--fh) * ${ar}))` }}
          >
            <LoadingLabel label={t("grid.loading")} className="text-[13px] text-muted" />
          </div>
        </div>
      </div>
    );
  }

  const textBtn = "text-sm text-muted hover:text-fg disabled:opacity-50";
  return (
    <div className="pb-10 pt-8">
      <div className="mx-auto max-w-3xl">
      <AwardProvider initial={d.award}>
      <div className="flex flex-col items-center text-center">
        <h2 className="text-[1.7rem] font-light leading-tight">{d.title}</h2>
        <p className="mt-3 text-sm">
          {t("photo.by")}{" "}
          <Link href={`/u/${d.author.username}`} className="font-semibold uppercase hover:text-accent">{d.author.name}</Link>{" "}
          {t("photo.in")}{" "}
          <Link href={`/gallery?c=${d.category}`} className="hover:text-accent">{t(`cat.${d.category}`)}</Link>
          <span className="text-muted"> · {d.date}</span>
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <LikeButton id={d.id} count={d.likes} liked={d.liked} loggedIn={d.loggedIn} onChange={(s) => onPatch({ liked: s.liked, likes: s.likes })} />
          {d.award && <AwardBadge type={d.award} label={t(`award.${d.award}`)} />}
          <Link href={`/photo/${d.id}`} className={textBtn}>{t("flow.permalink")}</Link>
          {d.canAward && (
            <AwardControl
              id={d.id}
              value={d.award}
              onChanged={(type) => {
                onPatch({ award: type });
                void load();
              }}
            />
          )}
          {d.canDelete && (
            <button type="button" disabled={busy} onClick={remove} className={textBtn}>{t("photo.delete")}</button>
          )}
          <button type="button" onClick={onClose} className={textBtn}>{t("flow.close")}</button>
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
        <AwardShowcase />
        {d.description && <p className="mt-8 max-w-[65ch] whitespace-pre-line leading-relaxed">{d.description}</p>}
      </div>
      </AwardProvider>

      <section aria-label={t("comments.title")} className="mx-auto mt-12 max-w-xl">
        {d.comments.length === 0 ? (
          <p className="text-sm">{t("comments.none")}</p>
        ) : (
          <ul className="space-y-5">
            {d.comments.map((c) => (
              <li key={c.id} className="text-[15px]">
                <p className="text-sm">
                  <Link href={`/u/${c.author.username}`} className="font-semibold hover:text-accent">{c.author.name}</Link>
                  {c.author.role !== "MEMBER" && <span className="ml-2 rounded-md border border-line px-2 py-0.5 text-[11px] uppercase tracking-wide text-muted">{t(`role.${c.author.role}`)}</span>}
                  <span className="ml-2 text-muted">{c.date}</span>
                  {c.canDelete && (
                    <button type="button" onClick={() => removeComment(c.id)} className="ml-3 text-muted hover:text-fg">{t("comments.delete")}</button>
                  )}
                </p>
                <p className="mt-1 whitespace-pre-line">{c.body}</p>
              </li>
            ))}
          </ul>
        )}
        {d.loggedIn ? (
          <form onSubmit={postComment} className="mt-6 space-y-3">
            <textarea name="body" rows={3} required maxLength={1000} placeholder={t("comments.placeholder")} aria-label={t("comments.placeholder")} className="field" />
            <button type="submit" disabled={busy} className="btn btn-primary">{t("comments.submit")}</button>
          </form>
        ) : (
          <p className="mt-6 text-sm text-muted"><Link href="/login" className="underline">{t("comments.login")}</Link></p>
        )}
      </section>

      <ShareLinks path={`/photo/${d.id}`} />

      {d.more.length > 0 && (
        <section className="mt-14">
          <h3 className="mb-3 text-sm font-semibold">{t("photo.moreFrom", { name: d.author.name })}</h3>
          <ul className="flex gap-2 overflow-x-auto pb-2">
            {d.more.map((m) => (
              <li key={m.id} className="shrink-0">
                <Link href={`/photo/${m.id}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/media/${m.id}-t.webp`} alt={m.title} loading="lazy" className="h-28 w-auto bg-soft" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      </div>
    </div>
  );
}