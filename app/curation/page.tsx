import Link from "next/link";
import { db } from "@/lib/db";
import { getUser, isCurator } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { getVotesNeeded } from "@/lib/settings";
import { MAX_PENDING_PER_USER } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("nav.curation") };
}

export default async function CurationPage() {
  const [{ t }, user, needed, curators] = await Promise.all([
    getT(),
    getUser(),
    getVotesNeeded(),
    db.user.findMany({ where: { role: { in: ["CURATOR", "ADMIN"] } }, orderBy: { name: "asc" }, select: { name: true, username: true } }),
  ]);
  const steps = [
    { title: t("about.s1.title"), text: t("about.s1.text", { max: MAX_PENDING_PER_USER }) },
    { title: t("about.s2.title"), text: t("about.s2.text") },
    { title: t("about.s3.title"), text: t("about.s3.text", { n: needed }) },
    { title: t("about.s4.title"), text: t("about.s4.text") },
  ];
  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-14 sm:px-6 lg:pt-28">
      <h1 className="text-center font-serif text-6xl italic leading-none">{t("nav.curation")}</h1>
      <ol className="mt-14 space-y-10">
        {steps.map((s) => (
          <li key={s.title}>
            <h2 className="font-serif text-3xl">{s.title}</h2>
            <p className="mt-2 max-w-[60ch] leading-relaxed">{s.text}</p>
          </li>
        ))}
      </ol>
      <h2 className="mt-14 font-serif text-3xl">{t("curation.curators")}</h2>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
        {curators.map((c) => (
          <li key={c.username}><Link href={`/u/${c.username}`} className="hover:text-accent">{c.name}</Link></li>
        ))}
      </ul>
      {user && isCurator(user.role) && <Link href="/curate" className="btn btn-primary mt-10">{t("curation.cta")}</Link>}
    </div>
  );
}
