import { VelocityBand, WaveDivider } from "@/components/effects";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";
import { Process } from "@/components/Process";
import { ProjectsSlider } from "@/components/ProjectsSlider";
import {
  About,
  CallToAction,
  Programs,
  RegionsMarquee,
  Stats,
  WhyUs,
} from "@/components/Sections";
import { programs, site } from "@/lib/site";

const CREAM = "#fbf8f1";
const WHITE = "#ffffff";
const GREEN = "#08452d";

// Structured data helps Google show rich results for the organisation.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: site.name,
  url: site.url,
  description: site.description,
  email: site.email,
  telephone: site.phone,
  areaServed: { "@type": "Country", name: "Pakistan" },
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address,
    addressCountry: "PK",
  },
  sameAs: Object.values(site.social),
  knowsAbout: programs.map((p) => p.title),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main>
        <Hero />
        <WaveDivider bg={CREAM} fill={WHITE} />
        <ProjectsSlider />
        <WaveDivider bg={CREAM} fill={WHITE} flip />
        <RegionsMarquee />
        <Stats />
        <VelocityBand words={["Water", "Education", "Health", "Faith", "Hope"]} />
        <About />
        <WaveDivider bg={CREAM} fill={WHITE} />
        <Programs />
        <WaveDivider bg={CREAM} fill={WHITE} flip />
        <Process />
        <WaveDivider bg={CREAM} fill={GREEN} />
        <WhyUs />
        <WaveDivider bg={CREAM} fill={GREEN} flip />
        <CallToAction />
      </main>
      <Footer />
    </>
  );
}
