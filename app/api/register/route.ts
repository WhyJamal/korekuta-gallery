import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { fail, HttpError } from "@/lib/http";

const schema = z.object({
  name: z.string().trim().min(2, "err.nameShort").max(60),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]{3,20}$/, "err.usernameFormat"),
  email: z.string().trim().toLowerCase().email("err.emailInvalid"),
  password: z.string().min(8, "err.passwordShort").max(100),
});

export async function POST(req: Request) {
  try {
    const data = schema.parse(await req.json());
    const exists = await db.user.findFirst({
      where: { OR: [{ email: data.email }, { username: data.username }] },
      select: { email: true },
    });
    if (exists) {
      throw new HttpError(409, exists.email === data.email ? "err.emailTaken" : "err.usernameTaken");
    }
    // Birinchi ro'yxatdan o'tgan odam admin bo'ladi.
    const isFirst = (await db.user.count()) === 0;
    await db.user.create({
      data: {
        name: data.name,
        username: data.username,
        email: data.email,
        passwordHash: await bcrypt.hash(data.password, 10),
        role: isFirst ? "ADMIN" : "MEMBER",
      },
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    return fail(e);
  }
}
