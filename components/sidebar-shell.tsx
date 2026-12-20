"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "./logo";
import { useChrome } from "./chrome-state";
import { useT } from "@/lib/i18n/client";

const Burger = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden>
    <path d="M4 8h16M4 12h16M4 16h16" />
  </svg>
);

const wide = () => window.matchMedia("(min-width: 1024px)").matches;

// Keng ekranda chap panel. Galereyada surat ochilganda (Flow) panel yo'qoladi: faqat ekranga
// qotirilgan menyu belgisi qoladi. Belgi ustiga kursor olib borilsa, xuddi o'sha panel chapdan silliq siljib chiqadi.
// Tor ekranda: suzuvchi MENU tugmasi va to'liq ekranli menyu.
export function SidebarShell({ children }: { children: ReactNode }) {
  const t = useT();
  const pathname = usePathname();
  const { photoOpen } = useChrome();
  const collapsed = photoOpen;
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname, collapsed]);
  // Yig'ilgan panel ochiq bo'lsa, tashqariga bosilganda yopiladi (sensorli ekranlarda mouseleave bo'lmaydi).
  useEffect(() => {
    if (!open || !collapsed) return;
    const onDown = (e: PointerEvent) => {
      if (!wide()) return;
      const el = e.target as Element;
      if (el.closest?.("aside") || el.closest?.("[data-sidebar-trigger]")) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, collapsed]);
  // Telefonda menyu ochiq bo'lganda orqadagi sahifa skroll qilinmaydi.
  useEffect(() => {
    if (!open || wide()) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [open]);

  // Yig'ilgan holatda panel ekrandan tashqarida turadi (chapga surilgan) va ochilganda silliq kirib keladi.
  const aside = collapsed
    ? `lg:fixed lg:left-0 lg:top-0 lg:z-30 lg:h-dvh lg:w-[15.1rem] lg:overflow-y-auto lg:border-0 lg:border-r lg:bg-bg lg:transition-[translate,visibility] lg:duration-500 lg:ease-[cubic-bezier(0.22,1,0.36,1)] ${
        open ? "lg:visible lg:translate-x-0" : "lg:invisible lg:-translate-x-full"
      }`
    : "lg:sticky lg:top-0 lg:h-dvh lg:w-[15.1rem] lg:shrink-0 lg:overflow-y-auto lg:border-b-0";

  return (
    <div className="contents" onMouseLeave={() => collapsed && wide() && setOpen(false)}>
      {/* Logo kompyuterda ham, telefonda ham doim shu joyda turadi (fonsiz): panel/menyu uning orqasidan kirib-chiqadi. Telefonda menyu yopiq bo'lsa kichik, ochilganda kattalashadi. */}
      <Link href="/" aria-label={t("nav.home")} className={`fixed left-6 z-[55] flex h-6 items-center text-fg transition-[top] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:top-8 lg:z-40 lg:inline-block lg:h-auto lg:transition-none ${open ? "top-7" : "top-4"}`}>
        <Logo className={`w-auto transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:h-7 ${open ? "h-6" : "h-3.5"}`} />
      </Link>
      {collapsed && (
        <button
          type="button"
          onMouseEnter={() => wide() && setOpen(true)}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          aria-label={t("nav.menu")}
          aria-expanded={open}
          aria-controls="site-nav"
          data-sidebar-trigger
          className={`fixed left-8 top-[4.75rem] z-20 hidden size-14 place-items-center text-fg transition-opacity duration-300 lg:grid ${open ? "opacity-0" : "opacity-100"}`}
        >
          <Burger />
        </button>
      )}
      {collapsed && !open && (
        <div aria-hidden onMouseEnter={() => wide() && setOpen(true)} className="fixed inset-y-0 left-0 z-10 hidden w-2 lg:block" />
      )}
      <aside
        data-lenis-prevent
        data-collapsed={collapsed}
        data-open={open}
        className={`border-line ${aside}`}
      >
        {/* Telefonda yuqori panel (logo qatori) yo'q: faqat suzuvchi MENU tugmasi qoladi. */}
        <div className="hidden lg:block lg:px-6 lg:pb-5 lg:pt-8">
          <Link href="/" aria-label={t("nav.home")} className="inline-block text-fg lg:invisible" >
            <Logo className="h-6 w-auto lg:h-7" />
          </Link>
        </div>
        {/* Telefonda: pastki o'ngdagi suzuvchi MENU tugmasi (1x.com mobil ko'rinishi) va u ochadigan to'liq ekranli menyu. */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="site-nav"
          className="fixed bottom-10 right-4 z-[60] rounded-2xl bg-black/40 px-6 py-4 text-[15px] uppercase tracking-wide text-white backdrop-blur-md transition-transform duration-200 active:scale-95 lg:hidden"
        >
          {open ? t("flow.close") : t("nav.menu")}
        </button>
        <div
          id="site-nav"
          data-open={open}
          inert={!open && collapsed ? true : undefined}
          className={`fixed inset-0 z-50 overflow-y-auto bg-bg px-6 pb-28 pt-20 transition-[clip-path,visibility] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] lg:visible lg:static lg:z-auto lg:translate-y-0 lg:overflow-visible lg:bg-transparent lg:px-6 lg:pb-8 lg:pt-0 lg:transition-none lg:[clip-path:none] ${
            open
              ? "visible [clip-path:circle(150vmax_at_calc(100%-3.75rem)_calc(100%-4.25rem))]"
              : "invisible [clip-path:circle(0px_at_calc(100%-3.75rem)_calc(100%-4.25rem))]"
          }`}
        >
          {children}
        </div>
      </aside>
    </div>
  );
}