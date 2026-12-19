import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { fail, HttpError, requireUser } from "@/lib/http";
import { getPublished } from "@/lib/gallery";
import { getUser } from "@/lib/session";
import { removeImage, saveImage } from "@/lib/storage";
import { CATEGORY_IDS, MAX_PENDING_PER_USER, MAX_UPLOAD_MB } from "@/lib/constants";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const viewer = await getUser();
  const data = await getPublished({
    cursor: p.get("cursor"),
    category: p.get("category"),
    username: p.get("username"),
    awarded: p.get("awarded") === "1",
    curator: p.get("curator"),
    sort: p.get("sort") === "popular" ? "popular" : "latest",
    viewerId: viewer?.id,
  });
  return NextResponse.json(data);
}

const meta = z.object({
  title: z.string().trim().min(1, "err.titleRequired").max(80, "err.titleLong"),
  category: z.enum(CATEGORY_IDS, { message: "err.categoryRequired" }),
  description: z.string().trim().max(600, "err.descLong").default(""),
});

export async function POST(req: Request) {
  let savedId: string | null = null;
  try {
    const user = await requireUser();
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) throw new HttpError(400, "err.fileRequired");
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
      throw new HttpError(413, "err.fileTooBig", { mb: MAX_UPLOAD_MB });
    }
    const data = meta.parse({
      title: form.get("title"),
      category: form.get("category"),
      description: form.get("description") ?? "",
    });

    const pending = await db.photo.count({ where: { userId: user.id, status: "PENDING" } });
    if (pending >= MAX_PENDING_PER_USER) {
      throw new HttpError(429, "err.pendingLimit", { max: MAX_PENDING_PER_USER });
    }

    const id = randomBytes(12).toString("hex");
    let size: { width: number; height: number };
    try {
      size = await saveImage(id, Buffer.from(await file.arrayBuffer()));
      savedId = id;
    } catch {
      throw new HttpError(400, "err.badImage");
    }

    await db.photo.create({
      data: { id, userId: user.id, ...data, width: size.width, height: size.height },
    });
    return NextResponse.json({ id }, { status: 201 });
  } catch (e) {
    if (savedId) await removeImage(savedId);
    return fail(e);
  }
}
