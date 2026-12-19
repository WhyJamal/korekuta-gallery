import Link from "next/link";
import { SortMenu } from "./sort-menu";
import { CATEGORY_IDS_LIST } from "@/lib/constants";
import { galleryHref, type GalleryState } from "@/lib/gallery-query";
import { getT } from "@/lib/i18n/server";

// 1x.com galereyasi: sarlavha, kurator galereyalari qutisi, bo'limlar, saralash menyusi va Flow/Thumbs.
export async function GalleryControls({ state }: { state: GalleryState }) {
  const { t } = await getT();

  const tab = (id: GalleryState["tab"], label: string) => {
    const active = state.tab === id;
    return (
      <Link
        href={galleryHref(state, { tab: id })}
        aria-current={active ? "page" : undefined}
        className={`border-b pb-1 ${active ? "border-fg text-fg" : "border-transparent text-fg/80 hover:text-fg"}`}
      >
        {label}
      </Link>
    );
  };

  const sortLabel = state.category ? t(`cat.${state.category}`) : state.sort === "popular" ? t("home.sortPopular") : t("home.sortLatest");
  const menu = [
    { label: t("home.sortLatest"), href: galleryHref(state, { sort: "latest", category: null }), active: !state.category && state.sort === "latest" },
    { label: t("home.sortPopular"), href: galleryHref(state, { sort: "popular", category: null }), active: !state.category && state.sort === "popular" },
    ...CATEGORY_IDS_LIST.map((id) => ({ label: t(`cat.${id}`), href: galleryHref(state, { category: id }), active: state.category === id })),
  ];

  const viewCls = (on: boolean) => `inline-flex items-center gap-1.5 ${on ? "text-fg" : "text-muted hover:text-fg"}`;

  return (
    <div className="px-4 pt-10 text-center sm:px-6 lg:pt-24">
      <h1 className="font-serif text-6xl italic leading-none">{t("gallery.title")}</h1>
      <div className="mt-8 flex justify-center gap-6 text-[15px]">
        {tab("awarded", t("home.tabAwarded"))}
        {tab("published", t("home.tabPublished"))}
        {tab("exhibitions", t("home.tabExhibitions"))}
      </div>
      {state.tab !== "exhibitions" && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-sm">
          <SortMenu label={sortLabel} items={menu} />
          <div role="group" aria-label={t("home.viewLabel")} className="flex items-center gap-5">
            <Link href={galleryHref(state, { view: "flow" })} aria-current={state.view === "flow" ? "true" : undefined} className={viewCls(state.view === "flow")}>
              <svg width="11" height="11" viewBox="0 0 10 10" aria-hidden><rect width="10" height="10" fill="currentColor" /></svg>
              {t("home.viewFlow")}
            </Link>
            <Link href={galleryHref(state, { view: "thumbs" })} aria-current={state.view === "thumbs" ? "true" : undefined} className={viewCls(state.view === "thumbs")}>
              <svg width="13" height="13" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
                <rect width="5" height="5" /><rect x="7" width="5" height="5" /><rect y="7" width="5" height="5" /><rect x="7" y="7" width="5" height="5" />
              </svg>
              {t("home.viewThumbs")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
