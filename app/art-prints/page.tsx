import { ComingSoon } from "@/components/coming-soon";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("nav.artPrints") };
}

export default function Page() {
  return <ComingSoon titleKey="nav.artPrints" />;
}
