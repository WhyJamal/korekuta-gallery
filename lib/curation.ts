import { db } from "./db";
import { HttpError } from "./http";
import { getVotesNeeded } from "./settings";

// Kuratorlar "nashr qilish" yoki "rad etish"ga ovoz beradi.
// Biror tomon `votesNeeded` ga yetganda surat holati avtomatik o'zgaradi.
export async function castVote(photoId: string, curatorId: string, value: 1 | -1) {
  const needed = await getVotesNeeded();
  return db.$transaction(async (tx) => {
    const photo = await tx.photo.findUnique({ where: { id: photoId } });
    if (!photo) throw new HttpError(404, "err.photoNotFound");
    if (photo.userId === curatorId) throw new HttpError(403, "err.ownVote");
    if (photo.status !== "PENDING") throw new HttpError(409, "err.alreadyReviewed");

    await tx.vote.upsert({
      where: { photoId_curatorId: { photoId, curatorId } },
      update: { value },
      create: { photoId, curatorId, value },
    });

    const [yes, no] = await Promise.all([
      tx.vote.count({ where: { photoId, value: 1 } }),
      tx.vote.count({ where: { photoId, value: -1 } }),
    ]);

    let status: "PENDING" | "PUBLISHED" | "REJECTED" = "PENDING";
    if (yes >= needed) status = "PUBLISHED";
    else if (no >= needed) status = "REJECTED";

    if (status !== "PENDING") {
      await tx.photo.update({
        where: { id: photoId },
        data: { status, publishedAt: status === "PUBLISHED" ? new Date() : null },
      });
    }
    return { status, yes, no, needed };
  });
}
