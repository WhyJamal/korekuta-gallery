"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { translate, type Locale, type Vars } from "./core";
import type { Dict } from "./dict";

type Ctx = { locale: Locale; t: (key: string, vars?: Vars) => string };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ locale, dict, children }: { locale: Locale; dict: Dict; children: ReactNode }) {
  // t har renderda qayta yaratilmasligi uchun memo ishlatamiz (useCallback/useEffect bog'liqliklari barqaror qoladi).
  const value = useMemo<Ctx>(() => ({ locale, t: (key, vars) => translate(dict, key, vars) }), [locale, dict]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("I18nProvider topilmadi");
  return ctx;
}

export const useT = () => useI18n().t;
