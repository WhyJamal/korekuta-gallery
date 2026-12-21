import { z } from "zod";
import { COUNTRY_CODES } from "./countries";

export const avatarSrc = (avatar: string | null | undefined) => (avatar ? `/media/${avatar}.webp` : null);

const handle = z
  .string()
  .trim()
  .transform((v) => v.replace(/^@/, ""))
  .refine((v) => /^[A-Za-z0-9._]{0,40}$/.test(v), "err.invalid");

// Bo'sh qoldirish mumkin. Sxema yozilmasa https:// qo'shiladi, faqat http/https qabul qilinadi.
const website = z
  .string()
  .trim()
  .max(200)
  .transform((v, ctx) => {
    if (!v) return "";
    try {
      const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
      if (!["http:", "https:"].includes(url.protocol) || !url.hostname.includes(".")) throw new Error();
      return url.toString().replace(/\/$/, "");
    } catch {
      ctx.addIssue({ code: "custom", message: "err.urlInvalid" });
      return z.NEVER;
    }
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2, "err.nameShort").max(60),
  bio: z.string().trim().max(280),
  location: z.string().trim().max(60),
  country: z.string().refine((v) => v === "" || COUNTRY_CODES.includes(v), "err.invalid"),
  camera: z.string().trim().max(80),
  website,
  instagram: handle,
  telegram: handle,
});

export const passwordSchema = z.object({
  current: z.string().min(1).max(100),
  next: z.string().min(8, "err.passwordShort").max(100),
});
