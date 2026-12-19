import { AwardIcon } from "./badges";

// Mukofotlangan suratlar belgisi (kichik rozetka). Hozircha hech qayerda ishlatilmaydi, kerak bo'lsa tayyor.
export function Medal({ className = "size-4", type = "gold", title }: { className?: string; type?: string; title?: string }) {
  return (
    <span className={className} role={title ? "img" : undefined} aria-label={title} title={title}>
      <AwardIcon className="size-full" type={type} />
    </span>
  );
}
