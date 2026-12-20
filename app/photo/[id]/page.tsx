import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser, isCurator } from "@/lib/session";
import { getPublished } from "@/lib/gallery";
import { getT } from "@/lib/i18n/server";
import { AwardControl } from "@/components/award-control";
import { DeletePhoto } from "@/components/delete-photo";
import { GalleryGrid } from "@/components/gallery-grid";
import { LikeButton } from "@/components/like-button";
import { AwardProvider, AwardShowcase } from "@/components/award-state";
import { AwardBadge } from "@/components/badges";
import { Comments } from "@/components/comments";
import { StatusLabel } from "@/components/status-label";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const { t } = await getT();
  const photo = await db.photo.findUnique({ where: { id }, select: { title: true, status: true } });
  return { title: photo && photo.status === "PUBLISHED" ? photo.title : t("photo.fallbackTitle") };
}

export default async function PhotoPage({ params }: Props) {
  const { id } = await params;
  const [{ t }, user] = await Promise.all([getT(), getUser()]);
  const photo = await db.photo.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, username: true } },
      _count: { select: { likes: true } },
      likes: { where: { userId: user?.id ?? "" }, select: { userId: true } },
    },
  });
  if (!photo) notFound();

  const isOwner = user?.id === photo.userId;
  const canSee = photo.status === "PUBLISHED" || isOwner || (user && isCurator(user.role));
  if (!canSee) notFound();
  const published = photo.status === "PUBLISHED";
  const canDelete = isOwner || user?.role === "ADMIN";
  const canAward = published && !!user && isCurator(user.role);
  const award = photo.awardedAt ? (photo.awardType ?? "gold") : null;
  const date = (photo.publishedAt ?? photo.createdAt).toISOString().slice(0, 10);

  const more = published
    ? await getPublished({ username: photo.user.username, excludeId: photo.id, take: 8, viewerId: user?.id })
    : null;

  return (
    <article>
      {/* Flow'da ochilgan surat kabi: fon (--panel) rasmdan sahifa oxirigacha, chetdan-chetgacha. */}
      <div className="min-h-dvh border-y border-line bg-[var(--panel)] pb-12 pt-5">
      <div className="flex justify-center sm:px-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/media/${photo.id}.jpg`} alt={photo.title} width={photo.width} height={photo.height} className="h-auto w-full sm:max-h-[calc(100dvh-7rem)] sm:w-auto sm:max-w-full" />
      </div>
      <AwardProvider initial={award ?? null}>
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 pt-10 text-center">
        <h1 className="text-[1.7rem] font-light leading-tight">{photo.title}</h1>
        <p className="mt-3 self-stretch px-[7vw] text-left text-sm sm:self-auto sm:px-0 sm:text-center">
          {t("photo.by")}{" "}
          <Link href={`/u/${photo.user.username}`} className="font-semibold uppercase hover:text-accent">{photo.user.name}</Link>{" "}
          {t("photo.in")}{" "}
          <Link href={`/gallery?c=${photo.category}`} className="hover:text-accent">{t(`cat.${photo.category}`)}</Link>
          <span className="text-muted"> · {date}</span>
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-5">
          {!published && <StatusLabel status={photo.status} />}
          {published && <LikeButton id={photo.id} count={photo._count.likes} liked={photo.likes.length > 0} loggedIn={!!user} />}
          {award && <AwardBadge type={award} label={t(`award.${award}`)} />}
          {canAward && <AwardControl id={photo.id} value={award} />}
          {canDelete && <DeletePhoto id={photo.id} redirectTo="/my" />}
        </div>
        <AwardShowcase />
        {photo.description && <p className="mt-8 max-w-[65ch] whitespace-pre-line leading-relaxed">{photo.description}</p>}
      </div>
      </AwardProvider>
      {published && (
        <div className="mt-14">
          <Comments photoId={photo.id} viewer={user ? { id: user.id, role: user.role } : null} />
        </div>
      )}
      {more && more.items.length > 0 && (
        <section className="mt-16 pb-12">
          <h2 className="px-4 pb-3 text-sm font-semibold sm:px-8">{t("photo.moreFrom", { name: photo.user.name })}</h2>
          <div className="px-1.5 sm:px-3">
            <GalleryGrid initial={more.items} nextCursor={null} loggedIn={!!user} />
          </div>
        </section>
      )}
      </div>
    </article>
  );
}