// Vercel Blob ommaviy manzili (https://<storeId>.public.blob.vercel-storage.com).
// Tartib: BLOB_PUBLIC_URL, BLOB_STORE_ID (store_ prefiksi olib tashlanadi), BLOB_READ_WRITE_TOKEN ichidagi store ID.
export function blobBase(): string | null {
  const explicit = process.env.BLOB_PUBLIC_URL?.trim().replace(/\/$/, "");
  if (explicit) return explicit;
  const fromId = process.env.BLOB_STORE_ID?.trim();
  const fromToken = process.env.BLOB_READ_WRITE_TOKEN?.split("_")[3];
  const id = (fromId || fromToken || "").replace(/^store_/, "").toLowerCase();
  return id ? `https://${id}.public.blob.vercel-storage.com` : null;
}
