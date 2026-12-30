"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "./admin-auth";
import {
  ALLOWED_FORMATS,
  cleanContext,
  cloudinaryConfig,
  destroyImage,
  imageTags,
  removeImageTag,
  sign,
} from "./cloudinary-server";
import { GALLERY_FOLDER, GALLERY_TAG, isCategory } from "./gallery-shared";
import { readProgramsFile } from "./programs";
import { PROGRAM_FOLDER, PROGRAM_TAG } from "./programs-shared";
import { readProjectsFile } from "./projects";
import { PROJECT_FOLDER, PROJECT_TAG, projectAlbum } from "./projects-shared";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };
const fail = (e: unknown): { ok: false; error: string } => ({
  ok: false,
  error: e instanceof Error ? e.message : "Something went wrong.",
});

/** Lets the admin page upload one photo straight to Cloudinary. The secret never leaves the server. */
export async function signGalleryUpload(
  idToken: string,
  meta: { caption: string; category: string; district: string },
): Promise<Result<{ url: string; fields: Record<string, string> }>> {
  try {
    await requireAdmin(idToken);
    const { cloud, key, secret } = cloudinaryConfig();
    const category = isCategory(meta.category) ? meta.category : "other";
    const params = {
      // Signed, so the upload is refused unless it is one of these image types (no SVG or other files).
      allowed_formats: ALLOWED_FORMATS,
      context: `caption=${cleanContext(meta.caption, 160)}|category=${category}|district=${cleanContext(meta.district, 60)}`,
      folder: GALLERY_FOLDER,
      tags: GALLERY_TAG,
      timestamp: String(Math.floor(Date.now() / 1000)),
    };
    return {
      ok: true,
      data: {
        url: `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
        fields: { ...params, api_key: key, signature: sign(params, secret) },
      },
    };
  } catch (e) {
    return fail(e);
  }
}

/** Call after uploads finish so the gallery shows the new photos straight away. */
export async function refreshGallery(idToken: string): Promise<Result<null>> {
  try {
    await requireAdmin(idToken);
    updateTag("gallery");
    return { ok: true, data: null };
  } catch (e) {
    return fail(e);
  }
}

/** Removes a photo from the gallery. A photo that is also a project's cover only leaves the gallery. */
export async function deleteGalleryPhoto(idToken: string, publicId: string): Promise<Result<null>> {
  try {
    await requireAdmin(idToken);
    // Only plain ids in our own folders (blocks "../" tricks and anything else in the account).
    const idPattern = new RegExp(`^(${GALLERY_FOLDER}|${PROJECT_FOLDER}|${PROGRAM_FOLDER})/[\\w-]+$`);
    if (typeof publicId !== "string" || !idPattern.test(publicId)) throw new Error("That photo is not part of the gallery.");
    const tags = await imageTags(publicId);
    if (!tags?.includes(GALLERY_TAG)) throw new Error("That photo is not part of the gallery.");
    // A photo still used by a project or program only leaves the gallery; otherwise it is deleted.
    const usedByProject =
      tags.includes(PROJECT_TAG) &&
      Boolean((await readProjectsFile())?.some((p) => projectAlbum(p).some((ph) => ph.id === publicId)));
    const usedByProgram =
      tags.includes(PROGRAM_TAG) && Boolean((await readProgramsFile())?.some((p) => p.image?.id === publicId));
    if (usedByProject || usedByProgram) await removeImageTag(publicId, GALLERY_TAG);
    else await destroyImage(publicId);
    updateTag("gallery");
    return { ok: true, data: null };
  } catch (e) {
    return fail(e);
  }
}

/** Lets the admin page check, right after sign-in, whether this account may manage the gallery. */
export async function checkGalleryAdmin(idToken: string): Promise<Result<{ email: string }>> {
  try {
    return { ok: true, data: { email: await requireAdmin(idToken) } };
  } catch (e) {
    return fail(e);
  }
}
