import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fail, HttpError, requireUser } from "@/lib/http";
import { removeImage } from "@/lib/storage";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const photo = await db.photo.findUnique({ where: { id }, select: { userId: true } });
    if (!photo) throw new HttpError(404, "err.photoNotFound");
    if (photo.userId !== user.id && user.role !== "ADMIN") throw new HttpError(403, "err.forbidden");
    await db.photo.delete({ where: { id } });
    await removeImage(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
