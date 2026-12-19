import { getT } from "@/lib/i18n/server";
import { StatusBadge } from "./badges";

export async function StatusLabel({ status }: { status: string }) {
  const { t } = await getT();
  return <StatusBadge status={status} label={t(`status.${status}`)} />;
}
