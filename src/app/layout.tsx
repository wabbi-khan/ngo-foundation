import type { Metadata, Viewport } from "next";
import { Fraunces, Poppins } from "next/font/google";
import { MotionProvider } from "@/components/motion";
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
  description: site.description,
  keywords: [
    "NGO Pakistan",
    "charity Pakistan",
    "water well donation Pakistan",
    "build a mosque Pakistan",
    "sadaqah jariyah",
    "Tharparkar water well",
    "school construction Pakistan",
    "medical camp Pakistan",
    "zakat donation",
  ],
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: "/",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
  },
  robots: { index: true, follow: true },
  category: "nonprofit",
};

export const viewport: Viewport = {
  themeColor: "#fbf8f1",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-PK" className={`${poppins.variable} ${fraunces.variable} antialiased`}>
      <body className="min-h-full bg-cream font-sans text-ink">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
