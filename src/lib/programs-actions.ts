"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "./admin-auth";
import { ALLOWED_FORMATS, cleanContext, cloudinaryConfig, releaseImage, sign, writeJsonFile } from "./cloudinary-server";
import { GALLERY_TAG, isCategory } from "./gallery-shared";
import { PROGRAMS_FILE } from "./programs";
import { cleanProgram, MAX_PROGRAMS, PROGRAM_FOLDER, PROGRAM_TAG, type Program } from "./programs-shared";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };
const fail = (e: unknown): { ok: false; error: string } => ({
  ok: false,
  error: e instanceof Error ? e.message : "Something went wrong.",
});

/** Signs the upload of a program's photo. It can also go into the gallery in the same step. */
export async function signProgramUpload(
  idToken: string,
  meta: { addToGallery: boolean; caption: string; category: string; district: string },
): Promise<Result<{ url: string; fields: Record<string, string> }>> {
  try {
    await requireAdmin(idToken);
    const { cloud, key, secret } = cloudinaryConfig();
    const params: Record<string, string> = {
      allowed_formats: ALLOWED_FORMATS,
      folder: PROGRAM_FOLDER,
      tags: meta.addToGallery ? `${PROGRAM_TAG},${GALLERY_TAG}` : PROGRAM_TAG,
      timestamp: String(Math.floor(Date.now() / 1000)),
    };
    if (meta.addToGallery) {
      const category = isCategory(meta.category) ? meta.category : "other";
      params.context = `caption=${cleanContext(meta.caption, 160)}|category=${category}|district=${cleanContext(meta.district, 60)}`;
    }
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

/** Saves the whole program list (order included) and updates the homepage straight away. */
export async function savePrograms(idToken: string, list: unknown): Promise<Result<Program[]>> {
  try {
    await requireAdmin(idToken);
    if (!Array.isArray(list) || list.length > MAX_PROGRAMS) throw new Error(`You can have up to ${MAX_PROGRAMS} programs.`);
    const programs = list.map(cleanProgram);
    if (programs.some((p) => p === null)) throw new Error("A program is missing its title or has an invalid price.");
    const clean = programs as Program[];
    if (new Set(clean.map((p) => p.id)).size !== clean.length) throw new Error("Two programs have the same id.");
    await writeJsonFile(PROGRAMS_FILE, { version: 1, updatedAt: new Date().toISOString(), programs: clean });
    updateTag("programs");
    updateTag("gallery"); // a new photo may also have been added to the gallery
    return { ok: true, data: clean };
  } catch (e) {
    return fail(e);
  }
}

/** Removes a program's photo. If it is also in the gallery, it stays there. */
export async function deleteProgramImage(idToken: string, publicId: string): Promise<Result<null>> {
  try {
    await requireAdmin(idToken);
    if (typeof publicId !== "string" || !new RegExp(`^${PROGRAM_FOLDER}/[\\w-]+$`).test(publicId)) {
      throw new Error("That photo does not belong to a program.");
    }
    await releaseImage(publicId, PROGRAM_TAG, GALLERY_TAG);
    return { ok: true, data: null };
  } catch (e) {
    return fail(e);
  }
}
