import { hasLocale, defaultLocale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { ogSize, renderOgImage } from "@/lib/og";

export const contentType = "image/png";

export async function generateImageMetadata({ params }: { params: Promise<{ lang: string }> | { lang: string } }) {
  const { lang } = await params;
  const t = dictionaries[hasLocale(lang) ? lang : defaultLocale];
  return [{ id: "default", alt: t.meta.donateOgAlt, size: ogSize, contentType }];
}

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: l } = await params;
  const lang = hasLocale(l) ? l : defaultLocale;
  return renderOgImage(lang, dictionaries[lang].meta.donateOg);
}
