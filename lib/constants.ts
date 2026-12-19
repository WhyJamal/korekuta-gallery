// Janr nomlari endi lib/i18n/dict.ts da ("cat.<id>" kalitlari). Bu yerda faqat identifikatorlar.
export const CATEGORY_IDS_LIST = [
  "abstract",
  "animals",
  "architecture",
  "documentary",
  "landscape",
  "macro",
  "night",
  "portrait",
  "street",
  "still-life",
] as const;

export const CATEGORY_IDS = CATEGORY_IDS_LIST as unknown as [string, ...string[]];

// Mukofot turlari (1x.com dagi kabi bir nechta daraja). Yangi tur qo'shsangiz: shu yerga, dict.ts dagi "award.<tur>" kalitlariga
// va components/awarded-seal.tsx dagi ranglarga yozing.
export const AWARD_TYPES = ["gold", "silver", "bronze"] as const;
export type AwardType = (typeof AWARD_TYPES)[number];

export const ROLES = ["MEMBER", "CURATOR", "ADMIN"] as const;

export const MAX_UPLOAD_MB = 12;
export const MAX_PENDING_PER_USER = 10;
export const DEFAULT_VOTES_NEEDED = 3;
