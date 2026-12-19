import Link from "next/link";
import { GalleryControls } from "@/components/gallery-controls";
import { GalleryGrid } from "@/components/gallery-grid";
import { getPublished } from "@/lib/gallery";
import { galleryHref, parseGalleryState } from "@/lib/gallery-query";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("gallery.title") };
}

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ c?: string; tab?: string; sort?: string; view?: string; g?: string }> }) {
  const state = parseGalleryState(await searchParams);
  const [{ t }, user] = await Promise.all([getT(), getUser()]);
  const exhibitions = state.tab === "exhibitions";
  const awarded = state.tab === "awarded";
  const { items, nextCursor } = exhibitions
    ? { items: [], nextCursor: null }
    : await getPublished({ category: state.category, awarded, curator: state.curator, sort: state.sort, viewerId: user?.id });
  const gridKey = [state.category, state.tab, state.sort, state.view, state.curator].join("|");

  return (
    <>
      <GalleryControls state={state} />
      <div className="px-0 pb-16 pt-8 sm:px-3">
        {items.length ? (
          <GalleryGrid
            key={gridKey}
            initial={items}
            nextCursor={nextCursor}
            category={state.category}
            awarded={awarded}
            curator={state.curator}
            sort={state.sort}
            view={state.view}
            loggedIn={!!user}
          />
        ) : (
          <div className="mx-auto max-w-md py-20 text-center">
            <p className="font-serif text-3xl">
              {exhibitions ? t("home.emptyExhibitionsTitle") : awarded ? t("home.emptyAwardedTitle") : t("home.emptyTitle")}
            </p>
            <p className="mt-2 text-muted">
              {exhibitions ? t("home.emptyExhibitionsText") : awarded ? t("home.emptyAwardedText") : t("home.emptyText")}
            </p>
            {awarded && (
              <Link href={galleryHref(state, { tab: "published" })} className="btn btn-ghost mt-6">{t("home.tabPublished")}</Link>
            )}
            {!awarded && !exhibitions && <Link href="/upload" className="btn btn-primary mt-6">{t("home.uploadCta")}</Link>}
          </div>
        )}
      </div>
    </>
  );
}
