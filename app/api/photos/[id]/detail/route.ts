import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fail, HttpError } from "@/lib/http";
import { getPublished } from "@/lib/gallery";
import { getUser, isCurator } from "@/lib/session";
import type { PhotoDetail } from "@/lib/photo-detail";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getUser();
    const photo = await db.photo.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, username: true } },
        _count: { select: { likes: true } },
        likes: { where: { userId: user?.id ?? "" }, select: { userId: true } },
        comments: {
          orderBy: { createdAt: "asc" },
          take: 200,
          include: { user: { select: { name: true, username: true, role: true } } },
        },
      },
    });
    if (!photo || photo.status !== "PUBLISHED") throw new HttpError(404, "err.photoNotFound");
    const more = await getPublished({ username: photo.user.username, excludeId: id, take: 8, viewerId: user?.id });
    const body: PhotoDetail = {
      id: photo.id,
      title: photo.title,
      description: photo.description ?? "",
      category: photo.category,
      date: (photo.publishedAt ?? photo.createdAt).toISOString().slice(0, 10),
      author: photo.user,
      likes: photo._count.likes,
      liked: photo.likes.length > 0,
      award: photo.awardedAt ? (photo.awardType ?? "gold") : null,
      loggedIn: !!user,
      canDelete: !!user && (user.id === photo.userId || user.role === "ADMIN"),
      canAward: !!user && isCurator(user.role),
      comments: photo.comments.map((c) => ({
        id: c.id,
        body: c.body,
        date: c.createdAt.toISOString().slice(0, 10),
        author: c.user,
        canDelete: !!user && (user.id === c.userId || user.role === "ADMIN"),
      })),
      more: more.items,
    };
    return NextResponse.json(body);
  } catch (e) {
    return fail(e);
  }
}
