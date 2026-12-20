import Link from "next/link";
import { Hero } from "@/components/landing/hero";
import { SmoothScroll } from "@/components/landing/smooth-scroll";
import { Story } from "@/components/landing/story";
import { Wall } from "@/components/landing/wall";
import { getLandingPhotos } from "@/lib/gallery";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { getVotesNeeded } from "@/lib/settings";
import { MAX_PENDING_PER_USER } from "@/lib/constants";

export const dynamic = "force-dynamic";

// Bosh sahifa hamma uchun ochiq. Kirganlar uchun "Qo'shilish" tugmasi o'rniga galereyaga o'tish tugmasi ko'rsatiladi.
export default async function Landing() {
  const user = await getUser();
  const [{ t }, { hero, story, wall }, needed] = await Promise.all([getT(), getLandingPhotos(), getVotesNeeded()]);

  const cta = user ? t("land.browse") : t("home.heroCta");
  const ctaHref = user ? "/gallery" : "/register";

  const steps = [
    { title: t("about.s1.title"), text: t("about.s1.text", { max: MAX_PENDING_PER_USER }) },
    { title: t("about.s2.title"), text: t("about.s2.text") },
    { title: t("about.s3.title"), text: t("about.s3.text", { n: needed }) },
    { title: t("about.s4.title"), text: t("about.s4.text") },
  ];

  return (
    <SmoothScroll>
      <div className="bg-black">
        <Hero
          heroId={hero?.id ?? null}
          title={t("home.heroTitle")}
          text={t("home.heroText")}
          tagline={t("home.heroTagline")}
          cta={cta}
          href={ctaHref}
        />
        <Story photo={story} title={t("land.s2.title")} text={t("land.s2.text")} />
      </div>
      <Wall photos={wall} title={t("land.wall.title")} cta={t("land.wall.cta")} />
      <section className="border-t border-line bg-bg px-6 py-24">
        <h2 className="text-center font-serif text-5xl leading-tight">{t("land.how.title")}</h2>
        <ol className="mx-auto mt-14 grid max-w-5xl gap-x-10 gap-y-10 md:grid-cols-4">
          {steps.map((s) => (
            <li key={s.title} className="border-t border-fg pt-4">
              <h3 className="font-serif text-2xl">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="bg-black px-6 py-28 text-center text-white">
        <h2 className="mx-auto max-w-2xl font-serif text-5xl leading-tight sm:text-6xl">{t("land.s3.title")}</h2>
        <p className="mx-auto mt-6 max-w-xl leading-relaxed">{t("land.s3.text")}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href={ctaHref} className="btn rounded-lg bg-white px-8 py-3 font-bold text-black hover:opacity-85">{cta}</Link>
          {!user && <Link href="/gallery" className="btn rounded-lg border-white/40 px-8 py-3 text-white hover:border-white">{t("land.browse")}</Link>}
        </div>
      </section>
    </SmoothScroll>
  );
}
