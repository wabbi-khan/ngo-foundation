// Server-only: reads the homepage projects, which the owner manages from the admin page.
import { cacheLife, cacheTag } from "next/cache";
import { ar } from "@/i18n/dictionaries/ar";
import { en } from "@/i18n/dictionaries/en";
import { basicAuth } from "./cloudinary-server";
import { cleanProject, MAX_PROJECTS, type Project } from "./projects-shared";
import { projects as sampleProjects } from "./site";

/** The project list is one small JSON file in Cloudinary (no extra database needed). */
export const PROJECTS_FILE = "hafsa-data/projects.json";

/** The built-in sample projects, shown until the owner saves their own list for the first time. */
export function sampleProjectList(): Project[] {
  return sampleProjects.map((p, i) => ({
    id: `sample-${i + 1}`,
    status: p.status,
    year: p.year,
    category: p.icon,
    en: { ...en.projects.items[i], description: "" },
    ar: { ...ar.projects.items[i], description: "" },
  }));
}

/** Reads the saved project list straight from Cloudinary: null if nothing has been saved yet. Throws on errors. */
export async function readProjectsFile(): Promise<Project[] | null> {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !key || !secret) return null;
  // Ask the Admin API for the current version, so we never read an old copy from the CDN.
  const info = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/resources/raw/upload/${PROJECTS_FILE}`, {
    cache: "no-store",
    headers: { Authorization: basicAuth(key, secret) },
  });
  if (info.status === 404) return null; // nothing saved yet
  if (!info.ok) throw new Error(`info ${info.status}`);
  const { secure_url } = (await info.json()) as { secure_url: string };
  const res = await fetch(secure_url, { cache: "no-store" });
  if (!res.ok) throw new Error(`file ${res.status}`);
  const data = (await res.json()) as { projects?: unknown[] };
  return (data.projects ?? [])
    .map(cleanProject)
    .filter((p): p is Project => p !== null)
    .slice(0, MAX_PROJECTS);
}

export async function getProjects(): Promise<{ projects: Project[]; saved: boolean }> {
  "use cache";
  cacheTag("projects");
  cacheLife("minutes");

  try {
    const saved = await readProjectsFile();
    return saved ? { projects: saved, saved: true } : { projects: sampleProjectList(), saved: false };
  } catch (e) {
    console.error("Could not load projects:", e);
    return { projects: sampleProjectList(), saved: false };
  }
}
