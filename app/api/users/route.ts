import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fail, requireUser } from "@/lib/http";

export async function GET(req: Request) {
  try {
    const me = await requireUser();
    const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 40);
    if (q.length < 2) return NextResponse.json([]);
    const has = { contains: q, mode: "insensitive" as const };
    const users = await db.user.findMany({ where: { id: { not: me.id }, OR: [{ name: has }, { username: has }] }, select: { name: true, username: true }, take: 6 });
    return NextResponse.json(users);
  } catch (e) {
    return fail(e);
  }
}
