"use client";

import { ActionButton } from "./action-button";
import { useT } from "@/lib/i18n/client";

export function DeletePhoto({ id, redirectTo }: { id: string; redirectTo?: string }) {
  const t = useT();
  return (
    <ActionButton url={`/api/photos/${id}`} method="DELETE" confirmText={t("photo.deleteConfirm")} redirectTo={redirectTo}>
      {t("photo.delete")}
    </ActionButton>
  );
}
