import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fail, HttpError, requireUser } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

async function publishedOrThrow(id: string) {
  const photo = await db.photo.findUnique({ where: { id }, select: { status: true } });
  if (!photo || photo.status !== "PUBLISHED") throw new HttpError(404, "err.photoNotFound");
}

export async function POST(_req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    const { id } = await params;
    await publishedOrThrow(id);
    await db.like.upsert({
      where: { photoId_userId: { photoId: id, userId: user.id } },
      update: {},
      create: { photoId: id, userId: user.id },
    });
    return NextResponse.json({ liked: true, likes: await db.like.count({ where: { photoId: id } }) });
  } catch (e) {
    return fail(e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    const { id } = await params;
    await db.like.deleteMany({ where: { photoId: id, userId: user.id } });
    return NextResponse.json({ liked: false, likes: await db.like.count({ where: { photoId: id } }) });
  } catch (e) {
    return fail(e);
  }
}
