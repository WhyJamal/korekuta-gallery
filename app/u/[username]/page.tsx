import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getPublished } from "@/lib/gallery";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { GalleryGrid } from "@/components/gallery-grid";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props) {
  const { username } = await params;
  const { t } = await getT();
  const u = await db.user.findUnique({ where: { username }, select: { name: true } });
  return { title: u?.name ?? t("profile.fallback") };
}

export default async function Profile({ params }: Props) {
  const { username } = await params;
  const [{ t }, viewer] = await Promise.all([getT(), getUser()]);
  const user = await db.user.findUnique({ where: { username }, select: { name: true, username: true, createdAt: true } });
  if (!user) notFound();
  const { items, nextCursor } = await getPublished({ username, viewerId: viewer?.id });

  return (
    <>
      <div className="px-4 py-10 sm:px-6">
        <h1 className="font-serif text-4xl">{user.name}</h1>
        <p className="mt-1 text-muted">@{user.username} · {items.length ? t("profile.count", { n: `${items.length}${nextCursor ? "+" : ""}` }) : t("profile.none")}</p>
      </div>
      <div className="px-1.5 pb-12 sm:px-3">
        <GalleryGrid initial={items} nextCursor={nextCursor} username={user.username} loggedIn={!!viewer} />
      </div>
    </>
  );
}
