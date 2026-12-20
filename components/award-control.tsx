"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AWARD_TYPES } from "@/lib/constants";
import { useT } from "@/lib/i18n/client";
import { useAwardState } from "./award-state";

// Kurator/admin uchun: mukofot turini tanlash yoki olib tashlash.
export function AwardControl({ id, value, onChanged }: { id: string; value: string | null; onChanged?: (type: string | null) => void }) {
  const t = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [target, setTarget] = useState<string | null>(null);
  const award = useAwardState();
  // Tanlov darhol ko'rinib tursin (server yangilanguncha eski qiymatga qaytib ketmasin).
  const shown = busy && target !== null ? target : award ? award.type ?? "" : value ?? "";

  async function change(next: string) {
    const type = next === "" ? null : next;
    setTarget(next);
    setBusy(true);
    setError("");
    award?.start();
    // Skelet juda tez yonib-o'chib qolmasligi uchun kamida ~600ms ko'rsatamiz.
    const [res] = await Promise.all([
      fetch(`/api/photos/${id}/award`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      }).catch(() => null),
      new Promise((r) => setTimeout(r, 600)),
    ]);
    setBusy(false);
    if (!res || !res.ok) {
      award?.fail();
      return setError(res ? (await res.json().catch(() => ({}))).error ?? t("err.generic") : t("err.generic"));
    }
    award?.finish(type);
    onChanged?.(type);
    router.refresh();
  }

  return (
    <label className="inline-flex items-center gap-2 text-sm text-muted">
      <span>{t("award.label")}</span>
      <select value={shown} disabled={busy} onChange={(e) => change(e.target.value)} className="field !w-auto !py-1 text-sm text-fg">
        <option value="">{t("award.none")}</option>
        {AWARD_TYPES.map((tp) => (
          <option key={tp} value={tp}>{t(`award.${tp}`)}</option>
        ))}
      </select>
      {error && <span role="alert" className="text-danger">{error}</span>}
    </label>
  );
}
