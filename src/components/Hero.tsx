"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, BadgeCheck, Droplets, MapPin, Play } from "lucide-react";
import { Fragment, useRef } from "react";
import { site, whatsappLink } from "@/lib/site";
import { FloatingShapes, Particles } from "./effects";
import { Pattern } from "./Pattern";
import { Scene } from "./Scene";

const ease = [0.22, 1, 0.36, 1] as const;
const lines = [
  ["Building", "hope"],
  ["across", "Pakistan."],
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yVisual = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const yText = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section
      id="home"
      ref={ref}
      className="relative isolate overflow-hidden pb-20 pt-32 sm:pt-36 lg:pb-28 lg:pt-40"
    >
      {/* Background */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute -left-32 -top-32 h-[520px] w-[520px] rounded-full bg-brand-200/50 blur-3xl" />
        <div className="absolute -right-24 top-24 h-[420px] w-[420px] rounded-full bg-gold-100 blur-3xl" />
        <div className="grain absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <Pattern className="absolute -right-40 -top-40 h-[640px] w-[640px] animate-spin-slow text-brand-700/[0.06]" />
        <Particles count={16} className="bg-gold-300" />
      </div>
      <FloatingShapes set="hero" className="-z-10" />

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 lg:grid-cols-[1.5fr_1fr] lg:gap-10">
        <motion.div style={{ y: yText, opacity: fade }} className="min-w-0">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease, delay: 0.2 }}
            className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-brand-400" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
            </span>
            Serving communities in all provinces of Pakistan
          </motion.p>

          <h1 className="mt-7 font-display text-[clamp(2.5rem,10.5vw,3.75rem)] lg:text-[clamp(3.5rem,5.6vw,5rem)] font-bold leading-[0.98] tracking-[-0.045em] text-ink">
            <span className="sr-only">Building hope across Pakistan, one well at a time.</span>
            <span aria-hidden className="block">
              {lines.map((line, li) => (
                <span key={li} className="block sm:whitespace-nowrap">
                  {line.map((word, wi) => {
                    const i = li * 2 + wi;
                    const accent = word === "hope";
                    return (
                      <Fragment key={word}>
                        <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                          <motion.span
                            className={`inline-block ${
                              accent
                                ? "relative pr-[0.06em] font-serif font-medium italic tracking-[-0.02em] text-brand-600"
                                : ""
                            }`}
                            initial={{ y: "110%" }}
                            animate={{ y: 0 }}
                            transition={{ duration: 1, ease, delay: 0.3 + i * 0.1 }}
                          >
                            {word}
                            {accent && (
                              <svg
                                viewBox="0 0 200 20"
                                preserveAspectRatio="none"
                                className="absolute -bottom-[0.02em] left-0 h-[0.16em] w-full text-gold-400"
                              >
                                <motion.path
                                  d="M2 14 C 50 4, 120 4, 198 12"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="6"
                                  strokeLinecap="round"
                                  initial={{ pathLength: 0 }}
                                  animate={{ pathLength: 1 }}
                                  transition={{ duration: 1, ease, delay: 1.1 }}
                                />
                              </svg>
                            )}
                          </motion.span>
                        </span>
                        {wi < line.length - 1 && " "}
                      </Fragment>
                    );
                  })}
                </span>
              ))}
            </span>
            <motion.span
              aria-hidden
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.85 }}
              className="mt-4 flex items-center gap-4 font-serif text-[clamp(1.5rem,2.4vw,2.25rem)] font-normal italic leading-none tracking-normal text-gold-500"
            >
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, ease, delay: 1 }}
                className="h-[2px] w-14 origin-left rounded-full bg-gold-400"
              />
              one well at a time
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 0.9 }}
            className="mt-8 max-w-xl text-lg font-light leading-relaxed text-muted"
          >
            We build water wells, mosques and schools and run medical camps for the families who
            need them most — from the deserts of Tharparkar to the valleys of Swat. Every project is
            documented, supervised and officially handed over.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 1.05 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-4 font-semibold text-white shadow-xl shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-700"
            >
              Start a project
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#projects"
              className="group inline-flex items-center gap-3 rounded-full px-5 py-4 font-semibold text-ink transition-colors hover:text-brand-700"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-md ring-1 ring-ink/5 transition-transform group-hover:scale-110">
                <Play size={16} className="ml-0.5 fill-brand-600 text-brand-600" />
              </span>
              See our work
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.3 }}
            className="mt-10 flex items-center gap-4"
          >
            <div className="flex -space-x-3">
              {["bg-brand-300", "bg-gold-300", "bg-sky-300", "bg-rose-300"].map((c, i) => (
                <span
                  key={i}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-cream text-xs font-bold text-ink/70 ${c}`}
                >
                  {["AK", "SF", "MR", "ZH"][i]}
                </span>
              ))}
            </div>
            <p className="text-sm text-muted">
              <strong className="font-semibold text-ink">2,400+ donors</strong> trust us with
              <br className="hidden sm:block" /> their sadaqah jariyah
            </p>
          </motion.div>
        </motion.div>

        {/* Visual */}
        <motion.div style={{ y: yVisual }} className="relative mx-auto w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.92, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.1, ease, delay: 0.4 }}
            className="relative aspect-[4/5] overflow-hidden rounded-[2.25rem] shadow-[0_40px_80px_-20px_rgba(8,69,45,0.35)] ring-1 ring-ink/5"
          >
            <Scene />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-900/70 to-transparent p-6 pt-20">
              <p className="flex items-center gap-1.5 text-sm font-medium text-white/85">
                <MapPin size={15} /> Mithi, Tharparkar · Sindh
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-white">
                Clean water, for generations.
              </p>
            </div>
          </motion.div>

          {/* Floating card: completed */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease, delay: 1.1 }}
            className="absolute -left-4 top-10 sm:-left-12"
          >
            <div className="flex animate-float items-center gap-3 rounded-2xl bg-white/90 p-3.5 pr-5 shadow-xl ring-1 ring-ink/5 backdrop-blur">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <BadgeCheck size={20} />
              </span>
              <div>
                <p className="text-xs text-muted">Just completed</p>
                <p className="text-sm font-semibold">Water well #1,251</p>
              </div>
            </div>
          </motion.div>

          {/* Floating card: funding progress */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease, delay: 1.3 }}
            className="absolute -right-3 bottom-32 w-56 sm:-right-10"
          >
            <div className="animate-float-slow rounded-2xl bg-white/90 p-4 shadow-xl ring-1 ring-ink/5 backdrop-blur">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">Masjid · Rajanpur</span>
                <span className="font-bold text-brand-600">72%</span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-brand-100">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 to-gold-400"
                  initial={{ width: 0 }}
                  animate={{ width: "72%" }}
                  transition={{ duration: 1.6, ease, delay: 1.7 }}
                />
              </div>
              <p className="mt-2 text-[11px] text-muted">PKR 1.08M of 1.5M raised</p>
            </div>
          </motion.div>

          {/* Floating chip */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 14, delay: 1.5 }}
            className="absolute -top-5 right-8 flex items-center gap-2 rounded-full bg-gold-400 px-4 py-2 text-sm font-semibold text-brand-900 shadow-lg"
          >
            <Droplets size={16} /> 600+ people / day
          </motion.div>
        </motion.div>
      </div>

      <p className="sr-only">{site.registration}</p>
    </section>
  );
}
