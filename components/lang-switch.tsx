"use client";

import { useRouter } from "next/navigation";
import { LANG_COOKIE, LOCALES, LOCALE_NAMES, isLocale } from "@/lib/i18n/core";
import { useI18n } from "@/lib/i18n/client";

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
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z" />
      </svg>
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
