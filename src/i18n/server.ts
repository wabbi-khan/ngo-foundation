import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { dirOf, hasLocale, type Locale } from "./config";
import { dictionaries } from "./dictionaries";

/** Reads the current language from the URL (/en or /ar) in any Server Component. */
export async function getI18n() {
  const l = await lang();
  if (!hasLocale(l)) notFound();
  return { lang: l, t: dictionaries[l], dir: dirOf(l) };
}

export const getDictionary = (locale: Locale) => dictionaries[locale];
