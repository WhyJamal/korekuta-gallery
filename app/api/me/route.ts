import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fail, requireUser } from "@/lib/http";
import { profileSchema } from "@/lib/profile";

export async function PUT(req: Request) {
  try {
    const user = await requireUser();
    const data = profileSchema.parse(await req.json());
    await db.user.update({ where: { id: user.id }, data });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
