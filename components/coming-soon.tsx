import { getT } from "@/lib/i18n/server";

export async function ComingSoon({ titleKey }: { titleKey: string }) {
  const { t } = await getT();
  return (
    <div className="px-4 pt-16 text-center sm:px-6 lg:pt-32">
      <h1 className="font-serif text-6xl italic leading-none">{t(titleKey)}</h1>
      <p className="mt-6 font-serif text-2xl text-muted">{t("soon.title")}</p>
      <p className="mt-2 text-muted">{t("soon.text")}</p>
    </div>
  );
}
