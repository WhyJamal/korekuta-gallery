import { CATEGORY_IDS } from "./constants";

export type Sort = "latest" | "popular";
export type View = "thumbs" | "flow";
export type Tab = "awarded" | "published" | "exhibitions";

export type GalleryState = {
  category: string | null;
  tab: Tab;
  sort: Sort;
  view: View;
  curator: string | null;
};

type RawParams = { c?: string; tab?: string; sort?: string; view?: string; g?: string };

// URL parametrlaridan galereya holatini o'qiydi. Noto'g'ri qiymatlar e'tiborsiz qoldiriladi.
// 1x.com kabi standart bo'lim: "Awarded" (mukofotlangan).
export function parseGalleryState(sp: RawParams): GalleryState {
  return {
    category: sp.c && CATEGORY_IDS.includes(sp.c) ? sp.c : null,
    tab: sp.tab === "published" ? "published" : sp.tab === "exhibitions" ? "exhibitions" : "awarded",
    sort: sp.sort === "popular" ? "popular" : "latest",
    view: sp.view === "thumbs" ? "thumbs" : "flow",
    curator: sp.g && /^[a-zA-Z0-9]{3,20}$/.test(sp.g) ? sp.g : null,
  };
}

// Joriy holatdan, `patch` bilan o'zgartirilgan yangi manzil yasaydi (standart qiymatlar URLga yozilmaydi).
export function galleryHref(state: GalleryState, patch: Partial<GalleryState> = {}) {
  const s = { ...state, ...patch };
  const q = new URLSearchParams();
  if (s.category) q.set("c", s.category);
  if (s.tab !== "awarded") q.set("tab", s.tab);
  if (s.sort !== "latest") q.set("sort", s.sort);
  if (s.view !== "flow") q.set("view", s.view);
  if (s.curator) q.set("g", s.curator);
  const str = q.toString();
  return str ? `/gallery?${str}` : "/gallery";
}
