/* eslint-disable @next/next/no-img-element */
import { serrated } from "@/lib/seal-path";
import { LoadingLabel } from "./loading-dots";

// Mukofot muhri: tayyor foto-realistik rasmlar (public/awards). Shaffof fonli webp, yorug va qorong'i rejimda ishlaydi.
// badge — lentali asosiy belgi, medallion — lentasiz dumaloq muhr (kartochka/profil uchun).
const LABEL: Record<string, string> = { gold: "AWARDED", silver: "CHOICE", bronze: "MENTION" };
const BADGE_SIZE: Record<string, [number, number]> = { gold: [480, 662], silver: [480, 663], bronze: [480, 663] };

export function AwardedSeal({ type = "gold", variant = "badge", className }: { type?: string; variant?: "badge" | "medallion"; className?: string }) {
  const k = type in LABEL ? type : "gold";
  const [w, h] = variant === "medallion" ? [256, 256] : BADGE_SIZE[k];
  const size = className ?? (variant === "badge" ? "h-40 w-auto" : "size-28");
  return (
    <img
      src={`/awards/${variant}-${k}.webp`}
      width={w}
      height={h}
      alt={LABEL[k]}
      draggable={false}
      decoding="async"
      className={`seal select-none ${size}`}
    />
  );
}

// Mukofot o'zgarayotganda ko'rsatiladigan skelet: muhr siluyeti + yaltirab o'tuvchi chiziq + matn o'rinlari.
export function SealSkeleton({ className = "h-40 w-[7.5rem]", label }: { className?: string; label?: string }) {
  const rosette = serrated(60, 56, 45.6, 42.8, 96);
  return (
    <div className="flex flex-col items-center gap-3" aria-hidden={label ? undefined : true}>
      <svg viewBox="0 0 120 160" aria-hidden className={className}>
        <defs>
          <clipPath id="seal-sk-c"><path d={rosette} /></clipPath>
          <linearGradient id="seal-sk-s" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g fill="var(--skel)">
          <path d="M38 88 58 92 46 158 22 146Z" />
          <path d="M82 88 62 92 74 158 98 146Z" />
          <path d={rosette} />
        </g>
        <circle cx="60" cy="56" r="30" fill="none" stroke="var(--panel)" strokeOpacity="0.7" strokeWidth="1.2" />
        <circle cx="60" cy="56" r="14" fill="var(--panel)" fillOpacity="0.6" />
        <g clipPath="url(#seal-sk-c)">
          <rect className="seal-shimmer" x="-30" y="0" width="30" height="130" fill="url(#seal-sk-s)" />
        </g>
      </svg>
      {label ? (
        <LoadingLabel label={label} className="text-[13px] text-muted" />
      ) : (
        <>
          <div className="h-3 w-44 animate-pulse rounded bg-skel" />
          <div className="h-3 w-28 animate-pulse rounded bg-skel" />
        </>
      )}
    </div>
  );
}
