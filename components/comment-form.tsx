"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/lib/i18n/client";

export function CommentForm({ photoId }: { photoId: string }) {
  const t = useT();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = String(new FormData(form).get("body") ?? "");
    setBusy(true);
    setError("");
    const res = await fetch(`/api/photos/${photoId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    setBusy(false);
    if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? t("err.generic"));
    form.reset();
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-3">
      <textarea name="body" rows={3} required maxLength={1000} placeholder={t("comments.placeholder")} aria-label={t("comments.placeholder")} className="field" />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button type="submit" disabled={busy} className="btn btn-primary">{t("comments.submit")}</button>
    </form>
  );
}
