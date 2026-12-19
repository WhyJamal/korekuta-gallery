import { getT } from "@/lib/i18n/server";

export async function Footer() {
  const { t } = await getT();
  return (
    <footer className="border-t border-line px-4 py-6 text-sm text-muted sm:px-6">
      <div className="flex flex-wrap justify-between gap-2">
        <span>{t("footer.tagline")}</span>
        <span>© {new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
