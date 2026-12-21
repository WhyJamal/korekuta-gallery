"use client";

import { useT } from "@/lib/i18n/client";

const NETWORKS = [
  ["Facebook", "https://www.facebook.com/sharer/sharer.php?u="],
  ["X", "https://twitter.com/intent/tweet?url="],
  ["Pinterest", "https://www.pinterest.com/pin/create/button/?url="],
] as const;

export function ShareLinks({ path, gallery = false }: { path: string; gallery?: boolean }) {
  const t = useT();
  const share = (base: string) => window.open(base + encodeURIComponent(location.origin + path), "_blank", "noopener,noreferrer,width=600,height=500");
  return (
    <div className={gallery ? "flex flex-col items-center gap-6 py-24" : "mt-10 flex flex-wrap items-center justify-center gap-4"}>
      <span>{t(gallery ? "share.gallery" : "share.title")}</span>
      <div className={gallery ? "flex gap-10 font-serif text-3xl" : "flex gap-4 text-sm font-semibold"}>
        {NETWORKS.map(([name, base]) => (
          <button key={name} type="button" onClick={() => share(base)} className="hover:text-accent">{name}</button>
        ))}
      </div>
    </div>
  );
}
