import Link from "next/link";
import { db } from "@/lib/db";
import { itemSelect, toItem, type GalleryItem } from "@/lib/gallery";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { GalleryGrid } from "@/components/gallery-grid";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("search.title") };
}

const MAX_SCAN = 3000;
const MAX_RESULTS = 120;

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; view?: string }> }) {
  const { q: raw, view: rawView } = await searchParams;
  const q = (raw ?? "").trim().slice(0, 100);
  const view = rawView === "thumbs" ? "thumbs" : "flow";
  const [{ t }, user] = await Promise.all([getT(), getUser()]);

  let items: GalleryItem[] = [];
  if (q) {
    // SQLite LIKE faqat lotin harflarda katta-kichikni farqlamaydi (kirill va o'zbek harflarida farqlaydi),
    // shuning uchun qidiruv JavaScript tomonida toLocaleLowerCase bilan bajariladi.
    const needle = q.toLocaleLowerCase();
    const rows = await db.photo.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      take: MAX_SCAN,
      select: { ...itemSelect(user?.id), description: true },
    });
    items = rows
      .filter((r) => [r.title, r.description, r.user.name, r.user.username].some((v) => v.toLocaleLowerCase().includes(needle)))
      .slice(0, MAX_RESULTS)
      .map(toItem);
  }

  const href = (v: string) => `/search?${new URLSearchParams({ ...(q ? { q } : {}), ...(v === "flow" ? {} : { view: v }) })}`;
  const viewCls = (on: boolean) => `inline-flex items-center gap-1.5 ${on ? "text-fg" : "text-muted hover:text-fg"}`;

  return (
    <div className="px-4 pb-20 pt-14 sm:px-6 lg:pt-28">
      <h1 className="text-center font-serif text-6xl italic leading-none">{t("search.title")}</h1>
      <form action="/search" method="get" className="mx-auto mt-10 max-w-2xl">
        {view === "thumbs" && <input type="hidden" name="view" value="thumbs" />}
        <input name="q" defaultValue={q} placeholder={t("search.placeholder")} aria-label={t("search.title")} maxLength={100} autoFocus className="field !rounded !py-3 text-base" />
      </form>
      <div className="mx-auto mt-4 flex max-w-2xl gap-5 text-sm">
        <Link href={href("flow")} className={viewCls(view === "flow")}>
          <svg width="11" height="11" viewBox="0 0 10 10" aria-hidden><rect width="10" height="10" fill="currentColor" /></svg>
          {t("home.viewFlow")}
        </Link>
        <Link href={href("thumbs")} className={viewCls(view === "thumbs")}>
          <svg width="13" height="13" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
            <rect width="5" height="5" /><rect x="7" width="5" height="5" /><rect y="7" width="5" height="5" /><rect x="7" y="7" width="5" height="5" />
          </svg>
          {t("home.viewThumbs")}
        </Link>
      </div>
      {!q && <p className="mt-16 text-center font-serif text-3xl text-muted">{t("search.start")}</p>}
      {q && items.length === 0 && <p className="mt-16 text-center text-muted">{t("search.empty", { q })}</p>}
      {items.length > 0 && (
        <>
          <p className="mt-6 text-center text-sm text-muted">{t("search.results", { n: items.length })}</p>
          <div className="-mx-4 mt-6 sm:mx-0">
            <GalleryGrid key={`${q}|${view}`} initial={items} nextCursor={null} view={view} loggedIn={!!user} />
          </div>
        </>
      )}
    </div>
  );
}
