import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { fail, HttpError, requireUser } from "@/lib/http";

const schema = z.object({ role: z.enum(["MEMBER", "CURATOR", "ADMIN"]) });

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireUser("ADMIN");
    const { id } = await params;
    const { role } = schema.parse(await req.json());
    if (id === admin.id && role !== "ADMIN") throw new HttpError(400, "err.ownAdmin");
    await db.user.update({ where: { id }, data: { role } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
