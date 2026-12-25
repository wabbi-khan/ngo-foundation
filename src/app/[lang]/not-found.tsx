import type { Metadata } from "next";
import Link from "next/link";
import { FloatingShapes } from "@/components/effects";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.meta.notFoundTitle, robots: { index: false, follow: true } };
}

export default async function NotFound() {
  const { lang, t } = await getI18n();
  const n = t.notFound;
  return (
    <>
      <Navbar />
      <main className="relative isolate flex min-h-[80vh] items-center overflow-hidden px-5 pt-32 pb-20">
        <FloatingShapes set="hero" className="-z-10" />
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-display text-[clamp(6rem,20vw,11rem)] font-extrabold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:2px_var(--color-brand-300)]">
            404
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight">
            {n.titleBefore} <span className="font-serif font-medium italic text-brand-600">{n.titleAccent}</span>
          </h1>
          <p className="mt-4 text-lg text-muted">{n.text}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href={`/${lang}`} className="rounded-full bg-brand-600 px-7 py-4 font-semibold text-white shadow-xl shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-700">
              {n.home}
            </Link>
            <Link href={`/${lang}/donate`} className="rounded-full bg-gold-400 px-7 py-4 font-semibold text-brand-900 transition-all hover:-translate-y-0.5 hover:bg-gold-300">
              {n.donate}
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
