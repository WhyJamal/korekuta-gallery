import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("nav.about") };
}

export default async function AboutPage() {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-2xl px-4 pb-20 pt-14 text-center sm:px-6 lg:pt-28">
      <h1 className="font-serif text-6xl italic leading-tight">{t("about.title")}</h1>
      <p className="mt-8 text-lg">{t("about.lead")}</p>
      <p className="mt-4 leading-relaxed text-muted">{t("about.p1")}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/curation" className="btn btn-ghost">{t("about.curationLink")}</Link>
        <Link href="/upload" className="btn btn-primary">{t("about.cta")}</Link>
      </div>
    </div>
  );
}
