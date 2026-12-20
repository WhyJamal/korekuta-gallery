import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { fail, HttpError, requireUser } from "@/lib/http";
import { passwordSchema } from "@/lib/profile";

export async function PUT(req: Request) {
  try {
    const user = await requireUser();
    const { current, next } = passwordSchema.parse(await req.json());
    const row = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
    if (!row || !(await bcrypt.compare(current, row.passwordHash))) throw new HttpError(400, "err.wrongPassword");
    await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
