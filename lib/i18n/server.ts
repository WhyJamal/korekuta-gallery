import { cookies } from "next/headers";
import { dicts } from "./dict";
import { DEFAULT_LOCALE, isLocale, LANG_COOKIE, translate, type Locale, type Vars } from "./core";

export function hasKey(key: string) {
  return Object.prototype.hasOwnProperty.call(dicts.uz, key);
}

export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LANG_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export async function getT() {
  const locale = await getLocale();
  const dict = dicts[locale];
  return {
    locale,
    t: (key: string, vars?: Vars) => translate(dict, key, vars),
  };
}
