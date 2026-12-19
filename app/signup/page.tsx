import { PlanCards } from "@/components/plan-cards";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("nav.signUp") };
}

export default async function SignupPage() {
  const { t } = await getT();
  return (
    <div className="px-4 pb-24 pt-14 sm:px-6 lg:pt-28">
      <h1 className="text-center font-serif text-6xl italic leading-tight">{t("plan.title")}</h1>
      <p className="mx-auto mt-6 max-w-2xl text-center text-[15px] leading-relaxed">{t("plan.lead")}</p>
      <div className="mt-20">
        <PlanCards />
      </div>
    </div>
  );
}
