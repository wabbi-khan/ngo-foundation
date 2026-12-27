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
import { GALLERY_TAG, isCategory } from "./gallery-shared";
import { PROJECTS_FILE } from "./projects";
import { cleanProject, MAX_PROJECTS, PROJECT_FOLDER, PROJECT_TAG, type Project } from "./projects-shared";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };
const fail = (e: unknown): { ok: false; error: string } => ({
  ok: false,
  error: e instanceof Error ? e.message : "Something went wrong.",
});

/** Signs the upload of a project's cover photo. It can also go into the gallery in the same step. */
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

    const { cloud, key, secret } = cloudinaryConfig();
    const params = {
      invalidate: "true",
      overwrite: "true",
      public_id: PROJECTS_FILE,
      timestamp: String(Math.floor(Date.now() / 1000)),
    };
    const form = new FormData();
    Object.entries({ ...params, api_key: key, signature: sign(params, secret) }).forEach(([k, v]) => form.append(k, v));
    const json = JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), projects: clean });
    form.append("file", new Blob([json], { type: "application/json" }), "projects.json");
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/raw/upload`, { method: "POST", body: form });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: { message: string } };
      throw new Error(err.error?.message ?? `Could not save (${res.status}).`);
    }
    updateTag("projects");
    updateTag("gallery"); // a new cover photo may also have been added to the gallery
    return { ok: true, data: clean };
  } catch (e) {
    return fail(e);
  }
}

/** Removes a project's cover photo. If it is also in the gallery, it stays there. */
export async function deleteProjectImage(idToken: string, publicId: string): Promise<Result<null>> {
  try {
    await requireAdmin(idToken);
    if (typeof publicId !== "string" || !new RegExp(`^${PROJECT_FOLDER}/[\\w-]+$`).test(publicId)) {
      throw new Error("That photo does not belong to a project.");
    }
    const tags = await imageTags(publicId);
    if (!tags) return { ok: true, data: null }; // already gone
    if (!tags.includes(PROJECT_TAG)) throw new Error("That photo does not belong to a project.");
    if (tags.includes(GALLERY_TAG)) await removeImageTag(publicId, PROJECT_TAG);
    else await destroyImage(publicId);
    return { ok: true, data: null };
  } catch (e) {
    return fail(e);
  }
}
