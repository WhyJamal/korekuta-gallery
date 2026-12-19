"use client";

import { useRouter } from "next/navigation";

// "Korekutā Community Galleries: <kurator>" qutisi. Ichida ko'rinmas <select> bor, shuning uchun klaviatura va ekran o'qigichlarda ishlaydi.
export function CuratorSelect({ prefix, options, value }: { prefix: string; options: { label: string; href: string }[]; value: string }) {
  const router = useRouter();
  const current = options.find((o) => o.href === value) ?? options[0];
  return (
    <div className="relative mx-auto mt-8 w-full max-w-[21.5rem] border border-line bg-bg px-3 py-3 text-center text-[15px]">
      <span>{prefix}: {current.label}</span>
      <select
        aria-label={prefix}
        value={current.href}
        onChange={(e) => router.push(e.target.value)}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      >
        {options.map((o) => (
          <option key={o.href} value={o.href}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
