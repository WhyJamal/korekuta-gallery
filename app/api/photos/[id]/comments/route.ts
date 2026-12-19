import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { fail, HttpError, requireUser } from "@/lib/http";

const schema = z.object({
  body: z.string().trim().min(1, "err.commentEmpty").max(1000, "err.commentLong"),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const { body } = schema.parse(await req.json());
    const photo = await db.photo.findUnique({ where: { id }, select: { status: true } });
    if (!photo || photo.status !== "PUBLISHED") throw new HttpError(404, "err.photoNotFound");
    const comment = await db.comment.create({ data: { photoId: id, userId: user.id, body } });
    return NextResponse.json({ id: comment.id }, { status: 201 });
  } catch (e) {
    return fail(e);
  }
}
