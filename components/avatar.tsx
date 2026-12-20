/* eslint-disable @next/next/no-img-element */
import { avatarSrc } from "@/lib/profile";

// Avatar: rasm bo'lsa rasm, bo'lmasa ismning bosh harflari.
export function Avatar({ name, avatar, size = 40, className = "" }: { name: string; avatar?: string | null; size?: number; className?: string }) {
  const src = avatarSrc(avatar);
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
  const box = { width: size, height: size };
  if (src) return <img src={src} alt="" width={size} height={size} style={box} className={`shrink-0 rounded-full bg-soft object-cover ${className}`} />;
  return (
    <span aria-hidden style={{ ...box, fontSize: size * 0.38 }} className={`inline-flex shrink-0 items-center justify-center rounded-full border border-line bg-soft font-medium text-muted ${className}`}>
      {initials}
    </span>
  );
}
