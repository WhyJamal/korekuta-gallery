import { FRAME, scallop } from "@/lib/seal-path";

// Mukofot muhri: ribbon + tishli metall rozetka + yozuv halqasi + markazda Korekutā ramkasi va yashil nuqta.
// Tur (gold / silver / bronze) metall rangini, tishlar sonini, yozuvni va pastdagi kvadrat belgilar sonini o'zgartiradi.
type Look = { metal: string[]; edge: string; ink: string; word: string; lobes: number; pips: number; ribbon: string };

const LOOK: Record<string, Look> = {
  gold: { metal: ["#fff4c2", "#f2cf62", "#b98512", "#f6dc85", "#9c6c0a"], edge: "#7a5400", ink: "#5b3f00", word: "AWARDED", lobes: 28, pips: 3, ribbon: "#e9c552" },
  silver: { metal: ["#ffffff", "#dfe4e9", "#9aa3ad", "#eef1f4", "#7d8791"], edge: "#5f6872", ink: "#3b434b", word: "CHOICE", lobes: 22, pips: 2, ribbon: "#c9d0d7" },
  bronze: { metal: ["#ffe2c2", "#e0a165", "#a45f27", "#efb98a", "#7e4518"], edge: "#64370f", ink: "#47260a", word: "MENTION", lobes: 16, pips: 1, ribbon: "#d99a5b" },
};

const STOPS = [0, 0.28, 0.52, 0.76, 1];

export function AwardedSeal({ type = "gold", className = "h-40 w-[7.5rem]" }: { type?: string; className?: string }) {
  const k = type in LOOK ? type : "gold";
  const l = LOOK[k];
  const id = `seal-${k}`;
  const ring = `${l.word} · KOREKUTĀ · ${l.word} · KOREKUTĀ · `;
  return (
    <svg viewBox="0 0 120 160" className={`seal ${className}`} role="img" aria-label={l.word}>
      <defs>
        <linearGradient id={`${id}-m`} x1="0.1" y1="0" x2="0.9" y2="1">
          {l.metal.map((c, i) => <stop key={i} offset={STOPS[i]} stopColor={c} />)}
        </linearGradient>
        <linearGradient id={`${id}-mi`} x1="0.9" y1="0" x2="0.1" y2="1">
          {l.metal.map((c, i) => <stop key={i} offset={STOPS[i]} stopColor={c} />)}
        </linearGradient>
        <radialGradient id={`${id}-p`} cx="0.5" cy="0.38" r="0.75">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.55" stopColor={l.metal[1]} />
          <stop offset="1" stopColor={l.metal[2]} />
        </radialGradient>
        <linearGradient id={`${id}-r`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0d0d0d" />
          <stop offset="0.5" stopColor="#262626" />
          <stop offset="1" stopColor="#0d0d0d" />
        </linearGradient>
        <radialGradient id={`${id}-g`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#9bffe0" />
          <stop offset="0.5" stopColor="#16c995" />
          <stop offset="1" stopColor="#07795a" />
        </radialGradient>
        <linearGradient id={`${id}-s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-c`}><path d={scallop(60, 56, 46, l.lobes)} /></clipPath>
        <path id={`${id}-t`} d="M60 24.5a31.5 31.5 0 1 1 -0.01 0" fill="none" />
        <filter id={`${id}-sh`} x="-20%" y="-10%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2.4" stdDeviation="2.2" floodColor="#000" floodOpacity="0.38" />
        </filter>
      </defs>

      {/* Ribbon: to'q mato, chetida va o'rtasida metall chiziq, uchi V shaklida kesilgan */}
      <g filter={`url(#${id}-sh)`}>
        <path d="M38 88 25 151l15-8 11 11 7-68Z" fill={`url(#${id}-r)`} stroke={l.ribbon} strokeWidth="0.9" strokeLinejoin="round" />
        <path d="M82 88 95 151l-15-8-11 11-7-68Z" fill={`url(#${id}-r)`} stroke={l.ribbon} strokeWidth="0.9" strokeLinejoin="round" />
        <path d="M41 96 31 146M79 96 89 146" stroke={l.ribbon} strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
      </g>

      {/* Rozetka */}
      <g filter={`url(#${id}-sh)`}>
        <path d={scallop(60, 56, 46, l.lobes)} fill={`url(#${id}-m)`} stroke={l.edge} strokeWidth="0.9" strokeLinejoin="round" />
      </g>
      <circle cx="60" cy="56" r="40.5" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.7" />
      <circle cx="60" cy="56" r="39" fill={`url(#${id}-mi)`} stroke={l.edge} strokeOpacity="0.55" strokeWidth="0.6" />

      {/* Yozuv halqasi (o'yib yozilgan ko'rinish: tagida och soya) */}
      <text fontSize="4.5" fontWeight="700" letterSpacing="0.6" fontFamily="Montserrat, system-ui, sans-serif" fill="#fff" fillOpacity="0.6" transform="translate(0 0.45)">
        <textPath href={`#${id}-t`} textLength="197" lengthAdjust="spacing">{ring}</textPath>
      </text>
      <text fontSize="4.5" fontWeight="700" letterSpacing="0.6" fontFamily="Montserrat, system-ui, sans-serif" fill={l.ink}>
        <textPath href={`#${id}-t`} textLength="197" lengthAdjust="spacing">{ring}</textPath>
      </text>
      <circle cx="60" cy="56" r="24.5" fill="none" stroke={l.ink} strokeOpacity="0.7" strokeWidth="0.9" strokeDasharray="0.1 2.6" strokeLinecap="round" />

      {/* Markaziy plastina: ramka va nuqta */}
      <circle cx="60" cy="56" r="21" fill={`url(#${id}-p)`} stroke={l.edge} strokeWidth="0.8" />
      <circle cx="60" cy="56" r="19.2" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.5" />
      <g transform="translate(60 53.5) scale(0.118) translate(-128 -128)">
        <path d={FRAME} fill="#fff" fillOpacity="0.55" transform="translate(5 6)" />
        <path d={FRAME} fill={l.ink} />
        <circle cx="108" cy="128" r="34" fill={`url(#${id}-g)`} stroke="#04583f" strokeWidth="5" />
        <ellipse cx="97" cy="115" rx="11" ry="7" fill="#fff" fillOpacity="0.7" transform="rotate(-30 97 115)" />
      </g>
      {Array.from({ length: l.pips }, (_, i) => (
        <rect key={i} x={60 - (l.pips * 4.6 - 1.6) / 2 + i * 4.6} y="66.2" width="3" height="3" fill={l.ink} />
      ))}

      {/* Yaltirash: ochilganda bir marta, ustiga kursor olib borilganda yana o'tadi */}
      <g clipPath={`url(#${id}-c)`} style={{ pointerEvents: "none" }}>
        <rect className="seal-sheen" x="-30" y="0" width="26" height="130" fill={`url(#${id}-s)`} />
      </g>
    </svg>
  );
}
