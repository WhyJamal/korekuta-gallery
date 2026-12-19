"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useT } from "@/lib/i18n/client";

type Props = {
  url: string;
  method?: "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  children: ReactNode;
  confirmText?: string;
  className?: string;
  redirectTo?: string;
};

// Bitta tugma: so'rov yuboradi, keyin sahifani yangilaydi (yoki boshqa sahifaga o'tadi).
export function ActionButton({ url, method = "POST", body, children, confirmText, className = "btn btn-ghost btn-sm", redirectTo }: Props) {
  const t = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setError(j.error ?? t("err.generic"));
        return;
      }
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button type="button" onClick={run} disabled={busy} className={className}>
        {children}
      </button>
      {error && <span className="text-xs text-danger">{error}</span>}
    </span>
  );
}
