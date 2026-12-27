// Project types and helpers that are safe to use in the browser (no secrets here).
import type { ProgramIcon } from "./site";

export const PROJECT_TAG = "hafsa-project";
export const PROJECT_FOLDER = "hafsa-projects";
export const MAX_PROJECTS = 60;

export const projectCategories: ProgramIcon[] = ["droplets", "landmark", "school", "stethoscope", "wheat", "heart"];
export const projectStatuses = ["completed", "inProgress"] as const;
export type ProjectStatus = (typeof projectStatuses)[number];

export type ProjectText = {
  title: string;
  location: string;
  impact: string;
  /** Optional longer text, shown on the back of the homepage card. */
  description: string;
};
export const DESCRIPTION_MAX = 400;

export type Project = {
  id: string;
  status: ProjectStatus;
  year: string;
  category: ProgramIcon;
  /** Cover photo on Cloudinary; projects without one show a coloured illustration. */
  image?: { id: string; width: number; height: number };
  en: ProjectText;
  /** Arabic text; any empty field falls back to English. */
  ar: ProjectText;
};

/** Background colours for projects without a photo. */
export const projectTones: Record<ProgramIcon, string> = {
  droplets: "from-sky-200 via-emerald-100 to-amber-100",
  landmark: "from-amber-100 via-orange-100 to-rose-100",
  school: "from-emerald-100 via-teal-100 to-sky-100",
  stethoscope: "from-rose-100 via-pink-50 to-violet-100",
  wheat: "from-yellow-100 via-amber-100 to-lime-100",
  heart: "from-cyan-100 via-sky-100 to-indigo-100",
};

/** The project's text in the page language, using English for anything not translated. */
export function projectText(p: Project, lang: string): ProjectText {
  if (lang !== "ar") return p.en;
  return {
    title: p.ar.title || p.en.title,
    location: p.ar.location || p.en.location,
    impact: p.ar.impact || p.en.impact,
    description: p.ar.description || p.en.description,
  };
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
// Keeps line breaks (up to one blank line) so descriptions can have paragraphs.
const para = (v: unknown, max: number) =>
  typeof v === "string"
    ? v.replace(/\r/g, "").replace(/[^\S\n]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, max)
    : "";
const text = (v: unknown): ProjectText => {
  const o = (v ?? {}) as Record<string, unknown>;
  return {
    title: str(o.title, 80),
    location: str(o.location, 80),
    impact: str(o.impact, 120),
    description: para(o.description, DESCRIPTION_MAX),
  };
};

/**
 * Checks and tidies one project from untrusted input (the admin form or the saved file).
 * Returns null if it isn't usable.
 */
export function cleanProject(v: unknown): Project | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const id = typeof o.id === "string" && /^[\w-]{1,40}$/.test(o.id) ? o.id : null;
  const status = projectStatuses.includes(o.status as ProjectStatus) ? (o.status as ProjectStatus) : null;
  const category = projectCategories.includes(o.category as ProgramIcon) ? (o.category as ProgramIcon) : null;
  const year = typeof o.year === "string" && /^(19|20)\d{2}$/.test(o.year) ? o.year : null;
  const en = text(o.en);
  if (!id || !status || !category || !year || !en.title || !en.location) return null;

  let image: Project["image"];
  const img = o.image as Record<string, unknown> | undefined;
  if (img && typeof img.id === "string" && new RegExp(`^${PROJECT_FOLDER}/[\\w-]+$`).test(img.id)) {
    const w = Number(img.width);
    const h = Number(img.height);
    if (w > 0 && h > 0) image = { id: img.id, width: Math.round(w), height: Math.round(h) };
  }
  return { id, status, year, category, ...(image ? { image } : {}), en, ar: text(o.ar) };
}
