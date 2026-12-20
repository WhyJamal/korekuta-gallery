/* eslint-disable @next/next/no-img-element */
// Umumiy badgelar: mukofot (oltin) va holat (nashr / kutilmoqda / rad etilgan). Uslublar globals.css dagi .badge-* sinflarida.
export function AwardIcon({ className = "size-4", type = "gold" }: { className?: string; type?: string }) {
  const k = type === "silver" || type === "bronze" ? type : "gold";
  return <img src={`/awards/mini-${k}.webp`} width={64} height={64} alt="" aria-hidden draggable={false} className={`${className} object-contain`} />;
}

const AWARD_TONE: Record<string, string> = { gold: "badge-gold", silver: "badge-silver", bronze: "badge-bronze" };

export function AwardBadge({ type, label, className = "" }: { type: string; label: string; className?: string }) {
  return (
    <span className={`badge ${AWARD_TONE[type] ?? "badge-gold"} ${className}`}>
      <AwardIcon className="size-4" type={type} />
      {label}
    </span>
  );
}

export function StatusBadge({ status, label }: { status: string; label: string }) {
  const tone = status === "PUBLISHED" ? "badge-ok" : status === "REJECTED" ? "badge-no" : "badge-wait";
  return (
    <span className={`badge ${tone}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {label}
    </span>
  );
}

export function VoteBadges({ yes, no }: { yes: number; no: number }) {
  return (
    <span className="inline-flex gap-1.5">
      <span className="badge badge-ok" title="+">
        <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12 5 5 9-10" /></svg>
        {yes}
      </span>
      <span className="badge badge-no" title="−">
        <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        {no}
      </span>
    </span>
  );
}
