import { redirect } from "next/navigation";
import { CurateDeck } from "@/components/curate-deck";
import { db } from "@/lib/db";
import { getUser, isCurator } from "@/lib/session";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("curate.title") };
}
export const dynamic = "force-dynamic";

export default async function CuratePage() {
  const user = await getUser();
  if (!user) redirect("/login");
  if (!isCurator(user.role)) redirect("/gallery");

  // O'zingiz yuklagan va allaqachon ovoz bergan suratlar navbatga kirmaydi.
  const rows = await db.photo.findMany({
    where: { status: "PENDING", userId: { not: user.id }, votes: { none: { curatorId: user.id } } },
    orderBy: { createdAt: "asc" },
    take: 30,
    include: { user: { select: { name: true, username: true } } },
  });

  return (
    <CurateDeck
      photos={rows.map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        category: r.category,
        width: r.width,
        height: r.height,
        author: r.user,
      }))}
    />
  );
}
