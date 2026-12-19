import { db } from "./db";
import { DEFAULT_VOTES_NEEDED } from "./constants";

export async function getVotesNeeded() {
  const row = await db.setting.findUnique({ where: { key: "votesNeeded" } });
  const n = row ? parseInt(row.value, 10) : NaN;
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_VOTES_NEEDED;
}

export async function setVotesNeeded(n: number) {
  await db.setting.upsert({
    where: { key: "votesNeeded" },
    update: { value: String(n) },
    create: { key: "votesNeeded", value: String(n) },
  });
}
