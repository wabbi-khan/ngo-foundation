import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { DonateForm } from "@/components/DonateForm";
import { FloatingShapes, Highlight, Particles } from "@/components/effects";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/motion";
import { Navbar } from "@/components/Navbar";
import { Pattern } from "@/components/Pattern";
import { ogLocale } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { breadcrumbSchema, faqSchema, JsonLd, languageAlternates, webPageSchema } from "@/lib/seo";
import { whatsappLink } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    title: t.meta.donateTitle,
    description: t.meta.donateDescription,
    alternates: languageAlternates(`/${lang}/donate`),
    openGraph: {
      type: "website",
      locale: ogLocale[lang],
      siteName: t.name,
      url: `/${lang}/donate`,
      title: t.meta.donateOgTitle,
      description: t.meta.donateOgDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: t.meta.donateOgTitle,
      description: t.meta.donateOgDescription,
    },
    keywords: t.meta.donateKeywords,
  };
}

export default async function DonatePage() {
  const { lang, t } = await getI18n();
  const d = t.donatePage;
  const faqs = d.faqs;
  return (
    <>
      <JsonLd
        data={[
          webPageSchema(lang, `/${lang}/donate`, t.meta.donateOgTitle, d.schemaDescription),
          breadcrumbSchema([
            { name: d.home, path: `/${lang}` },
            { name: d.donate, path: `/${lang}/donate` },
          ]),
          faqSchema(faqs),
        ]}
      />
      <Navbar />
      <main>
        {/* Header */}
        <section className="relative isolate overflow-hidden pb-14 pt-32 sm:pt-36">
          <div aria-hidden className="absolute inset-0 -z-10">
            <div className="absolute -start-32 -top-32 h-[460px] w-[460px] rounded-full bg-brand-200/50 blur-3xl" />
            <div className="absolute -end-24 top-10 h-[380px] w-[380px] rounded-full bg-gold-100 blur-3xl" />
            <div className="grain absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
            <Pattern className="absolute -end-40 -top-40 h-[560px] w-[560px] animate-spin-slow text-brand-700/[0.06]" />
            <Particles count={12} className="bg-gold-300" />
          </div>
          <FloatingShapes set="hero" className="-z-10" />

          <div className="mx-auto max-w-6xl px-5">
            <Reveal>
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted">
                <Link href={`/${lang}`} className="hover:text-brand-700">
                  {d.home}
                </Link>
                <ChevronRight size={14} className="rtl:-scale-x-100" />
                <span className="font-medium text-brand-700">{d.donate}</span>
              </nav>
              <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.04em] rtl:leading-[1.3]">
                {d.titleBefore}{" "}
                <span className="font-serif font-medium italic tracking-[-0.01em] text-brand-600">{d.titleAccent}</span>
                {d.titleAfter}
              </h1>
              <p className="mt-5 max-w-xl text-lg font-light leading-relaxed text-muted">
                {d.introBefore} <Highlight>{d.introHighlight}</Highlight> {d.introAfter}
              </p>
            </Reveal>
          </div>
        </section>

        {/* Form */}
        <section aria-label={d.formLabel} className="relative pb-20">
          <div className="mx-auto max-w-6xl px-5">
            <DonateForm />
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-title" className="relative bg-white py-20 sm:py-24">
          <FloatingShapes set="programs" />
          <div className="relative mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-[1fr_1.5fr]">
            <Reveal>
              <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
                <span className="h-px w-8 bg-brand-400" />
                {d.faqEyebrow}
              </p>
              <h2 id="faq-title" className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                {d.faqTitleBefore} <Highlight>{d.faqTitleHighlight}</Highlight>
              </h2>
              <p className="mt-5 text-muted">
                {d.stillUnsure}{" "}
                <a href={whatsappLink(t.whatsapp.question)} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline decoration-gold-400 decoration-2 underline-offset-4">
                  {d.askWhatsApp}
                </a>
                .
              </p>
            </Reveal>
            <div className="space-y-3">
              {faqs.map((f, i) => (
                <Reveal key={f.q} delay={i * 0.06}>
                  <details className="group rounded-2xl bg-cream p-5 ring-1 ring-ink/5 transition-colors open:bg-brand-50 sm:p-6">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-brand-600 ring-1 ring-ink/5 transition-transform duration-300 group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
