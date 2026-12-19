// A'zolik tariflari ko'rinishi uchun ma'lumot. Diqqat: to'lov tizimi ulanmagan, "PRO" tugmalari hozircha oddiy ro'yxatdan o'tishga olib boradi.
export const PLANS = [
  { id: "monthly", perMonth: "$9.99", total: "$9.99", billed: "plan.billedMonthly", save: null },
  { id: "yearly", perMonth: "$5.99", total: "$71.88", billed: "plan.billedYearly", save: 40 },
  { id: "quarterly", perMonth: "$7.99", total: "$23.97", billed: "plan.billedQuarterly", save: 20 },
] as const;
