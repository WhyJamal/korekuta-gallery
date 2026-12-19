import Link from "next/link";
import { CATEGORY_IDS_LIST } from "@/lib/constants";
import { galleryHref, type GalleryState } from "@/lib/gallery-query";
import { getT } from "@/lib/i18n/server";

export async function CategoryNav({ state }: { state: GalleryState }) {
  const { t } = await getT();
  const base = "shrink-0 py-1";
  const on = "text-fg underline decoration-accent decoration-2 underline-offset-[10px]";
  const off = "text-muted hover:text-fg";
  return (
    <nav aria-label={t("cat.nav")} className="flex gap-6 overflow-x-auto text-sm">
      <Link href={galleryHref(state, { category: null })} className={`${base} ${state.category ? off : on}`}>{t("cat.all")}</Link>
      {CATEGORY_IDS_LIST.map((id) => (
        <Link key={id} href={galleryHref(state, { category: id })} className={`${base} ${state.category === id ? on : off}`}>
          {t(`cat.${id}`)}
        </Link>
      ))}
    </nav>
  );
}
