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
import { JsonLd, webPageSchema } from "@/lib/seo";

const CREAM = "#fbf8f1";
const WHITE = "#ffffff";
const GREEN = "#08452d";

export default async function Home() {
  const { lang, t } = await getI18n();
  return (
    <>
      <JsonLd data={webPageSchema(lang, `/${lang}`, t.meta.homeTitle, t.meta.description)} />
      <Navbar />
      <main>
        <Hero />
        <WaveDivider bg={CREAM} fill={WHITE} />
        <ProjectsSlider />
        <WaveDivider bg={CREAM} fill={WHITE} flip />
        <RegionsMarquee />
        <Stats />
        <VelocityBand words={t.velocity} />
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
