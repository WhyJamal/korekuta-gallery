import { db } from "./db";

export const ACTIVITIES = ["all", "likes", "comments", "photos", "awards", "votes"] as const;
export type Activity = (typeof ACTIVITIES)[number];
export type MemberTab = "top" | "awarded" | "regional" | "new";

export type Member = {
  id: string;
  name: string;
  username: string;
  avatar: string | null;
  country: string;
  createdAt: Date;
  photos: number;
  received: number;
  awards: number;
  likes: number;
  comments: number;
  votes: number;
  all: number;
};

export function parseMembersState(sp: { tab?: string; by?: string; country?: string }) {
  let by: Activity = ACTIVITIES.find((x) => x === sp.by) ?? "all";
  if (sp.tab === "awarded") by = "awards";
  const tab: MemberTab = sp.tab === "regional" || sp.tab === "new" ? sp.tab : by === "awards" ? "awarded" : "top";
  return { tab, by, country: (sp.country ?? "").toUpperCase() };
}

// Ball = olingan yoqtirishlar + 5 × mukofotlar + nashr qilingan suratlar.
export async function getMembers(): Promise<Member[]> {
  const [users, photos, likes, comments, votes] = await Promise.all([
    db.user.findMany({ select: { id: true, name: true, username: true, avatar: true, country: true, createdAt: true } }),
    db.photo.findMany({ where: { status: "PUBLISHED" }, select: { userId: true, awardedAt: true, _count: { select: { likes: true } } } }),
    db.like.groupBy({ by: ["userId"], _count: { _all: true } }),
    db.comment.groupBy({ by: ["userId"], _count: { _all: true } }),
    db.vote.groupBy({ by: ["curatorId"], _count: { _all: true } }),
  ]);
  const map = new Map<string, Member>(users.map((u) => [u.id, { ...u, photos: 0, received: 0, awards: 0, likes: 0, comments: 0, votes: 0, all: 0 }]));
  for (const p of photos) {
    const m = map.get(p.userId);
    if (!m) continue;
    m.photos += 1;
    m.received += p._count.likes;
    if (p.awardedAt) m.awards += 1;
  }
  for (const r of likes) { const m = map.get(r.userId); if (m) m.likes = r._count._all; }
  for (const r of comments) { const m = map.get(r.userId); if (m) m.comments = r._count._all; }
  for (const r of votes) { const m = map.get(r.curatorId); if (m) m.votes = r._count._all; }
  return [...map.values()].map((m) => ({ ...m, all: m.received + m.awards * 5 + m.photos }));
}

export const rankBy = (list: Member[], by: Activity) => list.filter((m) => m[by] > 0).sort((a, b) => b[by] - a[by] || b.all - a.all || a.name.localeCompare(b.name));
