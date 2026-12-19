import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { AWARD_TYPES } from "@/lib/constants";
import { fail, HttpError, requireUser } from "@/lib/http";

// type: mukofot turi yoki null (mukofotni olib tashlash).
const schema = z.object({ type: z.enum(AWARD_TYPES).nullable() });

// Kurator yoki admin nashr qilingan suratga mukofot beradi, turini o'zgartiradi yoki olib tashlaydi.
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireUser("CURATOR", "ADMIN");
    const { id } = await params;
    const { type } = schema.parse(await req.json());
    const photo = await db.photo.findUnique({ where: { id }, select: { status: true, awardedAt: true } });
    if (!photo) throw new HttpError(404, "err.photoNotFound");
    if (photo.status !== "PUBLISHED") throw new HttpError(409, "err.notPublished");
    await db.photo.update({
      where: { id },
      data: { awardType: type, awardedAt: type ? (photo.awardedAt ?? new Date()) : null },
    });
    return NextResponse.json({ type });
  } catch (e) {
    return fail(e);
  }
}
