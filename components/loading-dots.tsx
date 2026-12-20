// Oddiy "Yuklanmoqda..." yozuvi: oxiridagi uchta nuqta (klaviaturadagi kabi) birin-ketin yonadi (.ld-dot, globals.css).
export function LoadingLabel({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span className={className}>
      {label}
      <span aria-hidden>
        <span className="ld-dot">.</span>
        <span className="ld-dot">.</span>
        <span className="ld-dot">.</span>
      </span>
    </span>
  );
}
