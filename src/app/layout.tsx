import type { Metadata, Viewport } from "next";
import { Fraunces, Poppins } from "next/font/google";
import { MotionProvider } from "@/components/motion";
import { JsonLd, organizationSchema, websiteSchema } from "@/lib/seo";
import { site } from "@/lib/site";
import "./globals.css";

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

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Water Wells, Mosques & Schools in Pakistan`,
    template: `%s | ${site.name}`,
  },
  description: site.seoDescription,
  keywords: [
    "Hafsa Foundation",
    "NGO Pakistan",
    "charity Pakistan",
    "donate Pakistan",
    "water well donation Pakistan",
    "build a mosque Pakistan",
    "sadaqah jariyah",
    "zakat donation Pakistan",
    "Tharparkar water well",
    "school construction Pakistan",
    "medical camp Pakistan",
    "orphan sponsorship Pakistan",
    "ration drive Pakistan",
  ],
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  category: "nonprofit",
  alternates: { canonical: "/" },
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: "/",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.seoDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.tagline}`,
    description: site.seoDescription,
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

export const viewport: Viewport = {
  themeColor: "#0f7047",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-PK" className={`${poppins.variable} ${fraunces.variable} antialiased`}>
      <body className="min-h-full bg-cream font-sans text-ink">
        <JsonLd data={[organizationSchema, websiteSchema]} />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
