"use client";

import { createContext, useContext } from "react";
import { dirOf, type Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";

const I18nContext = createContext<{ lang: Locale; t: Dictionary } | null>(null);

export function I18nProvider({ lang, t, children }: { lang: Locale; t: Dictionary; children: React.ReactNode }) {
  return <I18nContext.Provider value={{ lang, t }}>{children}</I18nContext.Provider>;
}

/** The current language and its dictionary, for Client Components. */
export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return { ...ctx, dir: dirOf(ctx.lang), rtl: ctx.lang === "ar" };
}
