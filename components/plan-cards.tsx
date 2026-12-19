import Link from "next/link";
import { PLANS } from "@/lib/plans";
import { getT } from "@/lib/i18n/server";

export async function PlanCards() {
  const { t } = await getT();
  return (
    <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3 sm:gap-0 sm:rounded-3xl sm:bg-soft">
      {PLANS.map((p) => {
        const featured = p.id === "yearly";
        return (
          <div
            key={p.id}
            className={`relative flex flex-col items-center px-6 py-9 text-center ${
              featured ? "z-10 rounded-3xl bg-black py-12 text-white sm:-my-4" : "rounded-3xl bg-soft sm:rounded-none"
            }`}
          >
            {p.save && (
              <span
                className={`absolute -top-4 right-4 rounded-md px-3 py-1.5 text-center text-sm font-semibold leading-tight ${
                  featured ? "bg-[#e0115f] text-white" : "border border-[#e0115f] bg-bg text-[#e0115f]"
                }`}
              >
                {t("plan.save", { n: p.save })}
              </span>
            )}
            <h3 className="font-serif text-3xl">{t(`plan.${p.id}`)}</h3>
            <p className={`mt-1 text-[13px] ${featured ? "" : "text-muted"}`}>{t(`plan.${p.id}Note`)}</p>
            <p className="mt-4 font-serif text-5xl">
              {p.perMonth}
              <span className="text-base">{t("plan.perMonth")}</span>
            </p>
            <Link href="/register" className="btn btn-green mt-5">{t("plan.cta")}</Link>
            <p className="mt-3 text-[11px]">{t(p.billed, { price: p.total })}</p>
          </div>
        );
      })}
    </div>
  );
}
