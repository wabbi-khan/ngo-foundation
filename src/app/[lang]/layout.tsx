import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Amiri, Cairo, Fraunces, Poppins } from "next/font/google";
import { CurrencyProvider } from "@/components/currency";
import { MotionProvider } from "@/components/motion";
import { ScrollToTop } from "@/components/ScrollToTop";
import { I18nProvider } from "@/i18n/client";
import { dirOf, hasLocale, locales, ogLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import { getRates } from "@/lib/currency";
import {
  JsonLd,
  languageAlternates,
  organizationSchema,
  websiteSchema,
} from "@/lib/seo";
import { site } from "@/lib/site";
import "../globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
});

// Arabic: Cairo for text and headings, Amiri (classic naskh) for the accent words.
const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
  preload: false, // only needed on /ar pages, so English pages don't download it up front
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    metadataBase: new URL(site.url),
    title: { default: t.meta.homeTitle, template: `%s | ${t.name}` },
    description: t.meta.description,
    keywords: t.meta.keywords,
    applicationName: t.name,
    authors: [{ name: t.name, url: site.url }],
    creator: t.name,
    publisher: t.name,
    category: "nonprofit",
    alternates: languageAlternates(`/${lang}`),
    formatDetection: { telephone: false, email: false, address: false },
    openGraph: {
      type: "website",
      locale: ogLocale[lang],
      alternateLocale: locales
        .filter((l) => l !== lang)
        .map((l) => ogLocale[l]),
      url: `/${lang}`,
      siteName: t.name,
      title: `${t.name} | ${t.tagline}`,
      description: t.meta.description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${t.name} | ${t.tagline}`,
      description: t.meta.description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    // Add the codes from Google Search Console / Bing Webmaster Tools as env vars.
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
      other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : undefined,
    },
    other: {
      "geo.region": "PK",
      "geo.placename": "Pakistan",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0d5591",
  colorScheme: "light",
};

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const rates = await getRates();

  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      // Smooth scrolling is for in-page links only; page changes jump straight to the top.
      data-scroll-behavior="smooth"
      className={`${poppins.variable} ${fraunces.variable} ${cairo.variable} ${amiri.variable} antialiased`}
    >
      <body
        className="min-h-full bg-cream font-sans text-ink"
        suppressHydrationWarning
      >
        <JsonLd data={[organizationSchema(lang), websiteSchema(lang)]} />
        <I18nProvider lang={lang} t={t}>
          <ScrollToTop />
          <CurrencyProvider rates={rates}>
            <MotionProvider>{children}</MotionProvider>
          </CurrencyProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
