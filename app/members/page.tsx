import Link from "next/link";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { byAwards, byScore, getMembers, membersHref, parseMembersState, type MemberTab } from "@/lib/members";
import { SortMenu } from "@/components/sort-menu";
import { MemberCard } from "@/components/member-card";

export const dynamic = "force-dynamic";

const LIMIT = 48;

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("members.title") };
}

export default async function MembersPage({ searchParams }: { searchParams: Promise<{ tab?: string; period?: string }> }) {
  const state = parseMembersState(await searchParams);
  const [{ t }, viewer, all] = await Promise.all([getT(), getUser(), getMembers(state.period)]);

  const tabs: [MemberTab, string][] = [
    ["top", t("members.tabTop")],
    ["awarded", t("members.tabAwarded")],
    ["regional", t("members.tabRegional")],
    ["new", t("members.tabNew")],
    ["score", t("members.tabScore")],
  ];
  const periods = [
    { id: "all", label: t("members.all") },
    { id: "month", label: t("members.month") },
    { id: "week", label: t("members.week") },
  ] as const;

  const ranked = [...all].sort(byScore);
  let list = ranked;
  let message: string | null = null;
  let own: { rank: number; m: (typeof ranked)[number] } | null = null;

  if (state.tab === "awarded") list = [...all].filter((m) => m.awards > 0).sort(byAwards);
  else if (state.tab === "new") list = [...all].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  else if (state.tab === "regional") {
    const loc = viewer ? (await db.user.findUnique({ where: { id: viewer.id }, select: { location: true } }))?.location.trim().toLowerCase() : "";
    if (!viewer) message = "login";
    else if (!loc) message = "noLocation";
    else list = ranked.filter((m) => m.location.trim().toLowerCase() === loc);
  } else if (state.tab === "score") {
    if (!viewer) message = "login";
    else {
      const i = ranked.findIndex((m) => m.id === viewer.id);
      if (i >= 0) own = { rank: i + 1, m: ranked[i] };
    }
  }
  // O'rin raqami ro'yxat tartibidan keladi ("Yangi" tabida raqam ko'rsatilmaydi).
  const shown = list.slice(0, LIMIT);
  const showRank = state.tab !== "new";

  const tabLink = (id: MemberTab, label: string) => {
    const active = state.tab === id;
    return (
      <Link key={id} href={membersHref(state, { tab: id })} aria-current={active ? "page" : undefined} className={`border-b pb-1 ${active ? "border-fg text-fg" : "border-transparent text-fg/80 hover:text-fg"}`}>
        {label}
      </Link>
    );
  };

  return (
    <div className="px-4 pb-20 pt-14 sm:px-6 lg:pt-24">
      <h1 className="text-center font-serif text-6xl italic leading-none">{t("members.title")}</h1>
      <p className="mx-auto mt-8 max-w-[60ch] text-center text-[15px]">{t("members.sub")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px]">{tabs.map(([id, label]) => tabLink(id, label))}</div>
      <div className="mt-6 flex justify-center text-sm">
        <div className="rounded-sm bg-soft px-6 py-3">
          <SortMenu label={periods.find((p) => p.id === state.period)!.label} items={periods.map((p) => ({ label: p.label, href: membersHref(state, { period: p.id }), active: state.period === p.id }))} />
        </div>
      </div>

      {message ? (
        <div className="mx-auto max-w-md py-20 text-center">
          <p className="text-muted">{message === "login" ? t("members.needLogin") : t("members.needLocation")}</p>
          <Link href={message === "login" ? "/login" : "/settings"} className="btn btn-ghost mt-6">
            {message === "login" ? t("nav.login") : t("nav.settings")}
          </Link>
        </div>
      ) : state.tab === "score" ? (
        <div className="mx-auto mt-14 max-w-md text-center">
            <p className="text-xs uppercase tracking-wide text-muted">{t("members.yourRank")}</p>
            <p className="font-serif text-7xl leading-none">{own ? `#${own.rank}` : "-"}</p>
            <p className="mt-3 text-lg">{t("members.points", { n: own?.m.score ?? 0 })}</p>
            <dl className="mt-6 flex justify-center gap-8">
              {[
                [own?.m.photos ?? 0, t("profile.photos")],
                [own?.m.likes ?? 0, t("profile.likes")],
                [own?.m.awards ?? 0, t("profile.awards")],
              ].map(([n, label]) => (
                <div key={label as string}>
                  <dd className="font-serif text-3xl leading-none">{n}</dd>
                  <dt className="mt-1 text-xs uppercase tracking-wide text-muted">{label}</dt>
                </div>
              ))}
            </dl>
            <p className="mt-8 text-sm text-muted">{t("members.scoreHow")}</p>
        </div>
      ) : shown.length === 0 ? (
        <p className="py-20 text-center text-muted">{t("members.empty")}</p>
      ) : (
        <ul className="mx-auto mt-14 grid max-w-[1500px] grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 xl:grid-cols-4">
          {shown.map((m, i) => (
            <MemberCard key={m.id} rank={showRank ? i + 1 : 0} name={m.name} username={m.username} avatar={m.avatar} note={state.tab === "awarded" ? t("members.awardsN", { n: m.awards }) : undefined} />
          ))}
        </ul>
      )}
    </div>
  );
}
