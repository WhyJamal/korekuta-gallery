import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { ACTIVITIES, getMembers, rankBy } from "@/lib/members";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("activity.title") };
}

export default async function ActivityPage() {
  const [{ t }, user] = await Promise.all([getT(), getUser()]);
  if (!user) redirect("/login");
  const all = await getMembers();
  const me = all.find((m) => m.id === user.id);
  const rank = rankBy(all, "all").findIndex((m) => m.id === user.id) + 1;
  const active = !!me && ACTIVITIES.some((a) => me[a] > 0);

  return (
    <div className="flex min-h-[80dvh] flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="font-serif text-6xl leading-none sm:text-8xl">{active ? t("activity.title") : t("activity.emptyTitle")}</h1>
      <p className="mt-8 max-w-2xl font-serif text-2xl sm:text-3xl">
        {!active ? t("activity.emptyText") : rank ? t("activity.rank", { rank, n: me.all }) : t("activity.noRank")}
      </p>
      {active && (
        <dl className="mt-14 grid grid-cols-2 gap-x-14 gap-y-10 sm:grid-cols-3">
          {ACTIVITIES.filter((a) => a !== "all").map((a) => (
            <div key={a} className="flex flex-col-reverse">
              <dt className="mt-2 text-sm text-muted">{t(`members.by.${a}`)}</dt>
              <dd className="font-serif text-6xl leading-none">{me[a]}</dd>
            </div>
          ))}
        </dl>
      )}
      <Link href="/upload" className="btn btn-ghost mt-14">{t("nav.upload")}</Link>
    </div>
  );
}
