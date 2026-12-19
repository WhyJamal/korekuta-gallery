"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CATEGORY_IDS_LIST, MAX_UPLOAD_MB } from "@/lib/constants";
import { useT } from "@/lib/i18n/client";

// Vercel funksiyalari so'rov hajmini ~4.5 MB bilan cheklaydi. Kattaroq suratlar yuborishdan oldin brauzerda
// kichraytiriladi (server baribir 2560 px ga keltiradi, shuning uchun sifat deyarli yo'qolmaydi).
const SEND_LIMIT = 4_000_000;

async function shrink(file: File): Promise<File> {
  if (file.size <= SEND_LIMIT) return file;
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 2560 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  for (const q of [0.86, 0.78, 0.7, 0.6, 0.5]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", q));
    if (blob && blob.size <= SEND_LIMIT) return new File([blob], "photo.jpg", { type: "image/jpeg" });
  }
  throw new Error("shrink");
}

export function UploadForm() {
  const t = useT();
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPreview(file ? URL.createObjectURL(file) : null);
    setError("");
    if (file && file.size > MAX_UPLOAD_MB * 1024 * 1024) setError(t("err.fileTooBig", { mb: MAX_UPLOAD_MB }));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const body = new FormData(e.currentTarget);
    try {
      const f = body.get("file");
      if (f instanceof File) body.set("file", await shrink(f));
    } catch {
      setBusy(false);
      return setError(t("err.badImage"));
    }
    const res = await fetch("/api/photos", { method: "POST", body });
    if (!res.ok) {
      setBusy(false);
      return setError((await res.json().catch(() => ({}))).error ?? t("err.generic"));
    }
    router.push("/my");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <label htmlFor="file" className="relative grid min-h-[320px] cursor-pointer place-items-center overflow-hidden border border-dashed border-line bg-soft hover:border-muted lg:min-h-[480px]">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt={t("upload.previewAlt")} className="max-h-[70vh] max-w-full object-contain" />
        ) : (
          <span className="px-6 text-center text-sm text-muted">
            {t("upload.pick")}
            <br />
            {t("upload.formats", { mb: MAX_UPLOAD_MB })}
          </span>
        )}
        <input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp" required onChange={onFile} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>

      <div className="space-y-4">
        <div>
          <label htmlFor="title" className="label">{t("upload.titleLabel")}</label>
          <input id="title" name="title" required maxLength={80} className="field" />
        </div>
        <div>
          <label htmlFor="category" className="label">{t("upload.categoryLabel")}</label>
          <select id="category" name="category" required defaultValue="" className="field">
            <option value="" disabled>{t("upload.choose")}</option>
            {CATEGORY_IDS_LIST.map((id) => (
              <option key={id} value={id}>{t(`cat.${id}`)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="description" className="label">{t("upload.descLabel")}</label>
          <textarea id="description" name="description" rows={4} maxLength={600} className="field" />
        </div>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? t("upload.busy") : t("upload.submit")}</button>
        <p className="text-sm text-muted">{t("upload.note")}</p>
      </div>
    </form>
  );
}
