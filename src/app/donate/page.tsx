import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { DonateForm } from "@/components/DonateForm";
import { FloatingShapes, Highlight, Particles } from "@/components/effects";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/motion";
import { Navbar } from "@/components/Navbar";
import { Pattern } from "@/components/Pattern";
import { breadcrumbSchema, faqSchema, JsonLd, webPageSchema } from "@/lib/seo";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Donate — Give Sadaqah & Zakat in Pakistan",
  description: `Donate Sadaqah or Zakat to ${site.name} by bank transfer or JazzCash. Fund wells, mosques, schools and medical camps across Pakistan.`,
  alternates: { canonical: "/donate" },
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: site.name,
    url: "/donate",
    title: `Donate to ${site.name}`,
    description: "Your Sadaqah and Zakat, turned into wells, schools and smiles across Pakistan.",
  },
  twitter: {
    card: "summary_large_image",
    title: `Donate to ${site.name}`,
    description: "Your Sadaqah and Zakat, turned into wells, schools and smiles across Pakistan.",
  },
  keywords: ["donate Pakistan", "zakat online Pakistan", "sadaqah donation", "JazzCash donation", "donate water well Pakistan"],
};

const faqs = [
  {
    q: "How do I know my donation arrived?",
    a: "After you pay, tap “Confirm on WhatsApp” and send your payment screenshot. Our team checks it against your reference number and replies with your receipt.",
  },
  {
    q: "Can I give Zakat?",
    a: "Yes. Choose “Zakat” as the type of giving and we record it separately, so it is only used for people who are eligible to receive Zakat.",
  },
  {
    q: "How does monthly giving work with bank transfer or JazzCash?",
    a: "Choose “Give monthly” and we'll send you a friendly WhatsApp reminder each month with your reference. You can also set up a standing order in your banking app.",
  },
  {
    q: "Can I donate from outside Pakistan?",
    a: "Yes. Use the IBAN and SWIFT code under Bank transfer from any international bank, or message us on WhatsApp and we'll help. Card payments are coming soon.",
  },
  {
    q: "Can I donate in someone's name?",
    a: "Of course. Fill in “On behalf of / in memory of” and we'll mention the name in your receipt and, for full projects, on the dedication plaque.",
  },
];

export default function DonatePage() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema("/donate", `Donate to ${site.name}`, `Give Sadaqah or Zakat to ${site.name} by bank transfer or JazzCash.`),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Donate", path: "/donate" },
          ]),
          faqSchema(faqs),
        ]}
      />
      <Navbar />
      <main>
        {/* Header */}
        <section className="relative isolate overflow-hidden pb-14 pt-32 sm:pt-36">
          <div aria-hidden className="absolute inset-0 -z-10">
            <div className="absolute -left-32 -top-32 h-[460px] w-[460px] rounded-full bg-brand-200/50 blur-3xl" />
            <div className="absolute -right-24 top-10 h-[380px] w-[380px] rounded-full bg-gold-100 blur-3xl" />
            <div className="grain absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
            <Pattern className="absolute -right-40 -top-40 h-[560px] w-[560px] animate-spin-slow text-brand-700/[0.06]" />
            <Particles count={12} className="bg-gold-300" />
          </div>
          <FloatingShapes set="hero" className="-z-10" />

          <div className="mx-auto max-w-6xl px-5">
            <Reveal>
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted">
                <Link href="/" className="hover:text-brand-700">
                  Home
                </Link>
                <ChevronRight size={14} />
                <span className="font-medium text-brand-700">Donate</span>
              </nav>
              <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.04em]">
                Your help turns into{" "}
                <span className="font-serif font-medium italic tracking-[-0.01em] text-brand-600">smiles</span>.
              </h1>
              <p className="mt-5 max-w-xl text-lg font-light leading-relaxed text-muted">
                Give <Highlight>Sadaqah or Zakat</Highlight> in under two minutes by bank transfer or
                JazzCash, and see exactly where it goes.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Form */}
        <section aria-label="Donation form" className="relative pb-20">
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
                Questions
              </p>
              <h2 id="faq-title" className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                Giving, made <Highlight>simple</Highlight>
              </h2>
              <p className="mt-5 text-muted">
                Still unsure?{" "}
                <a href={whatsappLink("Assalam-o-Alaikum! I have a question about donating.")} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline decoration-gold-400 decoration-2 underline-offset-4">
                  Ask us on WhatsApp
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
