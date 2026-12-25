export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export const dirOf = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");

/** Open Graph locale codes. */
export const ogLocale: Record<Locale, string> = { en: "en_PK", ar: "ar_AR" };

/** Native names, shown in the language switcher. */
export const localeNames: Record<Locale, string> = { en: "English", ar: "العربية" };

/** Replaces {placeholders} in a dictionary string. */
export function fmt(text: string, vars: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}

/** Formats a rupee amount for the given language. */
export function pkr(amount: number, locale: Locale) {
  const n = amount.toLocaleString("en-PK");
  return locale === "ar" ? `${n} روبية` : `PKR ${n}`;
}
