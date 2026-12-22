"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { steps } from "@/lib/site";
import { FloatingShapes, Highlight } from "./effects";
import { Reveal } from "./motion";

export function Process() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="process" className="relative overflow-x-clip py-20 sm:py-28">
      <FloatingShapes set="process" />
      <div className="relative mx-auto grid max-w-6xl gap-14 px-5 lg:grid-cols-[1fr_1.4fr]">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
            <span className="h-px w-8 bg-brand-400" />
            How we work
          </p>
          <h2 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Six clear steps from intention to <Highlight>impact</Highlight>
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-muted">
            A simple, accountable process. You stay informed at every stage, with photos, videos
            and reports straight from the site.
          </p>
        </Reveal>

        <div className="relative">
          <div aria-hidden className="absolute bottom-6 left-[19px] top-6 w-0.5 rounded-full bg-brand-100" />
          <motion.div
            aria-hidden
            style={{ scaleY: progress }}
            className="absolute bottom-6 left-[19px] top-6 w-0.5 origin-top rounded-full bg-gradient-to-b from-brand-500 to-gold-400"
          />
          <ol ref={ref} className="relative space-y-6 pl-14">
          {steps.map((s, i) => (
            <motion.li
              key={s.title}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <motion.span
                initial={{ scale: 0.5, backgroundColor: "#ffffff" }}
                whileInView={{ scale: 1, backgroundColor: "#0f7047" }}
                viewport={{ once: true, margin: "-140px" }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="absolute -left-14 top-5 flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-semibold text-white ring-4 ring-cream"
              >
                {String(i + 1).padStart(2, "0")}
              </motion.span>
              <div className="rounded-3xl border border-ink/5 bg-white p-6 transition-all duration-500 hover:translate-x-1 hover:shadow-[0_20px_50px_-30px_rgba(8,69,45,0.35)]">
                <h3 className="font-display text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
              </div>
            </motion.li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
