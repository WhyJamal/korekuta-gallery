import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { fail, HttpError, requireUser } from "@/lib/http";

const schema = z.object({
  to: z.array(z.string().max(60)).min(1).max(5),
  subject: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(3000),
});

export async function POST(req: Request) {
  try {
    const me = await requireUser();
    const { to, subject, body } = schema.parse(await req.json());
    const users = await db.user.findMany({ where: { username: { in: to }, id: { not: me.id } }, select: { id: true } });
    if (!users.length) throw new HttpError(400, "err.invalid");
    // Spamdan himoya: soatiga 20 tadan ko'p emas.
    const recent = await db.message.count({ where: { senderId: me.id, createdAt: { gte: new Date(Date.now() - 3_600_000) } } });
    if (recent + users.length > 20) throw new HttpError(429, "msg.limit");
    await db.message.createMany({ data: users.map((u) => ({ senderId: me.id, recipientId: u.id, subject, body })) });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
