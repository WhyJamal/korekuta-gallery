import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fail, HttpError, requireUser } from "@/lib/http";

// Izohni muallifi yoki admin o'chiradi.
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const c = await db.comment.findUnique({ where: { id }, select: { userId: true } });
    if (!c) throw new HttpError(404, "err.photoNotFound");
    if (c.userId !== user.id && user.role !== "ADMIN") throw new HttpError(403, "err.forbidden");
    await db.comment.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
