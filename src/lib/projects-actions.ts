"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "./admin-auth";
import { ALLOWED_FORMATS, cleanContext, cloudinaryConfig, releaseImage, sign, writeJsonFile } from "./cloudinary-server";
import { GALLERY_TAG, isCategory } from "./gallery-shared";
import { PROJECTS_FILE, readProjectsFile } from "./projects";
import { cleanProject, MAX_PROJECT_PHOTOS, MAX_PROJECTS, PROJECT_FOLDER, PROJECT_TAG, projectAlbum, type Project } from "./projects-shared";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };
const fail = (e: unknown): { ok: false; error: string } => ({
  ok: false,
  error: e instanceof Error ? e.message : "Something went wrong.",
});

/** Signs the upload of a project photo (cover or extra). A cover can also go into the gallery in the same step. */
export async function signProjectUpload(
  idToken: string,
  meta: { addToGallery: boolean; caption: string; category: string; district: string },
): Promise<Result<{ url: string; fields: Record<string, string> }>> {
  try {
    await requireAdmin(idToken);
    const { cloud, key, secret } = cloudinaryConfig();
    const params: Record<string, string> = {
      allowed_formats: ALLOWED_FORMATS,
      folder: PROJECT_FOLDER,
      tags: meta.addToGallery ? `${PROJECT_TAG},${GALLERY_TAG}` : PROJECT_TAG,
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

/** Saves the whole project list (order included) and updates the homepage straight away. */
export async function saveProjects(idToken: string, list: unknown): Promise<Result<Project[]>> {
  try {
    await requireAdmin(idToken);
    if (!Array.isArray(list) || list.length > MAX_PROJECTS) throw new Error(`You can have up to ${MAX_PROJECTS} projects.`);
    const projects = list.map(cleanProject);
    if (projects.some((p) => p === null)) throw new Error("A project is missing its title, location or year.");
    const clean = projects as Project[];
    if (new Set(clean.map((p) => p.id)).size !== clean.length) throw new Error("Two projects have the same id.");

    await writeJsonFile(PROJECTS_FILE, { version: 1, updatedAt: new Date().toISOString(), projects: clean });
    updateTag("projects");
    updateTag("gallery"); // a new cover photo may also have been added to the gallery
    return { ok: true, data: clean };
  } catch (e) {
    return fail(e);
  }
}

/** Removes a project's cover photo. If it is also in the gallery, it stays there. */
export async function deleteProjectImage(idToken: string, publicId: string): Promise<Result<null>> {
  return deleteProjectImages(idToken, [publicId]);
}

/**
 * Removes photos that no project uses any more (a deleted project, or photos taken out in the editor).
 * A photo that is also in the gallery stays there; any other is deleted from Cloudinary.
 */
export async function deleteProjectImages(idToken: string, publicIds: unknown): Promise<Result<null>> {
  try {
    await requireAdmin(idToken);
    const idPattern = new RegExp(`^${PROJECT_FOLDER}/[\\w-]+$`);
    if (!Array.isArray(publicIds) || publicIds.length > MAX_PROJECT_PHOTOS + 1 || !publicIds.every((id) => typeof id === "string" && idPattern.test(id))) {
      throw new Error("Those photos do not belong to a project.");
    }
    // Never delete a photo another project still uses.
    const inUse = new Set((await readProjectsFile())?.flatMap((p) => projectAlbum(p).map((ph) => ph.id)) ?? []);
    for (const id of publicIds as string[]) if (!inUse.has(id)) await releaseImage(id, PROJECT_TAG, GALLERY_TAG);
    updateTag("gallery");
    return { ok: true, data: null };
  } catch (e) {
    return fail(e);
  }
}
