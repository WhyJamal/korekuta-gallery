import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  // Faqat o'zimiz yaratgan fayl nomlariga ruxsat (path traversal'dan himoya).
  if (!/^[a-z0-9]{10,40}(-t)?\.(jpg|webp)$/.test(name)) return new Response("Topilmadi", { status: 404 });
  try {
    const file = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": name.endsWith(".jpg") ? "image/jpeg" : "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Topilmadi", { status: 404 });
  }
}
