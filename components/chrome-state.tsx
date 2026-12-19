"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

// Galereyada surat ochilganda chap panel yig'ilishi uchun umumiy holat (panel layoutda, galereya sahifada, shuning uchun context).
type Ctx = { photoOpen: boolean; setPhotoOpen: (v: boolean) => void };
const ChromeContext = createContext<Ctx>({ photoOpen: false, setPhotoOpen: () => {} });

export function ChromeProvider({ children }: { children: ReactNode }) {
  const [photoOpen, setPhotoOpen] = useState(false);
  const value = useMemo(() => ({ photoOpen, setPhotoOpen }), [photoOpen]);
  return <ChromeContext.Provider value={value}>{children}</ChromeContext.Provider>;
}

export const useChrome = () => useContext(ChromeContext);
