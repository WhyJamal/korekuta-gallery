import { NextResponse } from "next/server";
import { z } from "zod";
import { fail, requireUser } from "@/lib/http";
import { setVotesNeeded } from "@/lib/settings";

const schema = z.object({
  votesNeeded: z.number().int().min(1, "err.votesMin").max(20, "err.votesMax"),
});

export async function PUT(req: Request) {
  try {
    await requireUser("ADMIN");
    const { votesNeeded } = schema.parse(await req.json());
    await setVotesNeeded(votesNeeded);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
