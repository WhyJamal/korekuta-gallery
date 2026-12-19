"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AWARD_TYPES } from "@/lib/constants";
import { useT } from "@/lib/i18n/client";

// Kurator/admin uchun: mukofot turini tanlash yoki olib tashlash.
export function AwardControl({ id, value, onChanged }: { id: string; value: string | null; onChanged?: (type: string | null) => void }) {
  const t = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function change(next: string) {
    const type = next === "" ? null : next;
    setBusy(true);
    setError("");
    const res = await fetch(`/api/photos/${id}/award`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    setBusy(false);
    if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? t("err.generic"));
    onChanged?.(type);
    router.refresh();
  }

  return (
    <label className="inline-flex items-center gap-2 text-sm text-muted">
      <span>{t("award.label")}</span>
      <select value={value ?? ""} disabled={busy} onChange={(e) => change(e.target.value)} className="field !w-auto !py-1 text-sm text-fg">
        <option value="">{t("award.none")}</option>
        {AWARD_TYPES.map((tp) => (
          <option key={tp} value={tp}>{t(`award.${tp}`)}</option>
        ))}
      </select>
      {error && <span role="alert" className="text-danger">{error}</span>}
    </label>
  );
}
