import type { Prisma } from "@prisma/client";
import { db } from "./db";
import type { Sort } from "./gallery-query";

export const PAGE_SIZE = 40;

export type GalleryItem = {
  id: string;
  title: string;
  width: number;
  height: number;
  author: { name: string; username: string };
  likes: number;
  liked: boolean;
  award: string | null;
};

export const itemSelect = (viewerId?: string | null) =>
  ({
    id: true,
    title: true,
    width: true,
    height: true,
    awardedAt: true,
    awardType: true,
    user: { select: { name: true, username: true } },
    _count: { select: { likes: true } },
    // Kirgan foydalanuvchi shu suratni yoqtirganmi. Kirmagan bo'lsa bo'sh qator beradi.
    likes: { where: { userId: viewerId ?? "" }, select: { userId: true } },
  }) satisfies Prisma.PhotoSelect;

type Row = {
  id: string;
  title: string;
  width: number;
  height: number;
  awardedAt: Date | null;
  awardType: string | null;
  user: { name: string; username: string };
  _count: { likes: number };
  likes: { userId: string }[];
};

export function toItem(r: Row): GalleryItem {
  return {
    id: r.id,
    title: r.title,
    width: r.width,
    height: r.height,
    author: r.user,
    likes: r._count.likes,
    liked: r.likes.length > 0,
    award: r.awardedAt ? (r.awardType ?? "gold") : null,
  };
}

// `cursor` — nechta suratni o'tkazib yuborish (offset), satr ko'rinishida.
// Mashhurlik bo'yicha saralashda id-kursor ishonchli emas, shuning uchun hamma joyda offset ishlatiladi.
export async function getPublished(opts: {
  cursor?: string | null;
  category?: string | null;
  username?: string | null;
  awarded?: boolean;
  curator?: string | null;
  sort?: Sort;
  viewerId?: string | null;
  take?: number;
  excludeId?: string | null;
}) {
  const take = opts.take ?? PAGE_SIZE;
  const skip = Math.max(0, parseInt(opts.cursor ?? "0", 10) || 0);

  const where: Prisma.PhotoWhereInput = {
    status: "PUBLISHED",
    ...(opts.category ? { category: opts.category } : {}),
    ...(opts.username ? { user: { username: opts.username } } : {}),
    ...(opts.awarded ? { awardedAt: { not: null } } : {}),
    // Kurator galereyasi: shu kurator "ha" ovoz bergan suratlar.
    ...(opts.curator ? { votes: { some: { value: 1, curator: { username: opts.curator } } } } : {}),
    ...(opts.excludeId ? { id: { not: opts.excludeId } } : {}),
  };

  const orderBy: Prisma.PhotoOrderByWithRelationInput[] =
    opts.sort === "popular"
      ? [{ likes: { _count: "desc" } }, { publishedAt: "desc" }, { id: "desc" }]
      : opts.awarded
        ? [{ awardedAt: "desc" }, { id: "desc" }]
        : [{ publishedAt: "desc" }, { id: "desc" }];

  const rows = await db.photo.findMany({
    where,
    orderBy,
    skip,
    take: take + 1,
    select: itemSelect(opts.viewerId),
  });
  const hasMore = rows.length > take;
  const page = hasMore ? rows.slice(0, take) : rows;
  return { items: page.map(toItem), nextCursor: hasMore ? String(skip + take) : null };
}

// Bosh sahifa uchun: mukofotlanganlar birinchi. hero (keng), story (tik) va devor uchun suratlar.
export type LandingPhoto = { id: string; title: string; width: number; height: number; author: string };

export async function getLandingPhotos() {
  const rows = await db.photo.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: 24,
    select: { id: true, title: true, width: true, height: true, awardedAt: true, user: { select: { name: true } } },
  });
  const sorted = [...rows]
    .sort((a, b) => Number(b.awardedAt !== null) - Number(a.awardedAt !== null))
    .map((r): LandingPhoto => ({ id: r.id, title: r.title, width: r.width, height: r.height, author: r.user.name }));
  const hero = sorted.find((r) => r.width >= r.height * 1.3) ?? sorted[0] ?? null;
  const rest = sorted.filter((r) => r.id !== hero?.id);
  const story = rest.find((r) => r.height > r.width) ?? rest[0] ?? null;
  const wall = rest.filter((r) => r.id !== story?.id).slice(0, 9);
  return { hero, story, wall };
}
