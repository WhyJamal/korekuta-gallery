import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { fail, HttpError, requireUser } from "@/lib/http";
import { removeAvatar, saveAvatar } from "@/lib/storage";

export const runtime = "nodejs";
const MAX_MB = 8;

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const file = (await req.formData()).get("file");
    if (!(file instanceof File)) throw new HttpError(400, "err.badImage");
    if (file.size > MAX_MB * 1024 * 1024) throw new HttpError(413, "err.fileTooBig", { mb: MAX_MB });

    // Har safar yangi nom: brauzer/CDN eski rasmni ko'rsatib turmaydi. Nom media route'dagi andozaga mos (a + 20 ta hex).
    const stem = `a${randomBytes(10).toString("hex")}`;
    try {
      await saveAvatar(stem, Buffer.from(await file.arrayBuffer()));
    } catch {
      throw new HttpError(400, "err.badImage");
    }
    const prev = await db.user.findUnique({ where: { id: user.id }, select: { avatar: true } });
    await db.user.update({ where: { id: user.id }, data: { avatar: stem } });
    if (prev?.avatar) await removeAvatar(prev.avatar).catch(() => {});
    return NextResponse.json({ avatar: stem });
  } catch (e) {
    return fail(e);
  }
}

export async function DELETE() {
  try {
    const user = await requireUser();
    const prev = await db.user.findUnique({ where: { id: user.id }, select: { avatar: true } });
    await db.user.update({ where: { id: user.id }, data: { avatar: null } });
    if (prev?.avatar) await removeAvatar(prev.avatar).catch(() => {});
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
