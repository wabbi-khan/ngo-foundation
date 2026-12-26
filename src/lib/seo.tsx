// Structured data (JSON-LD) helpers. Google and AI assistants read these to
// understand who the organisation is, what each page is, and how to donate.
import type { Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { site } from "./site";

const orgId = `${site.url}/#organization`;
const websiteId = `${site.url}/#website`;

/** Canonical + hreflang links for a path such as "/en/donate". */
export function languageAlternates(path: string) {
  const rest = path.replace(/^\/(en|ar)/, "");
  return {
    canonical: path,
    languages: { en: `/en${rest}`, ar: `/ar${rest}`, "x-default": `/en${rest}` },
  };
}

export function organizationSchema(lang: Locale) {
  const t = dictionaries[lang];
  return {
    "@context": "https://schema.org",
    "@type": "NGO",
    "@id": orgId,
    name: t.name,
    alternateName: [dictionaries.en.name, dictionaries.ar.name].filter((n) => n !== t.name),
    url: `${site.url}/${lang}`,
    logo: {
      "@type": "ImageObject",
      url: `${site.url}/logo.png`,
      width: 512,
      height: 512,
    },
    image: `${site.url}/${lang}/opengraph-image/default`,
    description: t.description,
    slogan: t.tagline,
    foundingDate: String(site.foundedYear),
    email: site.email,
    telephone: site.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: t.address,
      addressLocality: "Hyderabad",
      addressRegion: "Sindh",
      addressCountry: "PK",
    },
    areaServed: { "@type": "Country", name: "Pakistan" },
    knowsAbout: t.programs.items.map((p) => p.title),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "donations",
        telephone: site.phone,
        email: site.email,
        areaServed: "PK",
        availableLanguage: ["English", "Urdu", "Arabic"],
      },
    ],
    sameAs: Object.values(site.social),
    potentialAction: {
      "@type": "DonateAction",
      name: t.meta.donateOgTitle,
      target: `${site.url}/${lang}/donate`,
      recipient: { "@id": orgId },
    },
  };
}

export function websiteSchema(lang: Locale) {
  const t = dictionaries[lang];
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    url: site.url,
    name: t.name,
    description: t.meta.description,
    inLanguage: ["en", "ar"],
    publisher: { "@id": orgId },
  };
}

export function webPageSchema(lang: Locale, path: string, name: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${site.url}${path}#webpage`,
    url: `${site.url}${path}`,
    name,
    description,
    inLanguage: lang,
    isPartOf: { "@id": websiteId },
    about: { "@id": orgId },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${site.url}${it.path}`,
    })),
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** Renders one or more JSON-LD objects as a script tag (XSS-safe, per the Next.js guide). */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
