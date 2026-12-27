// Server-only: reads the gallery photo list from Cloudinary.
import { cacheLife, cacheTag } from "next/cache";
import { GALLERY_TAG, isCategory, type GalleryPhoto } from "./gallery-shared";

export const cloudName = process.env.CLOUDINARY_CLOUD_NAME ?? "";

type CloudinaryResource = {
  public_id: string;
  width: number;
  height: number;
  created_at: string;
  context?: { custom?: Record<string, string> };
};

/**
 * All gallery photos, newest first. Cached, and refreshed straight away
 * whenever a photo is uploaded or deleted from the admin page.
 */
export async function getGalleryPhotos(): Promise<GalleryPhoto[]> {
  "use cache";
  cacheTag("gallery");
  cacheLife("minutes"); // also picks up photos changed directly in the Cloudinary console within about a minute

  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !key || !secret) return [];

  const photos: GalleryPhoto[] = [];
  let cursor: string | undefined;
  do {
    const url = new URL(`https://api.cloudinary.com/v1_1/${cloud}/resources/image/tags/${GALLERY_TAG}`);
    url.searchParams.set("context", "true");
    url.searchParams.set("max_results", "500");
    if (cursor) url.searchParams.set("next_cursor", cursor);
    const res = await fetch(url, {
      // The "use cache" above does the caching; keep this request out of the fetch cache
      // so updateTag("gallery") after an upload or delete shows the change straight away.
      cache: "no-store",
      headers: { Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}` },
    });
    if (!res.ok) {
      console.error("Cloudinary gallery list failed:", res.status, await res.text());
      break;
    }
    const data = (await res.json()) as { resources: CloudinaryResource[]; next_cursor?: string };
    for (const r of data.resources) {
      const c = r.context?.custom ?? {};
      photos.push({
        id: r.public_id,
        width: r.width,
        height: r.height,
        caption: c.caption ?? "",
        category: c.category && isCategory(c.category) ? c.category : "other",
        district: c.district ?? "",
        createdAt: r.created_at,
      });
    }
    cursor = data.next_cursor;
  } while (cursor);

  return photos.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
