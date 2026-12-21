import Link from "next/link";
import { getT } from "@/lib/i18n/server";
import { ACTIVITIES, getMembers, parseMembersState, rankBy, type MemberTab } from "@/lib/members";
import { COUNTRY_CODES, countryName } from "@/lib/countries";
import { SortMenu } from "@/components/sort-menu";
import { MemberCard } from "@/components/member-card";
import { Flag } from "@/components/flag";

export const dynamic = "force-dynamic";

const LIMIT = 48;

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("members.title") };
}

export default async function MembersPage({ searchParams }: { searchParams: Promise<{ tab?: string; by?: string; country?: string }> }) {
  const state = parseMembersState(await searchParams);
  const [{ t, locale }, all] = await Promise.all([getT(), getMembers()]);
  const { tab, by } = state;
  const country = tab === "regional" && COUNTRY_CODES.includes(state.country) ? state.country : "";

  const tabs: [MemberTab | "score", string, string][] = [
    ["top", t("members.tabTop"), "/members"],
    ["awarded", t("members.tabAwarded"), "/members?tab=awarded"],
    ["regional", t("members.tabRegional"), "/members?tab=regional"],
    ["new", t("members.tabNew"), "/members?tab=new"],
    ["score", t("members.tabScore"), "/activity"],
  ];
  const labels = ACTIVITIES.map((id) => ({ id, label: t(`members.by.${id}`) }));

  const list =
    tab === "new" ? [...all].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    : country ? all.filter((m) => m.country === country).sort((a, b) => b.all - a.all || a.name.localeCompare(b.name))
    : rankBy(all, by);
  const shown = list.slice(0, 48);

  const count = new Map<string, number>();
  for (const m of all) count.set(m.country, (count.get(m.country) ?? 0) + 1);
  const countries = COUNTRY_CODES.map((code) => ({ code, name: countryName(code, locale), n: count.get(code) ?? 0 })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, locale));

  const title = country ? countryName(country, locale) : tab === "regional" ? t("members.countries") : by === "all" ? t("members.title") : t(`members.by.${by}`);

  return (
    <div className="px-4 pb-20 pt-14 sm:px-6 lg:pt-24">
      <h1 className="text-center font-serif text-6xl italic leading-none">{title}</h1>
      <p className="mx-auto mt-8 max-w-[60ch] text-center text-[15px]">{t("members.sub")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px]">
        {tabs.map(([id, label, href]) => (
          <Link key={id} href={href} aria-current={tab === id ? "page" : undefined} className={`border-b pb-1 ${tab === id ? "border-fg text-fg" : "border-transparent text-fg/80 hover:text-fg"}`}>
            {label}
          </Link>
        ))}
      </div>
      {(tab === "top" || tab === "awarded") && (
        <div className="mt-6 flex justify-center text-sm">
          <div className="rounded-sm bg-soft px-6 py-3">
            <SortMenu label={t(`members.by.${by}`)} items={labels.map((a) => ({ label: a.label, href: a.id === "all" ? "/members" : `/members?by=${a.id}`, active: by === a.id }))} />
          </div>
        </div>
      )}

      {tab === "regional" && !country ? (
        <ul className="mx-auto mt-14 grid max-w-[1300px] grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4">
          {countries.map((c) => (
            <li key={c.code} className="text-center">
              <Link href={`/members?tab=regional&country=${c.code}`} className="block hover:opacity-80">
                <Flag code={c.code} className="text-[7rem] shadow-sm" />
                <span className="mt-3 block font-serif text-2xl">{c.name}</span>
                {c.n > 0 && <span className="text-xs text-muted">{t("members.count", { n: c.n })}</span>}
              </Link>
            </li>
          ))}
        </ul>
      ) : shown.length === 0 ? (
        <p className="py-20 text-center text-muted">{t("members.empty")}</p>
      ) : (
        <ul className="mx-auto mt-14 grid max-w-[1500px] grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 xl:grid-cols-4">
          {shown.map((m, i) => (
            <MemberCard key={m.id} rank={tab === "new" ? 0 : i + 1} name={m.name} username={m.username} avatar={m.avatar} country={m.country} note={tab === "new" || by === "all" ? undefined : String(m[by])} />
          ))}
        </ul>
      )}
    </div>
  );
}
