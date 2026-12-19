"use client";

import { signOut } from "next-auth/react";
import { useT } from "@/lib/i18n/client";

export function SignOutButton() {
  const t = useT();
  return (
    <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="block text-left text-[13px] leading-[1.3] text-muted hover:text-fg">
      {t("nav.logout")}
    </button>
  );
}
