// Structured data (JSON-LD) helpers. Google and AI assistants read these to
// understand who the organisation is, what each page is, and how to donate.
import { programs, site } from "./site";

const orgId = `${site.url}/#organization`;
const websiteId = `${site.url}/#website`;

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "NGO",
  "@id": orgId,
  name: site.name,
  alternateName: site.shortName,
  url: site.url,
  logo: {
    "@type": "ImageObject",
    url: `${site.url}/apple-icon`,
    width: 180,
    height: 180,
  },
  image: `${site.url}/opengraph-image`,
  description: site.description,
  slogan: site.tagline,
  foundingDate: String(site.foundedYear),
  email: site.email,
  telephone: site.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address,
    addressLocality: "Islamabad",
    addressCountry: "PK",
  },
  areaServed: { "@type": "Country", name: "Pakistan" },
  knowsAbout: programs.map((p) => p.title),
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "donations",
      telephone: site.phone,
      email: site.email,
      areaServed: "PK",
      availableLanguage: ["English", "Urdu"],
    },
  ],
  sameAs: Object.values(site.social),
  potentialAction: {
    "@type": "DonateAction",
    name: `Donate to ${site.name}`,
    target: `${site.url}/donate`,
    recipient: { "@id": orgId },
  },
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": websiteId,
  url: site.url,
  name: site.name,
  description: site.seoDescription,
  inLanguage: "en-PK",
  publisher: { "@id": orgId },
};

export function webPageSchema(path: string, name: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${site.url}${path}#webpage`,
    url: `${site.url}${path}`,
    name,
    description,
    inLanguage: "en-PK",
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
