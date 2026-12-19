import type { NextConfig } from "next";
import { blobBase } from "./lib/blob-base";

const base = blobBase();

const nextConfig: NextConfig = {
  serverExternalPackages: ["sharp"],
  // Blob ulangan bo'lsa, /media/* so'rovlari to'g'ridan-to'g'ri Blob'ga yo'naltiriladi (funksiya ishlamaydi).
  // Lokalda (token yo'q) /media/[name] route diskdan o'qiydi.
  async rewrites() {
    return base
      ? { beforeFiles: [{ source: "/media/:name", destination: `${base}/photos/:name` }], afterFiles: [], fallback: [] }
      : [];
  },
};

export default nextConfig;
