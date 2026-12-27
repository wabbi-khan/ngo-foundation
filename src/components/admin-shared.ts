// Helpers shared by the admin page's gallery and projects tabs (browser only).
import type { GalleryCategory } from "@/lib/gallery-shared";

export const categoryNames: Record<GalleryCategory, string> = {
  droplets: "Water Wells",
  landmark: "Mosque Construction",
  school: "Schools & Education",
  stethoscope: "Medical Camps",
  wheat: "Food & Ration Drives",
  heart: "Orphan Sponsorship",
  other: "Other",
};

export const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export const inputClass =
  "w-full rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";

/** Resizes to at most 2400px and converts to WebP in the browser, so uploads are small and fast. */
export async function toWebp(file: File): Promise<Blob> {
  const MAX = 2400;
  let source: ImageBitmap;
  try {
    source = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("This photo format can't be read here. Please use JPG, PNG or WebP.");
  }
  const scale = Math.min(1, MAX / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(source.width * scale);
  canvas.height = Math.round(source.height * scale);
  canvas.getContext("2d")!.drawImage(source, 0, 0, canvas.width, canvas.height);
  source.close();
  const encode = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  const webp = await encode("image/webp", 0.82);
  if (webp && webp.type === "image/webp") return webp;
  // Very old browsers can't make WebP; Cloudinary still delivers WebP/AVIF to visitors.
  const jpeg = await encode("image/jpeg", 0.85);
  if (!jpeg) throw new Error("Could not process this photo.");
  return jpeg;
}

export type UploadResult = { public_id: string; width: number; height: number };

/** Sends one photo to Cloudinary with the signed fields from the server, reporting progress. */
export function upload(
  url: string,
  fields: Record<string, string>,
  blob: Blob,
  onProgress: (p: number) => void,
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    Object.entries(fields).forEach(([k, v]) => form.append(k, v));
    form.append("file", blob, blob.type === "image/webp" ? "photo.webp" : "photo.jpg");
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      let body: { public_id?: string; width?: number; height?: number; error?: { message?: string } } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && body.public_id) {
        return resolve({ public_id: body.public_id, width: body.width ?? 0, height: body.height ?? 0 });
      }
      reject(new Error(body.error?.message ?? `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Network error. Check your connection and try again."));
    xhr.send(form);
  });
}
