// Program ("Our programs" section) types and helpers that are safe to use in the browser.
import type { ProgramIcon } from "./site";

export const PROGRAM_TAG = "hafsa-program";
export const PROGRAM_FOLDER = "hafsa-programs";
export const MAX_PROGRAMS = 24;
export const MAX_DETAILS = 6;

/** Text limits, shared by the admin form and the server-side checks. */
export const PROGRAM_LIMITS = { title: 80, tagline: 60, description: 1500, label: 40, value: 60 } as const;

/** Icons the owner can pick for a detail row (e.g. "Pumps: Hand + Electric Motor"). */
export const detailIcons = ["droplet", "zap", "wrench", "users", "home", "heart", "map", "calendar", "ruler", "check"] as const;
export type DetailIcon = (typeof detailIcons)[number];

export type ProgramDetail = {
  icon: DetailIcon;
  en: { label: string; value: string };
  ar: { label: string; value: string };
};

export type ProgramText = { title: string; tagline: string; description: string };

export type Program = {
  id: string;
  category: ProgramIcon;
  /** Starting price in PKR; 0 hides the price. */
  price: number;
  monthly: boolean;
  image?: { id: string; width: number; height: number };
  en: ProgramText;
  /** Arabic text; any empty field falls back to English. */
  ar: ProgramText;
  details: ProgramDetail[];
};

/** A program's text in the page language, using English for anything not translated. */
export function programText(p: Program, lang: string) {
  const ar = lang === "ar";
  return {
    title: (ar && p.ar.title) || p.en.title,
    tagline: (ar && p.ar.tagline) || p.en.tagline,
    description: (ar && p.ar.description) || p.en.description,
    details: p.details.map((d) => ({
      icon: d.icon,
      label: (ar && d.ar.label) || d.en.label,
      value: (ar && d.ar.value) || d.en.value,
    })),
  };
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
// Keeps line breaks (up to one blank line) so descriptions can have paragraphs.
const para = (v: unknown, max: number) =>
  typeof v === "string"
    ? v.replace(/\r/g, "").replace(/[^\S\n]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, max)
    : "";
const text = (v: unknown): ProgramText => {
  const o = (v ?? {}) as Record<string, unknown>;
  return {
    title: str(o.title, PROGRAM_LIMITS.title),
    tagline: str(o.tagline, PROGRAM_LIMITS.tagline),
    description: para(o.description, PROGRAM_LIMITS.description),
  };
};
const pair = (v: unknown) => {
  const o = (v ?? {}) as Record<string, unknown>;
  return { label: str(o.label, PROGRAM_LIMITS.label), value: str(o.value, PROGRAM_LIMITS.value) };
};

const CATEGORIES: ProgramIcon[] = ["droplets", "landmark", "school", "stethoscope", "wheat", "heart"];

/** Checks and tidies one program from untrusted input (the admin form or the saved file). */
export function cleanProgram(v: unknown): Program | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const id = typeof o.id === "string" && /^[\w-]{1,40}$/.test(o.id) ? o.id : null;
  const category = CATEGORIES.includes(o.category as ProgramIcon) ? (o.category as ProgramIcon) : null;
  const price = Number(o.price);
  const en = text(o.en);
  if (!id || !category || !en.title || !Number.isFinite(price) || price < 0 || price > 1_000_000_000) return null;

  let image: Program["image"];
  const img = o.image as Record<string, unknown> | undefined;
  if (img && typeof img.id === "string" && new RegExp(`^${PROGRAM_FOLDER}/[\\w-]+$`).test(img.id)) {
    const w = Number(img.width);
    const h = Number(img.height);
    if (w > 0 && h > 0) image = { id: img.id, width: Math.round(w), height: Math.round(h) };
  }

  const details: ProgramDetail[] = (Array.isArray(o.details) ? o.details : [])
    .slice(0, MAX_DETAILS)
    .map((d) => {
      const r = (d ?? {}) as Record<string, unknown>;
      return {
        icon: detailIcons.includes(r.icon as DetailIcon) ? (r.icon as DetailIcon) : "check",
        en: pair(r.en),
        ar: pair(r.ar),
      };
    })
    .filter((d) => d.en.label && d.en.value);

  return {
    id,
    category,
    price: Math.round(price),
    monthly: o.monthly === true,
    ...(image ? { image } : {}),
    en,
    ar: text(o.ar),
    details,
  };
}
