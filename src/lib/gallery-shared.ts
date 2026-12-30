// Gallery types and helpers that are safe to use in the browser (no secrets here).
import type { ProgramIcon } from "./site";

export const GALLERY_TAG = "hafsa-gallery";
export const GALLERY_FOLDER = "hafsa-gallery";

/** Photo categories: the programs (labels come from t.programs.items) plus "other". */
export const galleryCategories = ["droplets", "landmark", "school", "stethoscope", "wheat", "heart", "other"] as const;
export type GalleryCategory = (typeof galleryCategories)[number];

export type GalleryPhoto = {
  id: string; // Cloudinary public_id
  width: number;
  height: number;
  caption: string;
  category: GalleryCategory;
  district: string;
  createdAt: string;
};

/** A project's photos, shown under the project's own tab in the gallery. */
export type GalleryAlbum = { id: string; title: string; photos: GalleryPhoto[] };

export const isCategory = (v: string): v is GalleryCategory =>
  (galleryCategories as readonly string[]).includes(v);

/** Category label in the current language. */
export function categoryLabel(cat: GalleryCategory, programTitles: string[], otherLabel: string) {
  if (cat === "other") return otherLabel;
  const order: ProgramIcon[] = ["droplets", "landmark", "school", "stethoscope", "wheat", "heart"];
  return programTitles[order.indexOf(cat)] ?? otherLabel;
}

/**
 * Cloudinary delivery URL. f_auto serves WebP/AVIF to each browser, q_auto picks the
 * lightest quality that still looks right, and w_ resizes to what the screen needs.
 */
export function cloudinaryUrl(cloud: string, id: string, width: number, extra = "") {
  const t = ["f_auto", "q_auto", "c_limit", `w_${Math.round(width)}`, extra].filter(Boolean).join(",");
  return `https://res.cloudinary.com/${cloud}/image/upload/${t}/${id}`;
}

/** A tiny blurred version shown while the real photo loads (well under 1 KB). */
export const blurUrl = (cloud: string, id: string) => cloudinaryUrl(cloud, id, 32, "e_blur:300,q_20");
