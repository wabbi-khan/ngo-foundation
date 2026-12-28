// Server-only: reads the "Our programs" list, which the owner manages from the admin page.
import { cacheLife, cacheTag } from "next/cache";
import { ar } from "@/i18n/dictionaries/ar";
import { en } from "@/i18n/dictionaries/en";
import { readJsonFile } from "./cloudinary-server";
import { cleanProgram, MAX_PROGRAMS, type Program } from "./programs-shared";
import { programs as samplePrograms } from "./site";

/** The program list is one small JSON file in Cloudinary, like the projects. */
export const PROGRAMS_FILE = "hafsa-data/programs.json";

/** The built-in programs, shown until the owner saves their own list for the first time. */
export function sampleProgramList(): Program[] {
  return samplePrograms.map((p, i) => ({
    id: `program-${p.icon}`,
    category: p.icon,
    price: p.price,
    monthly: Boolean(p.monthly),
    en: { title: en.programs.items[i].title, tagline: "", description: en.programs.items[i].text },
    ar: { title: ar.programs.items[i].title, tagline: "", description: ar.programs.items[i].text },
    details: [],
  }));
}

/** Reads the saved list straight from Cloudinary: null if nothing has been saved yet. Throws on errors. */
export async function readProgramsFile(): Promise<Program[] | null> {
  if (!process.env.CLOUDINARY_API_SECRET) return null;
  const data = (await readJsonFile(PROGRAMS_FILE)) as { programs?: unknown[] } | null;
  if (!data) return null;
  return (data.programs ?? [])
    .map(cleanProgram)
    .filter((p): p is Program => p !== null)
    .slice(0, MAX_PROGRAMS);
}

export async function getPrograms(): Promise<{ programs: Program[]; saved: boolean }> {
  "use cache";
  cacheTag("programs");
  cacheLife("minutes");
  try {
    const saved = await readProgramsFile();
    return saved ? { programs: saved, saved: true } : { programs: sampleProgramList(), saved: false };
  } catch (e) {
    console.error("Could not load programs:", e);
    return { programs: sampleProgramList(), saved: false };
  }
}
