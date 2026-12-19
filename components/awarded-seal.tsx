import { FRAME, scallop } from "@/lib/seal-path";

// Mukofot muhri: ribbon + tishli metall rozetka + yozuv halqasi + markazda Korekutā ramkasi va yashil nuqta.
// Realistiklik SVG filtrlari bilan: bevel (feSpecular/DiffuseLighting), metall donadorligi, mato to'qimasi, soyalar.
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
  const rosette = scallop(60, 56, 46, l.lobes);
  return (
    <svg viewBox="0 0 120 160" className={`seal ${className}`} role="img" aria-label={l.word}>
      <defs>
        <linearGradient id={`${id}-m`} x1="0.1" y1="0" x2="0.9" y2="1">
          {l.metal.map((c, i) => <stop key={i} offset={STOPS[i]} stopColor={c} />)}
        </linearGradient>
        <linearGradient id={`${id}-mi`} x1="0.9" y1="0" x2="0.1" y2="1">
          {l.metal.map((c, i) => <stop key={i} offset={STOPS[i]} stopColor={c} />)}
        </linearGradient>
        <radialGradient id={`${id}-p`} cx="0.5" cy="0.36" r="0.78">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.6" />
          <stop offset="0.5" stopColor={l.metal[1]} />
          <stop offset="1" stopColor={l.metal[2]} />
        </radialGradient>
        {/* Satin ribbon: bir nechta yumshoq yorug'lik chizig'i */}
        <linearGradient id={`${id}-r`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#070707" />
          <stop offset="0.2" stopColor="#2e2e2e" />
          <stop offset="0.34" stopColor="#101010" />
          <stop offset="0.58" stopColor="#3a3a3a" />
          <stop offset="0.8" stopColor="#121212" />
          <stop offset="1" stopColor="#060606" />
        </linearGradient>
        <linearGradient id={`${id}-fold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.7" />
          <stop offset="0.35" stopColor="#000" stopOpacity="0.15" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <pattern id={`${id}-w`} width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
          <rect width="0.8" height="1.6" fill="#fff" fillOpacity="0.07" />
        </pattern>
        <radialGradient id={`${id}-g`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#b8ffe8" />
          <stop offset="0.45" stopColor="#16c995" />
          <stop offset="1" stopColor="#055f46" />
        </radialGradient>
        <linearGradient id={`${id}-s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-c`}><path d={rosette} /></clipPath>
        <path id={`${id}-t`} d="M60 24.5a31.5 31.5 0 1 1 -0.01 0" fill="none" />

        {/* Bevel: chetlari yorug'lik tushgan holda bo'rtib turadi (yorug'lik chap-yuqoridan) */}
        <filter id={`${id}-bv`} x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.15" result="b" />
          <feSpecularLighting in="b" surfaceScale="3.4" specularConstant="1.15" specularExponent="24" lightingColor="#ffffff" result="spec">
            <feDistantLight azimuth="225" elevation="46" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn" />
          <feDiffuseLighting in="b" surfaceScale="3.4" diffuseConstant="1" lightingColor="#ffffff" result="dif">
            <feDistantLight azimuth="225" elevation="68" />
          </feDiffuseLighting>
          <feComposite in="dif" in2="SourceAlpha" operator="in" result="difIn" />
          <feBlend in="SourceGraphic" in2="difIn" mode="multiply" result="sh" />
          <feComposite in="sh" in2="specIn" operator="arithmetic" k1="0" k2="1" k3="0.85" k4="0" />
        </filter>
        {/* Kichik bevel: yozuv, ramka va markaziy plastina uchun */}
        <filter id={`${id}-bs`} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="0.45" result="b" />
          <feSpecularLighting in="b" surfaceScale="1.6" specularConstant="0.9" specularExponent="18" lightingColor="#ffffff" result="spec">
            <feDistantLight azimuth="225" elevation="50" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn" />
          <feComposite in="SourceGraphic" in2="specIn" operator="arithmetic" k1="0" k2="1" k3="0.7" k4="0" />
        </filter>
        {/* Metall donadorligi: mayda noaniq tola */}
        <filter id={`${id}-gr`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6 0.55" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.55 -0.12" />
        </filter>
        <filter id={`${id}-sh`} x="-20%" y="-10%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2.6" stdDeviation="2.4" floodColor="#000" floodOpacity="0.42" />
        </filter>
        <filter id={`${id}-cs`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <clipPath id={`${id}-rl`}><path d="M38 88 25 151l15-8 11 11 7-68Z" /></clipPath>
        <clipPath id={`${id}-rr`}><path d="M82 88 95 151l-15-8-11 11-7-68Z" /></clipPath>
      </defs>

      {/* Ribbon: satin mato, to'qima, tikuv va rozetka tagiga kirgan joyda soya */}
      <g filter={`url(#${id}-sh)`}>
        <path d="M38 88 25 151l15-8 11 11 7-68Z" fill={`url(#${id}-r)`} />
        <path d="M82 88 95 151l-15-8-11 11-7-68Z" fill={`url(#${id}-r)`} />
      </g>
      {(["rl", "rr"] as const).map((c) => (
        <g key={c} clipPath={`url(#${id}-${c})`}>
          <rect x="20" y="80" width="80" height="80" fill={`url(#${id}-w)`} />
          <rect x="20" y="84" width="80" height="34" fill={`url(#${id}-fold)`} />
        </g>
      ))}
      <path d="M38 88 25 151l15-8 11 11 7-68Z" fill="none" stroke={l.ribbon} strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M82 88 95 151l-15-8-11 11-7-68Z" fill="none" stroke={l.ribbon} strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M41.6 94 32 143M78.4 94 88 143" stroke={l.ribbon} strokeWidth="0.55" strokeDasharray="1.6 1.2" strokeLinecap="round" opacity="0.9" />

      {/* Rozetka tushiradigan soya (ribbon ustiga) */}
      <ellipse cx="60" cy="104" rx="34" ry="7" fill="#000" opacity="0.45" filter={`url(#${id}-cs)`} />

      {/* Rozetka: bevel + metall + donadorlik */}
      <g filter={`url(#${id}-sh)`}>
        <g filter={`url(#${id}-bv)`}>
          <path d={rosette} fill={`url(#${id}-m)`} stroke={l.edge} strokeWidth="0.9" strokeLinejoin="round" />
        </g>
      </g>
      <g clipPath={`url(#${id}-c)`} style={{ mixBlendMode: "overlay" }}>
        <rect x="10" y="6" width="100" height="100" filter={`url(#${id}-gr)`} />
      </g>
      <circle cx="60" cy="56" r="40.5" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.7" />
      <g filter={`url(#${id}-bs)`}>
        <circle cx="60" cy="56" r="39" fill={`url(#${id}-mi)`} stroke={l.edge} strokeOpacity="0.55" strokeWidth="0.6" />
      </g>

      {/* Yozuv halqasi: o'yib yozilgan */}
      <g filter={`url(#${id}-bs)`}>
        <text fontSize="4.5" fontWeight="700" letterSpacing="0.6" fontFamily="Montserrat, system-ui, sans-serif" fill={l.ink}>
          <textPath href={`#${id}-t`} textLength="197" lengthAdjust="spacing">{ring}</textPath>
        </text>
      </g>
      <circle cx="60" cy="56" r="24.5" fill="none" stroke={l.ink} strokeOpacity="0.7" strokeWidth="0.9" strokeDasharray="0.1 2.6" strokeLinecap="round" />

      {/* Markaziy plastina: botiq, ramka o'yilgan, nuqta shisha linza kabi */}
      <g filter={`url(#${id}-bs)`}>
        <circle cx="60" cy="56" r="21" fill={`url(#${id}-p)`} stroke={l.edge} strokeWidth="0.8" />
      </g>
      <circle cx="60" cy="56" r="19.2" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.5" />
      <g transform="translate(60 53.5) scale(0.118) translate(-128 -128)">
        <g filter={`url(#${id}-bs)`}>
          <path d={FRAME} fill={l.ink} />
        </g>
        <circle cx="108" cy="128" r="38" fill="#000" opacity="0.25" transform="translate(4 6)" />
        <circle cx="108" cy="128" r="34" fill={`url(#${id}-g)`} stroke="#04583f" strokeWidth="5" />
        <ellipse cx="97" cy="115" rx="11" ry="7" fill="#fff" fillOpacity="0.75" transform="rotate(-30 97 115)" />
        <circle cx="118" cy="140" r="9" fill="#9bffe0" fillOpacity="0.35" />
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

// Mukofot o'zgarayotganda ko'rsatiladigan skelet: muhr siluyeti + yaltirab o'tuvchi chiziq + matn o'rinlari.
export function SealSkeleton({ className = "h-40 w-[7.5rem]" }: { className?: string }) {
  const rosette = scallop(60, 56, 46, 22);
  return (
    <div className="flex flex-col items-center gap-3" aria-hidden>
      <svg viewBox="0 0 120 160" className={className}>
        <defs>
          <clipPath id="seal-sk-c"><path d={rosette} /></clipPath>
          <linearGradient id="seal-sk-s" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g fill="var(--line)">
          <path d="M38 88 25 151l15-8 11 11 7-68Z" />
          <path d="M82 88 95 151l-15-8-11 11-7-68Z" />
          <path d={rosette} />
        </g>
        <circle cx="60" cy="56" r="30" fill="none" stroke="var(--bg)" strokeOpacity="0.55" strokeWidth="1.2" />
        <circle cx="60" cy="56" r="14" fill="var(--bg)" fillOpacity="0.5" />
        <g clipPath="url(#seal-sk-c)">
          <rect className="seal-shimmer" x="-30" y="0" width="30" height="130" fill="url(#seal-sk-s)" />
        </g>
      </svg>
      <div className="h-3 w-44 animate-pulse rounded bg-soft" />
      <div className="h-3 w-28 animate-pulse rounded bg-soft" />
    </div>
  );
}
