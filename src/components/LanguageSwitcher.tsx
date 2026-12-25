"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import { localeNames } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

/** Switches between /en/... and /ar/... and remembers the choice for next time. */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, t } = useI18n();
  const pathname = usePathname() ?? `/${lang}`;
  const other = lang === "en" ? "ar" : "en";
  const href = pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${other}`);

  return (
    <Link
      href={href}
      hrefLang={other}
      lang={other}
      title={t.nav.switchLabel}
      onClick={() => {
        document.cookie = `NEXT_LOCALE=${other}; path=/; max-age=31536000; samesite=lax`;
      }}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 transition-colors hover:bg-brand-50 ${className}`}
    >
      <Languages size={16} aria-hidden />
      {localeNames[other]}
    </Link>
  );
}
