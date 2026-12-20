import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { StatusLabel } from "@/components/status-label";
import { DeletePhoto } from "@/components/delete-photo";
import { VoteBadges } from "@/components/badges";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("my.title") };
}

export default async function MyPhotos() {
  const [{ t }, user] = await Promise.all([getT(), getUser()]);
  if (!user) redirect("/login");
  const photos = await db.photo.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { votes: { select: { value: true } } },
  });

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h1 className="font-serif text-4xl">{t("my.title")}</h1>
        <Link href="/upload" className="btn btn-primary">{t("home.uploadCta")}</Link>
      </div>
      {photos.length === 0 ? (
        <p className="py-16 text-center text-muted">{t("my.empty")}</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {photos.map((p) => {
            const yes = p.votes.filter((v) => v.value === 1).length;
            const no = p.votes.length - yes;
            return (
              <li key={p.id} className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 py-4 sm:flex">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/media/${p.id}-t.webp`} alt="" className="h-16 w-24 shrink-0 bg-soft object-cover sm:h-20 sm:w-28" />
                <div className="min-w-0 flex-1">
                  <Link href={`/photo/${p.id}`} className="break-words font-medium hover:text-accent">{p.title}</Link>
                  <p className="text-sm text-muted">{t(`cat.${p.category}`)}</p>
                </div>
                <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-6">
                  {p.status === "PENDING" && <VoteBadges yes={yes} no={no} />}
                  <StatusLabel status={p.status} />
                  <DeletePhoto id={p.id} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}