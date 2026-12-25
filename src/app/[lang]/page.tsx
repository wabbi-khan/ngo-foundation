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
import { JsonLd, webPageSchema } from "@/lib/seo";
import { site } from "@/lib/site";

const CREAM = "#fbf8f1";
const WHITE = "#ffffff";
const GREEN = "#08452d";

export default function Home() {
  return (
    <>
      <JsonLd data={webPageSchema("/", `${site.name} | Water Wells, Mosques & Schools in Pakistan`, site.seoDescription)} />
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
