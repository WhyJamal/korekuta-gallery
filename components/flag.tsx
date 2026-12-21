// SVG bayroq (flag-icons). Emoji bayroqlar Windows'da ko'rinmaydi.
export function Flag({ code, title, className = "" }: { code: string; title?: string; className?: string }) {
  if (!code) return null;
  return <span role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} title={title} className={`fi fi-${code.toLowerCase()} shrink-0 rounded-[2px] ${className}`} />;
}
