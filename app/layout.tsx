import "flag-icons/css/flag-icons.min.css";
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/libre-caslon-display/400.css";
// Libre Caslon Display kirill harflarni qo'llamaydi, shuning uchun rus tilida Cormorant ishlatiladi.
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Sidebar } from "@/components/sidebar";
import { TopBar } from "@/components/top-bar";
import { ChromeProvider } from "@/components/chrome-state";
import { Footer } from "@/components/footer";
import { NavProgress } from "@/components/nav-progress";
import { I18nProvider } from "@/lib/i18n/client";
import { dicts } from "@/lib/i18n/dict";
import { getLocale, getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return {
    title: { default: "Korekutā", template: "%s · Korekutā" },
    description: t("meta.description"),
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <I18nProvider locale={locale} dict={dicts[locale]}>
            <ChromeProvider>
              <Suspense fallback={null}>
                <NavProgress />
              </Suspense>
              <div className="relative flex min-h-dvh flex-col lg:flex-row">
                <Sidebar />
                <TopBar />
                <div className="flex min-w-0 flex-1 flex-col">
                  <main className="flex-1">{children}</main>
                  <Footer />
                </div>
              </div>
            </ChromeProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
