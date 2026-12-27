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
import { getI18n } from "@/i18n/server";
import { cloudName } from "@/lib/gallery";
import { getProjects } from "@/lib/projects";
import { JsonLd, webPageSchema } from "@/lib/seo";

const CREAM = "#f5f9fc";
const WHITE = "#ffffff";
const NAVY = "#084070";

export default async function Home() {
  const { lang, t } = await getI18n();
  const { projects } = await getProjects();
  return (
    <>
      <JsonLd data={webPageSchema(lang, `/${lang}`, t.meta.homeTitle, t.meta.description)} />
      <Navbar />
      <main>
        <Hero />
        <WaveDivider bg={CREAM} fill={WHITE} />
        <ProjectsSlider projects={projects} cloud={cloudName} />
        <WaveDivider bg={CREAM} fill={WHITE} flip />
        <RegionsMarquee />
        <Stats />
        <VelocityBand words={t.velocity} />
        <About />
        <WaveDivider bg={CREAM} fill={WHITE} />
        <Programs />
        <WaveDivider bg={CREAM} fill={WHITE} flip />
        <Process />
        <WaveDivider bg={CREAM} fill={NAVY} />
        <WhyUs />
        <WaveDivider bg={CREAM} fill={NAVY} flip />
        <CallToAction />
      </main>
      <Footer />
    </>
  );
}
