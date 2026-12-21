"use client";

import { useRouter } from "next/navigation";
import { LANG_COOKIE, LOCALES, LOCALE_NAMES, isLocale, type Locale } from "@/lib/i18n/core";
import { useI18n } from "@/lib/i18n/client";
import { Flag } from "./flag";

const FLAGS: Record<Locale, string> = { uz: "UZ", en: "GB", ru: "RU" };

// 1x.com dagi kabi: "Members" ostida til tanlagich (ochiladigan ro'yxat).
export function LangSwitch() {
  const router = useRouter();
  const { locale, t } = useI18n();

  function choose(value: string) {
    if (!isLocale(value) || value === locale) return;
    document.cookie = `${LANG_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  return (
    <label className="flex items-center gap-1.5 text-[13px]">
      <span className="sr-only">{t("nav.language")}</span>
      <Flag code={FLAGS[locale]} />
      <select
        value={locale}
        onChange={(e) => choose(e.target.value)}
        className="cursor-pointer bg-transparent py-1 pr-1 text-fg focus-visible:outline-offset-2"
      >
        {LOCALES.map((l) => (
          <option key={l} value={l} lang={l} className="bg-bg text-fg">
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}