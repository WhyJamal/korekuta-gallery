"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useT } from "@/lib/i18n/client";

function Shell({ title, children, footer }: { title: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-sm px-4 py-16">
      <h1 className="mb-8 font-serif text-4xl leading-tight">{title}</h1>
      {children}
      <p className="mt-6 text-sm text-muted">{footer}</p>
    </div>
  );
}

export function LoginForm() {
  const t = useT();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const res = await signIn("credentials", { email: f.get("email"), password: f.get("password"), redirect: false });
    setBusy(false);
    if (res?.error) return setError(t("login.error"));
    router.push("/gallery");
    router.refresh();
  }

  return (
    <Shell title={t("login.title")} footer={<>{t("login.noAccount")} <Link href="/register" className="text-fg underline">{t("nav.join")}</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">{t("login.email")}</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="field" />
        </div>
        <div>
          <label htmlFor="password" className="label">{t("login.password")}</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
        </div>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? t("login.busy") : t("login.submit")}</button>
      </form>
    </Shell>
  );
}

export function RegisterForm() {
  const t = useT();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const body = Object.fromEntries(f) as Record<string, string>;
    const res = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) {
      setBusy(false);
      return setError((await res.json().catch(() => ({}))).error ?? t("err.generic"));
    }
    const login = await signIn("credentials", { email: body.email, password: body.password, redirect: false });
    setBusy(false);
    if (login?.error) return router.push("/login");
    router.push("/upload");
    router.refresh();
  }

  return (
    <Shell title={t("register.title")} footer={<>{t("register.hasAccount")} <Link href="/login" className="text-fg underline">{t("login.submit")}</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="name" className="label">{t("register.name")}</label>
          <input id="name" name="name" required minLength={2} maxLength={60} autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor="username" className="label">{t("register.username")}</label>
          <input id="username" name="username" required pattern="[a-zA-Z0-9]{3,20}" title={t("register.usernameHint")} autoComplete="username" className="field" />
        </div>
        <div>
          <label htmlFor="email" className="label">{t("register.email")}</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="field" />
        </div>
        <div>
          <label htmlFor="password" className="label">{t("register.password")}</label>
          <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="field" />
        </div>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? t("register.busy") : t("register.submit")}</button>
      </form>
    </Shell>
  );
}
