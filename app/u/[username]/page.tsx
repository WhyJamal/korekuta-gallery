import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getPublished } from "@/lib/gallery";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { GalleryGrid } from "@/components/gallery-grid";
import { Avatar } from "@/components/avatar";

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
  const view = (await searchParams).view === "flow" ? "flow" : "thumbs";
  const [{ t }, viewer] = await Promise.all([getT(), getUser()]);
  const user = await db.user.findUnique({
    where: { username },
    select: { id: true, name: true, username: true, role: true, createdAt: true, avatar: true, bio: true, location: true, camera: true, website: true, instagram: true, telegram: true },
  });
  if (!user) notFound();
  const published = { userId: user.id, status: "PUBLISHED" };
  const [{ items, nextCursor }, photos, likes, awards] = await Promise.all([
    getPublished({ username, viewerId: viewer?.id }),
    db.photo.count({ where: published }),
    db.like.count({ where: { photo: published } }),
    db.photo.count({ where: { ...published, awardedAt: { not: null } } }),
  ]);
  const own = viewer?.id === user.id;
  const ext = "text-muted hover:text-accent";
  const viewCls = (on: boolean) => `inline-flex items-center gap-1.5 ${on ? "text-fg" : "text-muted hover:text-fg"}`;
  const base = `/u/${user.username}`;
  const stats: [number, string][] = [
    [photos, t("profile.photos")],
    [likes, t("profile.likes")],
    [awards, t("profile.awards")],
  ];

  return (
    <>
      <header className="flex flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:gap-8 sm:px-6">
        <Avatar name={user.name} avatar={user.avatar} size={120} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="font-serif text-4xl leading-tight">{user.name}</h1>
            {user.role !== "MEMBER" && (
              <span className="rounded-md border border-line px-2 py-0.5 text-[11px] uppercase tracking-wide text-muted">{t(`role.${user.role}`)}</span>
            )}
            {own && <Link href="/settings" className="btn btn-ghost btn-sm">{t("profile.edit")}</Link>}
          </div>
          <p className="mt-1 text-muted">@{user.username}</p>
          {user.bio && <p className="mt-4 max-w-[60ch] whitespace-pre-line leading-relaxed">{user.bio}</p>}
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
            {user.location && <span>{user.location}</span>}
            {user.camera && <span>{user.camera}</span>}
            <span>{t("profile.since", { d: user.createdAt.toISOString().slice(0, 7) })}</span>
          </p>
          {(user.website || user.instagram || user.telegram) && (
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {user.website && <a href={user.website} target="_blank" rel="noopener noreferrer nofollow" className={ext}>{user.website.replace(/^https?:\/\//, "")}</a>}
              {user.instagram && <a href={`https://instagram.com/${user.instagram}`} target="_blank" rel="noopener noreferrer nofollow" className={ext}>Instagram @{user.instagram}</a>}
              {user.telegram && <a href={`https://t.me/${user.telegram}`} target="_blank" rel="noopener noreferrer nofollow" className={ext}>Telegram @{user.telegram}</a>}
            </p>
          )}
          <dl className="mt-6 flex gap-8">
            {stats.map(([n, label]) => (
              <div key={label}>
                <dd className="font-serif text-3xl leading-none">{n}</dd>
                <dt className="mt-1 text-xs uppercase tracking-wide text-muted">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </header>
      {items.length > 0 && (
        <div role="group" aria-label={t("home.viewLabel")} className="flex items-center justify-center gap-5 px-4 pb-6 text-sm">
          <Link href={`${base}?view=flow`} aria-current={view === "flow" ? "true" : undefined} className={viewCls(view === "flow")}>
            <svg width="11" height="11" viewBox="0 0 10 10" aria-hidden><rect width="10" height="10" fill="currentColor" /></svg>
            {t("home.viewFlow")}
          </Link>
          <Link href={base} aria-current={view === "thumbs" ? "true" : undefined} className={viewCls(view === "thumbs")}>
            <svg width="13" height="13" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
              <rect width="5" height="5" /><rect x="7" width="5" height="5" /><rect y="7" width="5" height="5" /><rect x="7" y="7" width="5" height="5" />
            </svg>
            {t("home.viewThumbs")}
          </Link>
        </div>
      )}
      <div className="px-0 pb-12 sm:px-3">
        {items.length ? (
          <GalleryGrid key={view} initial={items} nextCursor={nextCursor} username={user.username} view={view} loggedIn={!!viewer} />
        ) : (
          <p className="py-16 text-center text-muted">{t("profile.none")}</p>
        )}
      </div>
    </>
  );
}
