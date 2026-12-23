import type { Metadata } from "next";
import Link from "next/link";
import { FloatingShapes } from "@/components/effects";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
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
            This page has <span className="font-serif font-medium italic text-brand-600">wandered off</span>
          </h1>
          <p className="mt-4 text-lg text-muted">The page you&apos;re looking for doesn&apos;t exist, but there&apos;s still plenty of good to do.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/" className="rounded-full bg-brand-600 px-7 py-4 font-semibold text-white shadow-xl shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-700">
              Back to home
            </Link>
            <Link href="/donate" className="rounded-full bg-gold-400 px-7 py-4 font-semibold text-brand-900 transition-all hover:-translate-y-0.5 hover:bg-gold-300">
              Donate
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
