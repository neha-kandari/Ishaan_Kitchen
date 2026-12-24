import { getStore } from "@netlify/blobs";
import { env } from "../config/env.js";

// Netlify Blobs is supposed to auto-configure from context Netlify injects
// into the Function runtime, but that injection isn't reliable for
// CLI-deployed (non-Git-linked) functions — so fall back to explicit
// siteID/token config when provided, same as the migration script uses.
function galleryStore() {
  if (env.netlifyBlobsSiteId && env.netlifyBlobsToken) {
    return getStore({
      name: "gallery-images",
      siteID: env.netlifyBlobsSiteId,
      token: env.netlifyBlobsToken,
    });
  }
  return getStore("gallery-images");
}

export async function putGalleryBlob(
  key: string,
  data: Buffer,
  contentType: string
): Promise<void> {
  await galleryStore().set(key, new Blob([data]), { metadata: { contentType } });
}

export async function getGalleryBlob(
  key: string
): Promise<{ data: Buffer; contentType: string } | null> {
  const store = galleryStore();
  const entry = await store.getWithMetadata(key, { type: "arrayBuffer" });
  if (!entry) return null;
  const contentType = (entry.metadata?.contentType as string) ?? "application/octet-stream";
  return { data: Buffer.from(entry.data), contentType };
}

export async function deleteGalleryBlob(key: string): Promise<void> {
  await galleryStore().delete(key);
}
