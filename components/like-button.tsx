"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/lib/i18n/client";

type Props = { id: string; count: number; liked: boolean; loggedIn: boolean; onChange?: (s: { liked: boolean; likes: number }) => void };

export function LikeButton({ id, count, liked, loggedIn, onChange }: Props) {
  const t = useT();
  const router = useRouter();
  const [state, setState] = useState({ count, liked });
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!loggedIn) return router.push("/login");
    if (busy) return;
    const prev = state;
    const next = !prev.liked;
    setBusy(true);
    setState({ liked: next, count: prev.count + (next ? 1 : -1) });
    try {
      const res = await fetch(`/api/photos/${id}/like`, { method: next ? "POST" : "DELETE" });
      if (!res.ok) throw new Error("like failed");
      const j: { liked: boolean; likes: number } = await res.json();
      setState({ liked: j.liked, count: j.likes });
      onChange?.({ liked: j.liked, likes: j.likes });
    } catch {
      setState(prev);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={state.liked}
      aria-label={state.liked ? t("photo.unlike") : t("photo.like")}
      title={t("photo.likes", { n: state.count })}
      className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="1.75" strokeLinejoin="round" aria-hidden
        fill={state.liked ? "var(--accent)" : "none"} stroke={state.liked ? "var(--accent)" : "currentColor"}>
        <path d="M12 20.5s-7.5-4.6-9.2-9.3C1.7 8 3.6 4.8 6.9 4.8c2 0 3.5 1.1 5.1 3 1.6-1.9 3.1-3 5.1-3 3.3 0 5.2 3.2 4.1 6.4-1.7 4.7-9.2 9.3-9.2 9.3Z" />
      </svg>
      <span className="tabular-nums">{state.count}</span>
    </button>
  );
}
