import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { FloatingShapes, Particles } from "@/components/effects";
import { Footer } from "@/components/Footer";
import { GalleryGrid } from "@/components/GalleryGrid";
import { Navbar } from "@/components/Navbar";
import { Pattern } from "@/components/Pattern";
import { ogLocale } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { en } from "@/i18n/dictionaries/en";
import { cloudName, getGalleryPhotos } from "@/lib/gallery";
import type { GalleryAlbum } from "@/lib/gallery-shared";
import { getProjects } from "@/lib/projects";
import { projectAlbum, projectText } from "@/lib/projects-shared";
import { breadcrumbSchema, JsonLd, languageAlternates, webPageSchema } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    title: t.gallery.metaTitle,
    description: t.gallery.metaDescription,
    alternates: languageAlternates(`/${lang}/gallery`),
    openGraph: {
      type: "website",
      locale: ogLocale[lang],
      siteName: t.name,
      url: `/${lang}/gallery`,
      title: t.gallery.metaTitle,
      description: t.gallery.metaDescription,
    },
    twitter: { card: "summary_large_image", title: t.gallery.metaTitle, description: t.gallery.metaDescription },
  };
}

export default async function GalleryPage() {
  const { lang, t } = await getI18n();
  const g = t.gallery;
  // Districts are saved in English from the admin page; show them in the page language.
  const [galleryPhotos, { projects }] = await Promise.all([getGalleryPhotos(), getProjects()]);
  const photos = galleryPhotos.map((p) => {
    const i = en.regions.indexOf(p.district);
    return i >= 0 ? { ...p, district: t.regions[i] ?? p.district } : p;
  });
  // Each project with extra photos gets its own tab (the homepage card links straight to it).
  const albums: GalleryAlbum[] = projects
    .filter((p) => p.photos.length > 0)
    .map((p) => {
      const text = projectText(p, lang);
      return {
        id: p.id,
        title: text.title,
        photos: projectAlbum(p).map((ph) => ({
          ...ph,
          caption: text.title,
          category: p.category,
          district: text.location,
          createdAt: "",
        })),
      };
    });

  return (
    <>
      <JsonLd
        data={[
          webPageSchema(lang, `/${lang}/gallery`, g.metaTitle, g.metaDescription),
          breadcrumbSchema([
            { name: t.donatePage.home, path: `/${lang}` },
            { name: t.nav.gallery, path: `/${lang}/gallery` },
          ]),
        ]}
      />
      <Navbar />
      <main>
        <section className="relative isolate overflow-hidden pb-12 pt-32 sm:pt-36">
          <div aria-hidden className="absolute inset-0 -z-10">
            <div className="absolute -start-32 -top-32 h-[460px] w-[460px] rounded-full bg-brand-200/50 blur-3xl" />
            <div className="absolute -end-24 top-10 h-[380px] w-[380px] rounded-full bg-gold-100 blur-3xl" />
            <div className="grain absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
            <Pattern className="absolute -end-40 -top-40 h-[560px] w-[560px] animate-spin-slow text-brand-700/[0.06]" />
            <Particles count={12} className="bg-gold-300" />
          </div>
          <FloatingShapes set="hero" className="-z-10" />

          <div className="mx-auto max-w-6xl px-5">
            <div className="animate-fade-up">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted">
                <Link href={`/${lang}`} className="hover:text-brand-700">
                  {t.donatePage.home}
                </Link>
                <ChevronRight size={14} className="rtl:-scale-x-100" />
                <span className="font-medium text-brand-700">{t.nav.gallery}</span>
              </nav>
              <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.04em] rtl:leading-[1.3]">
                {g.titleBefore}{" "}
                <span className="font-serif font-medium italic tracking-[-0.01em] text-brand-600">{g.titleAccent}</span>{" "}
                {g.titleAfter}
              </h1>
              <p className="mt-5 max-w-xl text-lg font-light leading-relaxed text-muted">{g.intro}</p>
            </div>
          </div>
        </section>

        <section aria-label={t.nav.gallery} className="relative pb-24">
          <div className="mx-auto max-w-6xl px-5">
            <GalleryGrid photos={photos} albums={albums} cloud={cloudName} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
