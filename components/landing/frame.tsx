import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

// Haqiqiy galereya ramkasi, faqat CSS bilan:
// - yog'och profil: to'rt bo'lak 45° (mitra) burchakda tutashadi, har birining ichida yorug'lik tushish tomoniga
//   qarab o'zgaradigan profil gradienti va yog'och tolasi (SVG shovqin, uzunlik bo'ylab cho'zilgan)
// - passe-partout: qog'oz teksturasi, ramka labining soyasi va 45° qiya kesilgan oyna cheti (yuqori va chap tomon
//   qorong'i, past va o'ng tomon yorqin, chunki yorug'lik tepadan keladi)
// - shisha: diagonal yaltiroq chiziq (--gx o'zgaruvchisi bilan kursorga qarab siljiydi)
// - devorga tushadigan qatlamli soya (tegib turgan tor soya + uzoq yumshoq soya)
const svg = (w: number, h: number, body: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${body}</svg>`)}")`;
const grain = (w: number, h: number, fx: string, seed: number) =>
  svg(w, h, `<filter id='g'><feTurbulence type='fractalNoise' baseFrequency='${fx}' numOctaves='3' seed='${seed}'/><feColorMatrix values='0 0 0 0 .16 0 0 0 0 .08 0 0 0 0 .03 1.9 0 0 0 -.6'/></filter><rect width='100%' height='100%' filter='url(#g)'/>`);
const GRAIN_H = grain(640, 64, "0.003 0.45", 7);
const GRAIN_V = grain(64, 640, "0.45 0.003", 11);
const PAPER = svg(220, 220, `<filter id='p'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' seed='4'/><feColorMatrix values='0 0 0 0 .3 0 0 0 0 .27 0 0 0 0 .22 .5 0 0 0 -.08'/></filter><rect width='100%' height='100%' filter='url(#p)'/>`);

// Profil: tashqi qirrada yorqin faska, tekis yuz, ichki pog'ona va qorong'i "ko'rish qirrasi".
const PROFILE = "#b58a5c 0%, #98693f 7%, #7d5532 24%, #8c633a 42%, #6e4a2b 64%, #4d3118 86%, #1d0f06 100%";
const WALL_SHADOW = "0 1px 2px rgba(0,0,0,.65), 0 10px 18px -4px rgba(0,0,0,.55), 0 34px 60px -14px rgba(0,0,0,.6), 0 80px 110px -30px rgba(0,0,0,.55)";
const WALL_SHADOW_SOFT = "0 1px 2px rgba(0,0,0,.6), 0 8px 14px -4px rgba(0,0,0,.5), 0 22px 36px -12px rgba(0,0,0,.5)";
const GLOSS = "linear-gradient(112deg, transparent 18%, rgba(255,255,255,.10) 34%, rgba(255,255,255,.03) 46%, transparent 56%)";

type Side = "top" | "right" | "bottom" | "left";
const PIECES: Record<Side, { css: CSSProperties; dir: string; shade: number; grain: string; size: string }> = {
  top: { css: { left: 0, right: 0, top: 0, height: "var(--fw)", clipPath: "polygon(0 0, 100% 0, calc(100% - var(--fw)) 100%, var(--fw) 100%)" }, dir: "to bottom", shade: 0, grain: GRAIN_H, size: "640px 64px" },
  left: { css: { left: 0, top: 0, bottom: 0, width: "var(--fw)", clipPath: "polygon(0 0, 100% var(--fw), 100% calc(100% - var(--fw)), 0 100%)" }, dir: "to right", shade: 0.14, grain: GRAIN_V, size: "64px 640px" },
  right: { css: { right: 0, top: 0, bottom: 0, width: "var(--fw)", clipPath: "polygon(0 var(--fw), 100% 0, 100% 100%, 0 calc(100% - var(--fw)))" }, dir: "to left", shade: 0.4, grain: GRAIN_V, size: "64px 640px" },
  bottom: { css: { left: 0, right: 0, bottom: 0, height: "var(--fw)", clipPath: "polygon(var(--fw) 0, calc(100% - var(--fw)) 0, 100% 100%, 0 100%)" }, dir: "to top", shade: 0.52, grain: GRAIN_H, size: "640px 64px" },
};

function Piece({ side }: { side: Side }) {
  const p = PIECES[side];
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute"
      style={{
        ...p.css,
        backgroundImage: `${p.grain}, linear-gradient(rgba(0,0,0,${p.shade}), rgba(0,0,0,${p.shade})), linear-gradient(${p.dir}, ${PROFILE})`,
        backgroundSize: `${p.size}, auto, auto`,
        backgroundBlendMode: "multiply, normal, normal",
      }}
    />
  );
}

type Props = HTMLAttributes<HTMLDivElement> & { children: ReactNode; fw?: string; pad?: string; bevel?: number; soft?: boolean };

export function Framed({ children, fw = "clamp(14px, 2.4vmin, 24px)", pad = "clamp(16px, 3.4vmin, 34px)", bevel = 3, soft = false, className = "", style, ...rest }: Props) {
  return (
    <div {...rest} className={`relative ${className}`} style={{ ["--fw" as string]: fw, padding: "var(--fw)", boxShadow: soft ? WALL_SHADOW_SOFT : WALL_SHADOW, ...style } as CSSProperties}>
      {(["top", "left", "right", "bottom"] as Side[]).map((s) => (
        <Piece key={s} side={s} />
      ))}
      {/* Passe-partout */}
      <div
        className="relative"
        style={{
          padding: pad,
          backgroundImage: `${PAPER}, linear-gradient(135deg, rgba(255,255,255,.4), rgba(0,0,0,.05))`,
          backgroundColor: "#e9e5db",
          backgroundBlendMode: "multiply, normal",
          boxShadow: "inset 3px 4px 9px rgba(0,0,0,.4), inset 0 0 0 1px rgba(0,0,0,.35)",
        }}
      >
        {/* 45° qiya kesilgan oyna cheti */}
        <div className="relative" style={{ border: `${bevel}px solid`, borderColor: "#cfc9bc #f1eee6 #fdfcf8 #ded9cd" }}>
          {children}
          {/* Passe-partout qalinligi suratga tushiradigan soya */}
          <span aria-hidden className="pointer-events-none absolute inset-0" style={{ boxShadow: "inset 3px 4px 10px rgba(0,0,0,.5)" }} />
        </div>
      </div>
      {/* Shisha */}
      <span
        aria-hidden
        className="pointer-events-none absolute"
        style={{ inset: "var(--fw)", background: GLOSS, backgroundSize: "220% 100%", backgroundPosition: "calc(var(--gx, 40) * 1%) 0" }}
      />
    </div>
  );
}
