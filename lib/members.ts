import { db } from "./db";

export type MemberTab = "top" | "awarded" | "regional" | "new" | "score";
export type Period = "all" | "month" | "week";

export type Member = {
  id: string;
  name: string;
  username: string;
  avatar: string | null;
  location: string;
  createdAt: Date;
  photos: number;
  likes: number;
  awards: number;
  score: number;
};

export function parseMembersState(sp: { tab?: string; period?: string }) {
  const tab: MemberTab = (["awarded", "regional", "new", "score"] as const).find((x) => x === sp.tab) ?? "top";
  const period: Period = sp.period === "month" || sp.period === "week" ? sp.period : "all";
  return { tab, period };
}

export function membersHref(state: { tab: MemberTab; period: Period }, patch: Partial<{ tab: MemberTab; period: Period }> = {}) {
  const s = { ...state, ...patch };
  const q = new URLSearchParams();
  if (s.tab !== "top") q.set("tab", s.tab);
  if (s.period !== "all") q.set("period", s.period);
  const str = q.toString();
  return str ? `/members?${str}` : "/members";
}

// Ball = yoqtirishlar + 5 × mukofotlar + nashr qilingan suratlar. Faollik davri tanlansa, faqat shu davrda nashr etilgan suratlar hisoblanadi.
export const scoreOf = (m: { photos: number; likes: number; awards: number }) => m.likes + m.awards * 5 + m.photos;

export async function getMembers(period: Period): Promise<Member[]> {
  const days = period === "week" ? 7 : period === "month" ? 30 : 0;
  const since = days ? new Date(Date.now() - days * 86_400_000) : null;
  const photos = await db.photo.findMany({
    where: { status: "PUBLISHED", ...(since ? { publishedAt: { gte: since } } : {}) },
    select: { userId: true, awardedAt: true, _count: { select: { likes: true } } },
  });
  const agg = new Map<string, { photos: number; likes: number; awards: number }>();
  for (const p of photos) {
    const a = agg.get(p.userId) ?? { photos: 0, likes: 0, awards: 0 };
    a.photos += 1;
    a.likes += p._count.likes;
    if (p.awardedAt) a.awards += 1;
    agg.set(p.userId, a);
  }
  if (!agg.size) return [];
  const users = await db.user.findMany({
    where: { id: { in: [...agg.keys()] } },
    select: { id: true, name: true, username: true, avatar: true, location: true, createdAt: true },
  });
  return users.map((u) => {
    const a = agg.get(u.id)!;
    return { ...u, ...a, score: scoreOf(a) };
  });
}

export const byScore = (a: Member, b: Member) => b.score - a.score || b.awards - a.awards || a.name.localeCompare(b.name);
export const byAwards = (a: Member, b: Member) => b.awards - a.awards || b.score - a.score || a.name.localeCompare(b.name);
