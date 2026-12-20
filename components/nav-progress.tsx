"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Havola bosilishi bilan tepada yupqa chiziq yuradi: sahifa serverdan kelguncha "bosildi" degan darhol javob ko'rinadi.
export function NavProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const running = useRef(false);

  // Manzil o'zgardi: sahifa keldi, chiziq to'ladi va yo'qoladi.
  useEffect(() => {
    if (!running.current) return;
    running.current = false;
    window.clearInterval(timer.current);
    setWidth(100);
    const t = window.setTimeout(() => {
      setVisible(false);
      setWidth(0);
    }, 280);
    return () => window.clearTimeout(t);
  }, [pathname, search]);

  useEffect(() => {
    function start() {
      running.current = true;
      setVisible(true);
      setWidth(12);
      window.clearInterval(timer.current);
      let ticks = 0;
      timer.current = window.setInterval(() => {
        ticks++;
        setWidth((w) => w + (90 - w) * 0.07);
        if (ticks > 150) {
          // 15 soniyada ham kelmasa to'xtatamiz (xato yoki bekor qilingan o'tish).
          window.clearInterval(timer.current);
          running.current = false;
          setVisible(false);
        }
      }, 100);
    }
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || !a.href || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      start();
    }
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      window.clearInterval(timer.current);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5">
      <div className="h-full bg-accent transition-[width,opacity] duration-300 ease-out" style={{ width: `${width}%`, opacity: visible ? 1 : 0 }} />
    </div>
  );
}
