// Server-only Cloudinary helpers. Uses the API secret, so never import this from a client component.
import { createHash } from "node:crypto";

export function cloudinaryConfig() {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !key || !secret) throw new Error("Cloudinary is not configured on the server.");
  return { cloud, key, secret };
}

/** Cloudinary signature: SHA-1 of the sorted parameters followed by the API secret. */
export function sign(params: Record<string, string>, secret: string) {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(toSign + secret).digest("hex");
}

export const basicAuth = (key: string, secret: string) => `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`;

// Cloudinary uses | and = to separate context values, so keep them out of the text.
export const cleanContext = (s: unknown, max: number) =>
  String(s ?? "").replace(/[|=\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

/** Only image types we accept (no SVG, which could carry scripts). */
export const ALLOWED_FORMATS = "webp,jpg,jpeg,png";

/** Tags on an uploaded image, or null if it doesn't exist. */
export async function imageTags(publicId: string): Promise<string[] | null> {
  const { cloud, key, secret } = cloudinaryConfig();
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud}/resources/image/upload/${publicId.split("/").map(encodeURIComponent).join("/")}`,
    { cache: "no-store", headers: { Authorization: basicAuth(key, secret) } },
  );
  if (!res.ok) return null;
  return ((await res.json()) as { tags?: string[] }).tags ?? [];
}

export async function destroyImage(publicId: string) {
  const { cloud, key, secret } = cloudinaryConfig();
  const params = { invalidate: "true", public_id: publicId, timestamp: String(Math.floor(Date.now() / 1000)) };
  const body = new URLSearchParams({ ...params, api_key: key, signature: sign(params, secret) });
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/destroy`, { method: "POST", body });
  const json = (await res.json()) as { result?: string; error?: { message: string } };
  if (!res.ok || (json.result !== "ok" && json.result !== "not found")) {
    throw new Error(json.error?.message ?? `Delete failed (${json.result ?? res.status}).`);
  }
}

/** Removes one tag from an image (used when a photo is shared by the gallery and a project). */
export async function removeImageTag(publicId: string, tag: string) {
  const { cloud, key, secret } = cloudinaryConfig();
  const params = { command: "remove", public_ids: publicId, tag, timestamp: String(Math.floor(Date.now() / 1000)) };
  const body = new URLSearchParams({ ...params, api_key: key, signature: sign(params, secret) });
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/tags`, { method: "POST", body });
  if (!res.ok) throw new Error(((await res.json()) as { error?: { message: string } }).error?.message ?? "Could not update the photo.");
}
