"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ROLES } from "@/lib/constants";
import { useT } from "@/lib/i18n/client";

export function RoleSelect({ userId, role, disabled }: { userId: string; role: string; disabled?: boolean }) {
  const t = useT();
  const router = useRouter();
  const [error, setError] = useState("");

  async function change(next: string) {
    setError("");
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: next }),
    });
    if (!res.ok) setError((await res.json().catch(() => ({}))).error ?? t("err.generic"));
    router.refresh();
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <select defaultValue={role} disabled={disabled} onChange={(e) => change(e.target.value)} className="field !w-auto !py-1 text-sm" aria-label={t("role.label")}>
        {ROLES.map((r) => (
          <option key={r} value={r}>{t(`role.${r}`)}</option>
        ))}
      </select>
      {error && <span className="text-xs text-danger">{error}</span>}
    </span>
  );
}

export function SettingsForm({ votesNeeded }: { votesNeeded: number }) {
  const t = useT();
  const router = useRouter();
  const [value, setValue] = useState(votesNeeded);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ votesNeeded: value }),
    });
    setBusy(false);
    setMsg(res.ok ? t("admin.saved") : ((await res.json().catch(() => ({}))).error ?? t("err.generic")));
    if (res.ok) router.refresh();
  }

  return (
    <form onSubmit={save} className="max-w-sm space-y-3">
      <div>
        <label htmlFor="votes" className="label">{t("admin.votesLabel")}</label>
        <input id="votes" type="number" min={1} max={20} value={value} onChange={(e) => setValue(Number(e.target.value))} className="field" />
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={busy} className="btn btn-primary">{t("admin.save")}</button>
        {msg && <span className="text-sm text-muted">{msg}</span>}
      </div>
    </form>
  );
}
