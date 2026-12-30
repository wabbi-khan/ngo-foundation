// Server-only: reads the homepage projects, which the owner manages from the admin page.
import { cacheLife, cacheTag } from "next/cache";
import { ar } from "@/i18n/dictionaries/ar";
import { en } from "@/i18n/dictionaries/en";
import { readJsonFile } from "./cloudinary-server";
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
    photos: [],
    en: { ...en.projects.items[i], description: "" },
    ar: { ...ar.projects.items[i], description: "" },
  }));
}

/** Reads the saved project list straight from Cloudinary: null if nothing has been saved yet. Throws on errors. */
export async function readProjectsFile(): Promise<Project[] | null> {
  if (!process.env.CLOUDINARY_API_SECRET) return null;
  const data = (await readJsonFile(PROJECTS_FILE)) as { projects?: unknown[] } | null;
  if (!data) return null;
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
