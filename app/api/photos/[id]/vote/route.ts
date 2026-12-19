import { NextResponse } from "next/server";
import { z } from "zod";
import { fail, requireUser } from "@/lib/http";
import { castVote } from "@/lib/curation";

const schema = z.object({ value: z.union([z.literal(1), z.literal(-1)]) });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser("CURATOR", "ADMIN");
    const { id } = await params;
    const { value } = schema.parse(await req.json());
    return NextResponse.json(await castVote(id, user.id, value));
  } catch (e) {
    return fail(e);
  }
}
