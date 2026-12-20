"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AwardedSeal, SealSkeleton } from "./awarded-seal";
import { useT } from "@/lib/i18n/client";

type Ctx = {
  type: string | null;
  pending: boolean;
  fresh: boolean;
  start: () => void;
  finish: (type: string | null) => void;
  fail: () => void;
};

const AwardCtx = createContext<Ctx | null>(null);

// Mukofot boshqaruvi va muhr bir-biridan uzoq joylashgan (alohida bloklar) — holatni shu yerda bo'lishamiz.
export function AwardProvider({ initial, children }: { initial: string | null; children: ReactNode }) {
  const [type, setType] = useState<string | null>(initial);
  const [pending, setPending] = useState(false);
  const [fresh, setFresh] = useState(false);

  // Server qiymati yangilansa (router.refresh / load) — moslashtiramiz.
  useEffect(() => {
    setType(initial);
  }, [initial]);

  const start = useCallback(() => setPending(true), []);
  const finish = useCallback((next: string | null) => {
    setType(next);
    setFresh(true);
    setPending(false);
  }, []);
  const fail = useCallback(() => setPending(false), []);

  const value = useMemo(() => ({ type, pending, fresh, start, finish, fail }), [type, pending, fresh, start, finish, fail]);
  return <AwardCtx.Provider value={value}>{children}</AwardCtx.Provider>;
}

export function useAwardState() {
  return useContext(AwardCtx);
}

// Muhr + izoh. O'zgarish paytida skelet, yangi muhr esa "bosilib" chiqadi.
export function AwardShowcase() {
  const ctx = useAwardState();
  const t = useT();
  if (!ctx) return null;
  const { type, pending, fresh } = ctx;
  if (pending) {
    return (
      <div className="mt-8" role="status" aria-live="polite">
        <SealSkeleton label={t("grid.loading")} />
      </div>
    );
  }
  if (!type) return null;
  return (
    <div key={type} className="mt-8 flex flex-col items-center gap-3">
      <div className={fresh ? "seal-stamp" : undefined}>
        <AwardedSeal type={type} />
      </div>
      <p className={`max-w-[16rem] text-sm ${fresh ? "badge-pop" : ""}`}>{t(`award.${type}Note`)}</p>
    </div>
  );
}
