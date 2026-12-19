// Demo ma'lumotlar: admin, bir nechta kurator va generatsiya qilingan namunaviy "suratlar".
// Ishga tushirish: npm run db:seed (qayta ishga tushirsa ham xavfsiz).
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { removeImage, saveImage } from "../lib/storage";

const db = new PrismaClient();

// Oddiy seeded tasodifiy son generatori, har safar bir xil rasmlar chiqadi.
function rng(seed: number) {
  return () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

const PALETTES = [
  ["#f6d5b8", "#e8907a", "#3b3a5a", "#1f2140", "#14152b"],
  ["#dfeaf2", "#9cc0d8", "#4f7ea3", "#2b4b6b", "#162a3f"],
  ["#f3e8c8", "#d8b46a", "#8a6a3c", "#4a3a26", "#241c14"],
  ["#e3efe3", "#9cc7a4", "#4e8a62", "#2a5139", "#142a1e"],
  ["#efe2ef", "#c79bc7", "#8a5a96", "#4b2f63", "#241636"],
  ["#fbe3d6", "#f0a07a", "#c4553a", "#6b2a28", "#2f1416"],
];

function scene(w: number, h: number, seed: number, abstract: boolean) {
  const r = rng(seed);
  const p = PALETTES[seed % PALETTES.length];
  let body = "";
  if (abstract) {
    for (let i = 0; i < 7; i++) {
      const cx = r() * w, cy = r() * h, rad = (0.15 + r() * 0.4) * Math.min(w, h);
      body += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${rad.toFixed(0)}" fill="${p[1 + (i % 3)]}" fill-opacity="${(0.25 + r() * 0.4).toFixed(2)}"/>`;
    }
  } else {
    body += `<circle cx="${(w * (0.25 + r() * 0.5)).toFixed(0)}" cy="${(h * (0.25 + r() * 0.15)).toFixed(0)}" r="${(Math.min(w, h) * 0.09).toFixed(0)}" fill="${p[0]}" fill-opacity="0.9"/>`;
    for (let layer = 0; layer < 4; layer++) {
      const base = h * (0.5 + layer * 0.14);
      let d = `M0 ${h} L0 ${base.toFixed(0)}`;
      const steps = 9;
      for (let s = 1; s <= steps; s++) {
        const x = (w / steps) * s;
        const y = base - r() * h * (0.28 - layer * 0.05);
        d += ` L${x.toFixed(0)} ${y.toFixed(0)}`;
      }
      d += ` L${w} ${h} Z`;
      body += `<path d="${d}" fill="${p[1 + layer]}"/>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[abstract ? 3 : 1]}"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#g)"/>${body}</svg>`;
}

// Demo suratlar: picsum.photos dan haqiqiy stok fotosuratlar (Unsplash litsenziyasi). Internet bo'lmasa, avtomatik chizilgan rasmga o'tadi.
// `pid`: picsum.photos dagi surat raqami. Faqat namuna uchun, haqiqiy suratlaringizni yuklaganingizda admin panelidan o'chiring.
const DEMOS: { title: string; category: string; w: number; h: number; pid: number; abstract?: boolean }[] = [
  { title: "Before the dawn", category: "landscape", w: 1800, h: 1200, pid: 10 },
  { title: "Stillness", category: "landscape", w: 1200, h: 1500, pid: 15 },
  { title: "Layers", category: "abstract", w: 1600, h: 1600, pid: 16, abstract: true },
  { title: "Crossing", category: "street", w: 2000, h: 1100, pid: 49 },
  { title: "Lone peak", category: "landscape", w: 1500, h: 1000, pid: 29 },
  { title: "Current", category: "abstract", w: 1100, h: 1600, pid: 14, abstract: true },
  { title: "Evening road", category: "night", w: 1900, h: 1000, pid: 17 },
  { title: "Empty street", category: "street", w: 1300, h: 1300, pid: 54 },
  { title: "Northern wind", category: "landscape", w: 2100, h: 1000, pid: 28 },
  { title: "Circle and light", category: "abstract", w: 1500, h: 1200, pid: 37, abstract: true },
  { title: "In the fog", category: "landscape", w: 1000, h: 1400, pid: 11 },
  { title: "Far shore", category: "landscape", w: 1700, h: 1100, pid: 43 },
  { title: "City rhythm", category: "architecture", w: 1400, h: 1000, pid: 47 },
  { title: "Last light", category: "night", w: 1800, h: 1200, pid: 57 },
];

async function fetchStock(pid: number, w: number, h: number): Promise<Buffer | null> {
  try {
    const res = await fetch(`https://picsum.photos/id/${pid}/${w}/${h}.jpg`, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@korekuta.local").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "admin12345";

  const hash = (p: string) => bcrypt.hash(p, 10);
  const admin = await db.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN" },
    create: { email: adminEmail, username: "admin", name: "Admin", passwordHash: await hash(adminPassword), role: "ADMIN" },
  });
  for (const k of ["kurator1", "kurator2", "kurator3"]) {
    await db.user.upsert({
      where: { email: `${k}@korekuta.local` },
      update: {},
      create: { email: `${k}@korekuta.local`, username: k, name: `Kurator ${k.slice(-1)}`, passwordHash: await hash("kurator12345"), role: "CURATOR" },
    });
  }
  const demo = await db.user.upsert({
    where: { email: "demo@korekuta.local" },
    update: {},
    create: { email: "demo@korekuta.local", username: "demo", name: "Demo Photographer", passwordHash: await hash(randomBytes(12).toString("hex")), role: "MEMBER" },
  });

  // RESEED_DEMO=1 npm run db:seed: eski demo suratlarni o'chirib, qaytadan yaratadi (masalan, haqiqiy fotosuratlarga almashtirish uchun).
  if (process.env.RESEED_DEMO === "1") {
    const old = await db.photo.findMany({ where: { userId: demo.id }, select: { id: true } });
    for (const p of old) await removeImage(p.id);
    await db.photo.deleteMany({ where: { userId: demo.id } });
  }
  // SKIP_DEMO=1: faqat foydalanuvchilar yaratiladi, demo suratlar yaratilmaydi (Vercel/Blob uchun qulay).
  if (process.env.SKIP_DEMO !== "1" && (await db.photo.count({ where: { userId: demo.id } })) === 0) {
    let i = 0;
    let stock = 0;
    for (const d of DEMOS) {
      const id = randomBytes(12).toString("hex");
      let jpg = await fetchStock(d.pid, d.w, d.h);
      if (jpg) stock++;
      else jpg = await sharp(Buffer.from(scene(d.w, d.h, 3 + i * 7, !!d.abstract))).jpeg({ quality: 92 }).toBuffer();
      const size = await saveImage(id, jpg);
      await db.photo.create({
        data: {
          id,
          userId: demo.id,
          title: d.title,
          category: d.category,
          description: "Demo photo. Delete it from the admin panel once you have real ones.",
          width: size.width,
          height: size.height,
          status: "PUBLISHED",
          publishedAt: new Date(Date.now() - i * 3_600_000),
        },
      });
      i++;
    }
    console.log(`Demo suratlar: ${DEMOS.length} ta (${stock} tasi haqiqiy foto, qolgani chizilgan).`);
  }
  // Namunaviy mukofotlangan suratlar (galereyadagi "Mukofotlangan" bo'limi bo'sh qolmasligi uchun).
  if ((await db.photo.count({ where: { awardedAt: { not: null } } })) === 0) {
    const top = await db.photo.findMany({ where: { status: "PUBLISHED" }, orderBy: { publishedAt: "desc" }, take: 4, select: { id: true } });
    const kinds = ["gold", "gold", "silver", "bronze"];
    for (const [n, p] of top.entries()) await db.photo.update({ where: { id: p.id }, data: { awardedAt: new Date(), awardType: kinds[n] ?? "gold" } });
  }
  console.log(`Tayyor. Admin: ${adminEmail} / ${adminPassword}  (parolni almashtiring!)`);
  console.log("Kuratorlar: kurator1..3@korekuta.local / kurator12345");
  void admin;
}

main().finally(() => db.$disconnect());