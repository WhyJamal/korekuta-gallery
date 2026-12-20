import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { put, del } from "@vercel/blob";

// BLOB_STORE_ID yoki BLOB_READ_WRITE_TOKEN bor bo'lsa (Vercel) suratlar Vercel Blob'ga yoziladi, bo'lmasa lokal papkaga (UPLOAD_DIR).
const useBlob = !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

export const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(process.cwd(), "uploads");

export const fullUrl = (id: string) => `/media/${id}.jpg`;
export const thumbUrl = (id: string) => `/media/${id}-t.webp`;

const ONE_YEAR = 60 * 60 * 24 * 365;

async function write(name: string, data: Buffer, contentType: string) {
  if (useBlob) {
    // Surat ID si noyob va o'zgarmaydi, shuning uchun nom tasodifiy qo'shimchasiz va uzoq keshlanadi.
    await put(`photos/${name}`, data, {
      access: "public",
      addRandomSuffix: false,
      contentType,
      cacheControlMaxAge: ONE_YEAR,
    });
  } else {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, name), data);
  }
}

// Asl rasmdan ikki nusxa yaratadi: to'liq (2560 px, JPEG) va galereya uchun kichik (960 px, WebP).
// EXIF ma'lumotlari (GPS ham) o'chiriladi, yo'nalish esa to'g'rilanadi.
export async function saveImage(id: string, input: Buffer) {
  const base = sharp(input, { failOn: "error" }).rotate();
  const full = await base
    .clone()
    .resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  const thumb = await base
    .clone()
    .resize({ width: 960, height: 960, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  await Promise.all([write(`${id}.jpg`, full.data, "image/jpeg"), write(`${id}-t.webp`, thumb, "image/webp")]);
  return { width: full.info.width, height: full.info.height };
}

export async function removeImage(id: string) {
  const names = [`${id}.jpg`, `${id}-t.webp`];
  if (useBlob) {
    await del(names.map((n) => `photos/${n}`));
    return;
  }
  await Promise.all(names.map((f) => fs.rm(path.join(UPLOAD_DIR, f), { force: true })));
}

// Avatar: kvadrat 512 px WebP. Fayl nomi har safar yangi (kesh muammosi bo'lmasligi uchun), eskisi keyin o'chiriladi.
export async function saveAvatar(stem: string, input: Buffer) {
  const data = await sharp(input, { failOn: "error" })
    .rotate()
    .resize(512, 512, { fit: "cover", position: "attention" })
    .webp({ quality: 84 })
    .toBuffer();
  await write(`${stem}.webp`, data, "image/webp");
}

export async function removeAvatar(stem: string) {
  if (useBlob) return void (await del(`photos/${stem}.webp`));
  await fs.rm(path.join(UPLOAD_DIR, `${stem}.webp`), { force: true });
}
