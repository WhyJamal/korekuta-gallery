 // Bosh sahifa uchun standart suratlar (public/landing). Bazada nashr qilingan suratlar yo'q bo'lsa yoki yetmasa ishlatiladi.
// Qayta yaratish: node scripts/make-landing-art.mjs. O'z suratlaringiz bilan almashtirish uchun public/landing dagi fayllarni almashtiring.
export type DemoPhoto = { src: string; title: string; width: number; height: number; author: string };

export const DEFAULT_HERO = "/landing/hero.webp";
export const DEFAULT_STORY: DemoPhoto = { src: "/landing/story.webp", title: "Quiet ridge", width: 900, height: 1200, author: "Korekutā" };
export const DEFAULT_WALL: DemoPhoto[] = [
  { src: "/landing/w1.webp", title: "Low tide", width: 1200, height: 800, author: "Korekutā" },
  { src: "/landing/w2.webp", title: "After dark", width: 800, height: 1100, author: "Korekutā" },
  { src: "/landing/w3.webp", title: "Pines", width: 1000, height: 1000, author: "Korekutā" },
  { src: "/landing/w4.webp", title: "Rose hour", width: 1400, height: 800, author: "Korekutā" },
  { src: "/landing/w5.webp", title: "Fog line", width: 900, height: 1200, author: "Korekutā" },
  { src: "/landing/w6.webp", title: "Moonwater", width: 1300, height: 760, author: "Korekutā" },
];
