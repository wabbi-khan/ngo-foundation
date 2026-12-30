// Project types and helpers that are safe to use in the browser (no secrets here).
import type { ProgramIcon } from "./site";

export const PROJECT_TAG = "hafsa-project";
export const PROJECT_FOLDER = "hafsa-projects";
export const MAX_PROJECTS = 60;
/** Extra photos per project, shown in the gallery under the project's own tab. */
export const MAX_PROJECT_PHOTOS = 30;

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

export type ProjectPhoto = { id: string; width: number; height: number };

export type Project = {
  id: string;
  status: ProjectStatus;
  year: string;
  category: ProgramIcon;
  /** Cover photo on Cloudinary; projects without one show a coloured illustration. */
  image?: ProjectPhoto;
  /** More photos from the project site (the cover is not repeated here). */
  photos: ProjectPhoto[];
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

  const image = cleanPhoto(o.image);
  const seen = new Set(image ? [image.id] : []);
  const photos: ProjectPhoto[] = [];
  for (const raw of Array.isArray(o.photos) ? o.photos : []) {
    const ph = cleanPhoto(raw);
    if (!ph || seen.has(ph.id)) continue;
    seen.add(ph.id);
    photos.push(ph);
    if (photos.length >= MAX_PROJECT_PHOTOS) break;
  }
  return { id, status, year, category, ...(image ? { image } : {}), photos, en, ar: text(o.ar) };
}

/** A photo reference from untrusted input: only plain ids in the projects folder. */
function cleanPhoto(v: unknown): ProjectPhoto | undefined {
  const img = v as Record<string, unknown> | undefined;
  if (!img || typeof img.id !== "string" || !new RegExp(`^${PROJECT_FOLDER}/[\\w-]+$`).test(img.id)) return undefined;
  const w = Number(img.width);
  const h = Number(img.height);
  return w > 0 && h > 0 ? { id: img.id, width: Math.round(w), height: Math.round(h) } : undefined;
}

/** Every photo of a project: the cover first, then the others. This is its gallery album. */
export function projectAlbum(p: Project): ProjectPhoto[] {
  return p.image ? [p.image, ...p.photos] : p.photos;
}
