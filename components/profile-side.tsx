"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useT } from "@/lib/i18n/client";
import { Avatar } from "./avatar";
import { Flag } from "./flag";

type Person = { name: string; username: string };
type Props = {
  user: Person & { avatar: string | null; bio: string; location: string; camera: string; website: string; instagram: string; telegram: string; country: string };
  countryLabel: string;
  joined: string;
  published: number;
  own: boolean;
  loggedIn: boolean;
};

function Modal({ onClose, wide, children }: { onClose: () => void; wide?: boolean; children: ReactNode }) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, []);
  return (
    <dialog ref={ref} data-lenis-prevent onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()} className={`m-auto max-h-[96dvh] w-[96vw] overflow-y-auto rounded-xl bg-bg text-fg backdrop:bg-black/70 backdrop:backdrop-blur-sm ${wide ? "min-h-[92dvh]" : "max-w-4xl sm:min-h-[70dvh]"}`}>
      <div className="relative p-6 sm:p-16">
        <button type="button" onClick={onClose} aria-label={t("flow.close")} className="absolute right-6 top-5 text-4xl leading-none">×</button>
        {children}
      </div>
    </dialog>
  );
}

function MessageForm({ to, onClose }: { to: Person; onClose: () => void }) {
  const t = useT();
  const [list, setList] = useState<Person[]>([to]);
  const [q, setQ] = useState("");
  const [found, setFound] = useState<Person[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setFound([]);
    if (q.trim().length < 2) return;
    const ctl = new AbortController();
    const id = setTimeout(async () => {
      const res = await fetch(`/api/users?q=${encodeURIComponent(q.trim())}`, { signal: ctl.signal }).catch(() => null);
      if (res?.ok) setFound(await res.json());
    }, 250);
    return () => {
      clearTimeout(id);
      ctl.abort();
    };
  }, [q]);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const res = await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ to: list.map((u) => u.username), subject: f.get("subject"), body: f.get("body") }) }).catch(() => null);
    setBusy(false);
    if (res?.ok) setSent(true);
    else setError((await res?.json().catch(() => null))?.error ?? t("err.generic"));
  }

  const input = "mt-2 w-full border-b border-fg bg-transparent py-3 text-lg outline-none focus-visible:border-b-2";
  if (sent) return <p role="status" className="py-24 text-center font-serif text-4xl">{t("msg.sent")}</p>;
  return (
    <form onSubmit={send} className="max-w-3xl space-y-7">
      <h2 className="font-serif text-5xl italic">{t("msg.title")}</h2>
      <div>
        <label htmlFor="m-to" className="font-semibold">{t("msg.to")}</label>
        <div className="mt-3 flex flex-wrap gap-3 text-muted">
          {list.map((u) => (
            <button key={u.username} type="button" onClick={() => setList((l) => l.filter((x) => x.username !== u.username))}>{u.name} (×)</button>
          ))}
        </div>
        <input id="m-to" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("msg.search")} autoComplete="off" className={input} />
        {found.filter((u) => !list.some((x) => x.username === u.username)).map((u) => (
          <button key={u.username} type="button" onClick={() => { setList((l) => [...l, u]); setQ(""); }} className="block w-full py-2 text-left hover:bg-soft">
            {u.name} <span className="text-muted">@{u.username}</span>
          </button>
        ))}
      </div>
      <label className="block font-semibold">
        {t("msg.subject")}
        <input name="subject" required maxLength={120} placeholder={t("msg.subjectPh")} className={`${input} font-normal`} />
      </label>
      <label className="block font-semibold">
        {t("msg.body")}
        <textarea name="body" required maxLength={3000} rows={5} placeholder={t("msg.bodyPh")} className={`${input} font-normal`} />
      </label>
      {error && <p role="alert" className="text-danger">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={busy || !list.length} className="btn btn-primary">{t("msg.send")}</button>
        <button type="button" onClick={onClose} className="btn btn-ghost">{t("msg.abort")}</button>
      </div>
    </form>
  );
}

export function ProfileSide({ user, countryLabel, joined, published, own, loggedIn }: Props) {
  const t = useT();
  const [modal, setModal] = useState<"about" | "message" | null>(null);
  const close = () => setModal(null);
  const item = "font-semibold hover:text-accent";
  const link = { target: "_blank", rel: "noopener noreferrer nofollow", className: "hover:text-accent" };
  const ig = user.instagram.replace(/^@+/, "");

  return (
    <aside className="order-first flex flex-col items-center justify-center gap-6 py-8 lg:justify-end lg:pb-16 lg:fixed lg:right-0 lg:top-0 lg:z-0 lg:order-last lg:h-dvh lg:w-32">
      <h1 className="text-center font-serif text-3xl leading-tight lg:max-h-[65dvh] lg:rotate-180 lg:overflow-hidden lg:whitespace-nowrap lg:text-4xl lg:[writing-mode:vertical-rl]">{user.name}</h1>
      <span aria-hidden className="h-px w-32 bg-fg" />
      <div className="flex gap-6 lg:flex-col lg:items-center lg:gap-2">
        <button type="button" onClick={() => setModal("about")} className={item}>{t("pm.about")}</button>
        {!own && (loggedIn
          ? <button type="button" onClick={() => setModal("message")} className={item}>{t("pm.message")}</button>
          : <Link href="/login" className={item}>{t("pm.message")}</Link>)}
        <Link href={`/u/${user.username}?view=overview`} className={item}>{t("pm.overview")}</Link>
      </div>
      {modal === "about" && (
        <Modal onClose={close}>
          <div className="flex flex-col items-center gap-5 text-center">
            <Avatar name={user.name} avatar={user.avatar} size={124} />
            <h2 className="font-serif text-5xl">{user.name}</h2>
            <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              {(user.country || user.location) && (
                <span className="inline-flex items-center gap-2">
                  <Flag code={user.country} />
                  {[countryLabel, user.location].filter(Boolean).join(", ")}
                </span>
              )}
              <span>{t("pm.published", { n: published })}</span>
              <span>{joined}</span>
              {ig && <a href={`https://instagram.com/${ig}`} {...link}>Instagram @{ig}</a>}
              {user.telegram && <a href={`https://t.me/${user.telegram}`} {...link}>Telegram @{user.telegram}</a>}
              {user.website && <a href={user.website} {...link}>{user.website.replace(/^https?:\/\//, "")}</a>}
              {user.camera && <span>{user.camera}</span>}
            </p>
            {user.bio && <p className="max-w-[60ch] whitespace-pre-line leading-relaxed">{user.bio}</p>}
            {own && <Link href="/settings" className="btn btn-ghost btn-sm">{t("profile.edit")}</Link>}
          </div>
        </Modal>
      )}
      {modal === "message" && (
        <Modal onClose={close} wide>
          <MessageForm to={user} onClose={close} />
        </Modal>
      )}
    </aside>
  );
}