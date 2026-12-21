import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getPublished } from "@/lib/gallery";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { GalleryGrid } from "@/components/gallery-grid";
import { ShareLinks } from "@/components/share-links";
import { ProfileSide } from "@/components/profile-side";
import { countryName } from "@/lib/countries";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ username: string }>; searchParams: Promise<{ view?: string }> };

export async function generateMetadata({ params }: Props) {
  const { username } = await params;
  const { t } = await getT();
  const u = await db.user.findUnique({ where: { username }, select: { name: true } });
  return { title: u?.name ?? t("profile.fallback") };
}

export default async function Profile({ params, searchParams }: Props) {
  const { username } = await params;
  const overview = (await searchParams).view === "overview";
  const [{ t, locale }, viewer] = await Promise.all([getT(), getUser()]);
  const user = await db.user.findUnique({
    where: { username },
    select: { id: true, name: true, username: true, createdAt: true, avatar: true, bio: true, location: true, country: true, camera: true, website: true, instagram: true, telegram: true },
  });
  if (!user) notFound();
  const published = { userId: user.id, status: "PUBLISHED" };

  if (overview) {
    const [{ items, nextCursor }, total, awards] = await Promise.all([
      getPublished({ username, viewerId: viewer?.id }),
      db.photo.count({ where: published }),
      db.photo.count({ where: { ...published, awardedAt: { not: null } } }),
    ]);
    return (
      <div className="px-0 pb-20 pt-16 text-center sm:px-3 lg:pt-28">
        <h1 className="font-serif text-5xl italic">{t("ov.title", { name: user.name })}</h1>
        <p className="mt-6 text-lg">{t("ov.count", { p: total, a: awards })}</p>
        <Link href={`/u/${user.username}`} className="btn btn-primary mt-6">{t("ov.back")}</Link>
        <div className="mt-16 text-left">
          <GalleryGrid key="overview" initial={items} nextCursor={nextCursor} username={user.username} view="thumbs" loggedIn={!!viewer} />
        </div>
      </div>
    );
  }

  const [{ items, nextCursor }, count] = await Promise.all([getPublished({ username, viewerId: viewer?.id }), db.photo.count({ where: published })]);
  const { id, createdAt, ...person } = user;

  return (
    <div className="flex flex-col">
      {/* z-10: ochilgan surat paneli o'ngdagi ism va tugmalar ustidan o'tadi. */}
      <div className="relative z-10 min-w-0 pb-12 sm:px-3 lg:mr-52">
        {items.length ? (
          <GalleryGrid key={user.username} initial={items} nextCursor={nextCursor} username={user.username} view="flow" loggedIn={!!viewer} profile />
        ) : (
          <p className="py-24 text-center text-muted">{t("profile.none")}</p>
        )}
        {items.length > 0 && <ShareLinks path={`/u/${user.username}`} gallery />}
      </div>
      <ProfileSide
        key={user.username}
        user={person}
        countryLabel={user.country ? countryName(user.country, locale) : ""}
        joined={new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" }).format(createdAt)}
        published={count}
        own={viewer?.id === id}
        loggedIn={!!viewer}
      />
    </div>
  );
}
