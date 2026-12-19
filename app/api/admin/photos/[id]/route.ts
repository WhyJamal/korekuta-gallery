import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { fail, requireUser } from "@/lib/http";

const schema = z.object({ status: z.enum(["PENDING", "PUBLISHED", "REJECTED"]) });

// Admin kuratorlar ovozidan qat'i nazar holatni o'zi belgilay oladi.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireUser("ADMIN");
    const { id } = await params;
    const { status } = schema.parse(await req.json());
    await db.photo.update({
      where: { id },
      data: {
        status,
        publishedAt: status === "PUBLISHED" ? new Date() : null,
        // Nashrdan olingan surat mukofot ro'yxatida ham qolmasligi kerak.
        ...(status === "PUBLISHED" ? {} : { awardedAt: null, awardType: null }),
      },
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
