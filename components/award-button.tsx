"use client";

import { ActionButton } from "./action-button";
import { useT } from "@/lib/i18n/client";

export function AwardButton({ id, awarded }: { id: string; awarded: boolean }) {
  const t = useT();
  return (
    <ActionButton url={`/api/photos/${id}/award`} method="PUT" body={{ awarded: !awarded }}>
      {awarded ? t("photo.unaward") : t("photo.award")}
    </ActionButton>
  );
}
