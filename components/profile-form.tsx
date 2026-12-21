"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Flag } from "./flag";
import { Avatar } from "./avatar";
import { useT } from "@/lib/i18n/client";

export type ProfileInitial = { name: string; avatar: string | null; bio: string; location: string; country: string; camera: string; website: string; instagram: string; telegram: string };

// Vercel so'rov hajmi ~4.5 MB bilan cheklangani uchun katta rasmni yuborishdan oldin brauzerda kichraytiramiz.
async function shrink(file: File): Promise<File> {
  if (file.size <= 3_500_000) return file;
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
  if (!blob) throw new Error("shrink");
  return new File([blob], "avatar.jpg", { type: "image/jpeg" });
}

async function errOf(res: Response, fallback: string) {
  return (await res.json().catch(() => ({}))).error ?? fallback;
}

export function ProfileForm({ initial, countries }: { initial: ProfileInitial; countries: (readonly [string, string])[] }) {
  const t = useT();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState(initial.avatar);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarErr, setAvatarErr] = useState("");
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pw, setPw] = useState({ current: "", next: "" });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const set = (k: keyof ProfileInitial) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setAvatarBusy(true);
    setAvatarErr("");
    try {
      const body = new FormData();
      body.set("file", await shrink(file));
      const res = await fetch("/api/me/avatar", { method: "POST", body });
      if (!res.ok) throw new Error(await errOf(res, t("err.generic")));
      setAvatar((await res.json()).avatar);
      router.refresh();
    } catch (err) {
      setAvatarErr(err instanceof Error && err.message !== "shrink" ? err.message : t("err.badImage"));
    } finally {
      setAvatarBusy(false);
    }
  }

  async function removeAvatar() {
    setAvatarBusy(true);
    setAvatarErr("");
    const res = await fetch("/api/me/avatar", { method: "DELETE" });
    setAvatarBusy(false);
    if (!res.ok) return setAvatarErr(await errOf(res, t("err.generic")));
    setAvatar(null);
    router.refresh();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const { name, bio, location, country, camera, website, instagram, telegram } = form;
    const res = await fetch("/api/me", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, bio, location, country, camera, website, instagram, telegram }) });
    setSaving(false);
    if (!res.ok) return setMsg({ ok: false, text: await errOf(res, t("err.generic")) });
    setMsg({ ok: true, text: t("settings.saved") });
    router.refresh();
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwBusy(true);
    setPwMsg(null);
    const res = await fetch("/api/me/password", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(pw) });
    setPwBusy(false);
    if (!res.ok) return setPwMsg({ ok: false, text: await errOf(res, t("err.generic")) });
    setPw({ current: "", next: "" });
    setPwMsg({ ok: true, text: t("settings.passwordChanged") });
  }

  const status = (m: { ok: boolean; text: string } | null) =>
    m && <p role={m.ok ? "status" : "alert"} className={`text-sm ${m.ok ? "text-ok" : "text-danger"}`}>{m.text}</p>;

  return (
    <div className="space-y-14">
      <section aria-labelledby="av-h">
        <h2 id="av-h" className="label mb-4">{t("settings.avatar")}</h2>
        <div className="flex items-center gap-6">
          <div className="relative" aria-busy={avatarBusy}>
            <Avatar name={form.name} avatar={avatar} size={104} className={avatarBusy ? "opacity-40" : ""} />
            {avatarBusy && <span className="absolute inset-0 m-auto size-6 animate-spin rounded-full border-2 border-line border-t-fg" role="status" aria-label={t("grid.loading")} />}
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={avatarBusy} onClick={() => fileRef.current?.click()} className="btn btn-ghost">{t("settings.avatarChange")}</button>
              {avatar && <button type="button" disabled={avatarBusy} onClick={removeAvatar} className="text-sm text-muted hover:text-fg disabled:opacity-50">{t("settings.avatarRemove")}</button>}
            </div>
            <p className="text-xs text-muted">{t("settings.avatarHint")}</p>
            {avatarErr && <p role="alert" className="text-sm text-danger">{avatarErr}</p>}
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pick} />
        </div>
      </section>

      <form onSubmit={save} className="space-y-5">
        <div>
          <label htmlFor="p-name" className="label">{t("settings.name")}</label>
          <input id="p-name" value={form.name} onChange={set("name")} required minLength={2} maxLength={60} className="field" />
        </div>
        <div>
          <label htmlFor="p-bio" className="label">{t("settings.bio")}</label>
          <textarea id="p-bio" value={form.bio} onChange={set("bio")} rows={4} maxLength={280} className="field" />
          <p className="mt-1 text-right text-xs text-muted">{form.bio.length}/280</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="p-country" className="label">{t("settings.country")}</label>
            <div className="flex items-center gap-3">
              <Flag code={form.country} className="text-2xl" />
              <select id="p-country" value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} className="field">
                <option value="">{t("settings.countryNone")}</option>
                {countries.map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="p-loc" className="label">{t("settings.location")}</label>
            <input id="p-loc" value={form.location} onChange={set("location")} maxLength={60} className="field" />
          </div>
          <div>
            <label htmlFor="p-cam" className="label">{t("settings.camera")}</label>
            <input id="p-cam" value={form.camera} onChange={set("camera")} maxLength={80} className="field" />
          </div>
          <div>
            <label htmlFor="p-web" className="label">{t("settings.website")}</label>
            <input id="p-web" value={form.website} onChange={set("website")} maxLength={200} inputMode="url" placeholder="example.com" className="field" />
          </div>
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label htmlFor="p-ig" className="label">{t("settings.instagram")}</label>
              <input id="p-ig" value={form.instagram} onChange={set("instagram")} maxLength={41} placeholder="@" autoCapitalize="none" className="field" />
            </div>
            <div>
              <label htmlFor="p-tg" className="label">{t("settings.telegram")}</label>
              <input id="p-tg" value={form.telegram} onChange={set("telegram")} maxLength={41} placeholder="@" autoCapitalize="none" className="field" />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button type="submit" disabled={saving} className="btn btn-primary">{saving ? t("settings.saving") : t("settings.save")}</button>
          {status(msg)}
        </div>
      </form>

      <form onSubmit={changePassword} className="space-y-4 border-t border-line pt-10" autoComplete="off">
        <h2 className="font-serif text-2xl">{t("settings.passwordTitle")}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="pw-cur" className="label">{t("settings.currentPassword")}</label>
            <input id="pw-cur" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required autoComplete="current-password" className="field" />
          </div>
          <div>
            <label htmlFor="pw-new" className="label">{t("settings.newPassword")}</label>
            <input id="pw-new" type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required minLength={8} maxLength={100} autoComplete="new-password" className="field" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button type="submit" disabled={pwBusy} className="btn btn-ghost">{pwBusy ? t("settings.saving") : t("settings.changePassword")}</button>
          {status(pwMsg)}
        </div>
      </form>
    </div>
  );
}
