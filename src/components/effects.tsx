"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useRef, type ReactNode } from "react";

/* ─────────────── Shapes ─────────────── */

type Kind = "star" | "crescent" | "drop" | "ring" | "plus" | "dots" | "leaf" | "squiggle";

function ShapeSvg({ kind }: { kind: Kind }) {
  switch (kind) {
    case "star": // eight-point star
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full" fill="currentColor">
          <path d="M20 2l4.6 6.9 8.1-1.6-1.6 8.1L38 20l-6.9 4.6 1.6 8.1-8.1-1.6L20 38l-4.6-6.9-8.1 1.6 1.6-8.1L2 20l6.9-4.6-1.6-8.1 8.1 1.6z" />
        </svg>
      );
    case "crescent":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full" fill="currentColor">
          <path d="M28 33A15 15 0 1 1 22 5a12 12 0 1 0 6 28z" />
        </svg>
      );
    case "drop":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full" fill="currentColor">
          <path d="M20 3c6 8.5 10 14.5 10 20a10 10 0 0 1-20 0c0-5.5 4-11.5 10-20z" />
        </svg>
      );
    case "ring":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="4">
          <circle cx="20" cy="20" r="15" />
        </svg>
      );
    case "plus":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
          <path d="M20 6v28M6 20h28" />
        </svg>
      );
    case "dots":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full" fill="currentColor">
          {[6, 20, 34].flatMap((x) => [6, 20, 34].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" />))}
        </svg>
      );
    case "leaf":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full" fill="currentColor">
          <path d="M6 34C6 16 18 6 36 6c0 18-10 30-28 30l-2-2zm4-2L28 14" />
        </svg>
      );
    case "squiggle":
      return (
        <svg viewBox="0 0 60 20" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
          <path d="M3 10c6-8 12-8 18 0s12 8 18 0 12-8 18 0" />
        </svg>
      );
  }
}

export type Floater = {
  kind: Kind;
  top: string;
  left: string;
  size: number;
  color: string; // tailwind text-* class
  dur?: number;
  delay?: number;
  rotate?: number;
  depth?: number; // parallax strength
};

function FloatShape({ f, scrollY }: { f: Floater; scrollY: ReturnType<typeof useSpring> }) {
  const reduce = useReducedMotion();
  const depth = f.depth ?? 40;
  const py = useTransform(scrollY, [0, 1], [depth, -depth]);
  return (
    <motion.div
      className={`absolute ${f.color}`}
      style={{ top: f.top, left: f.left, width: f.size, height: f.size, y: py }}
      initial={{ opacity: 0, scale: 0 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 120, damping: 12, delay: (f.delay ?? 0) * 0.4 }}
    >
      <motion.div
        className="h-full w-full"
        animate={
          reduce
            ? undefined
            : { y: [0, -16, 0], rotate: [0, f.rotate ?? 25, 0], scale: [1, 1.08, 1] }
        }
        transition={{
          duration: f.dur ?? 7,
          repeat: Infinity,
          ease: "easeInOut",
          delay: f.delay ?? 0,
        }}
      >
        <ShapeSvg kind={f.kind} />
      </motion.div>
    </motion.div>
  );
}

/** Decorative drifting shapes with gentle scroll parallax. Purely visual. */
export function FloatingShapes({ set, className = "" }: { set: keyof typeof shapeSets; className?: string }) {
  const items = shapeSets[set];
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 20 });
  return (
    <div ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {items.map((f, i) => (
        <FloatShape key={i} f={f} scrollY={smooth} />
      ))}
    </div>
  );
}

const shapeSets = {
  hero: [
    { kind: "star", top: "18%", left: "47%", size: 26, color: "text-gold-400", dur: 6, rotate: 90 },
    { kind: "drop", top: "72%", left: "4%", size: 22, color: "text-sky-300", dur: 5, delay: 0.5 },
    { kind: "ring", top: "84%", left: "40%", size: 30, color: "text-brand-300", dur: 8, delay: 1 },
    { kind: "plus", top: "12%", left: "88%", size: 18, color: "text-brand-400", dur: 6, delay: 0.3 },
    { kind: "dots", top: "60%", left: "52%", size: 36, color: "text-gold-300", dur: 9, delay: 0.8 },
    { kind: "crescent", top: "8%", left: "8%", size: 28, color: "text-brand-300", dur: 7, rotate: -20 },
    { kind: "leaf", top: "90%", left: "92%", size: 26, color: "text-brand-400", dur: 8, delay: 1.2 },
  ],
  stats: [
    { kind: "star", top: "10%", left: "3%", size: 22, color: "text-gold-400", dur: 6 },
    { kind: "squiggle", top: "82%", left: "88%", size: 54, color: "text-brand-300", dur: 7, rotate: 8 },
    { kind: "drop", top: "6%", left: "92%", size: 18, color: "text-sky-300", dur: 5 },
  ],
  about: [
    { kind: "crescent", top: "8%", left: "90%", size: 34, color: "text-gold-300", dur: 8, rotate: -25 },
    { kind: "dots", top: "78%", left: "2%", size: 40, color: "text-brand-200", dur: 9 },
    { kind: "plus", top: "88%", left: "55%", size: 18, color: "text-gold-400", dur: 6, delay: 1 },
  ],
  programs: [
    { kind: "ring", top: "6%", left: "60%", size: 34, color: "text-gold-300", dur: 8 },
    { kind: "leaf", top: "40%", left: "1%", size: 30, color: "text-brand-300", dur: 7, delay: 0.6 },
    { kind: "star", top: "92%", left: "80%", size: 24, color: "text-gold-400", dur: 6, rotate: 90 },
    { kind: "drop", top: "55%", left: "96%", size: 20, color: "text-sky-300", dur: 5, delay: 1 },
  ],
  process: [
    { kind: "squiggle", top: "70%", left: "6%", size: 70, color: "text-gold-300", dur: 8 },
    { kind: "star", top: "12%", left: "94%", size: 22, color: "text-brand-300", dur: 7 },
    { kind: "dots", top: "88%", left: "30%", size: 36, color: "text-brand-200", dur: 9, delay: 0.5 },
  ],
  why: [
    { kind: "star", top: "12%", left: "90%", size: 28, color: "text-gold-400/70", dur: 7, rotate: 90 },
    { kind: "crescent", top: "80%", left: "45%", size: 30, color: "text-white/20", dur: 9 },
    { kind: "plus", top: "70%", left: "4%", size: 20, color: "text-gold-300/60", dur: 6 },
    { kind: "drop", top: "20%", left: "40%", size: 18, color: "text-sky-300/50", dur: 5 },
  ],
  cta: [
    { kind: "star", top: "14%", left: "10%", size: 30, color: "text-gold-400", dur: 6, rotate: 90 },
    { kind: "drop", top: "70%", left: "88%", size: 26, color: "text-sky-400", dur: 5 },
    { kind: "crescent", top: "18%", left: "86%", size: 30, color: "text-brand-400", dur: 8 },
    { kind: "leaf", top: "75%", left: "8%", size: 28, color: "text-brand-400", dur: 7 },
    { kind: "dots", top: "45%", left: "94%", size: 34, color: "text-gold-300", dur: 9 },
  ],
} satisfies Record<string, Floater[]>;

/* ─────────────── Waves ─────────────── */

/** Animated layered wave divider. Normal: `bg` = colour above, `fill` = colour below. With `flip`, the wave hangs down: `fill` = colour above, `bg` = colour below. */
export function WaveDivider({ bg, fill, flip = false }: { bg: string; fill: string; flip?: boolean }) {
  const path =
    "M0 40 C 150 80 350 0 600 40 C 850 80 1050 0 1200 40 C 1350 80 1550 0 1800 40 C 2050 80 2250 0 2400 40 V100 H0Z";
  return (
    <div aria-hidden className={`relative z-[1] -my-px h-16 overflow-hidden sm:h-24 ${flip ? "rotate-180" : ""}`} style={{ background: bg }}>
      <svg viewBox="0 0 2400 100" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full w-[200%] animate-wave-slow opacity-40">
        <path d={path} fill={fill} />
      </svg>
      <svg viewBox="0 0 2400 100" preserveAspectRatio="none" className="absolute -bottom-px left-0 h-[80%] w-[200%] animate-wave">
        <path d={path} fill={fill} />
      </svg>
    </div>
  );
}

/* ─────────────── Scroll-velocity text band ─────────────── */

const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

function VelocityRow({ children, baseVelocity }: { children: ReactNode; baseVelocity: number }) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smoothVelocity, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(baseX, (v) => `${wrap(-25, -50, v)}%`);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = dir.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * f;
    baseX.set(baseX.get() + move);
  });

  return (
    <div dir="ltr" className="flex overflow-hidden whitespace-nowrap">
      <motion.div style={{ x }} className="flex whitespace-nowrap">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="flex items-center">
            {children}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

function BandWords({ words, outline }: { words: string[]; outline?: boolean }) {
  return (
    <>
      {words.map((w) => (
        <span key={w} className="flex items-center">
          <span
            className={`px-6 font-display text-[clamp(2.75rem,8vw,7rem)] font-extrabold uppercase leading-[1.1] tracking-[-0.04em] ${
              outline ? "text-transparent [-webkit-text-stroke:2px_var(--color-brand-600)]" : "text-brand-700"
            }`}
          >
            {w}
          </span>
          <svg viewBox="0 0 40 40" className="h-[clamp(1.5rem,4vw,3.5rem)] w-[clamp(1.5rem,4vw,3.5rem)] shrink-0 animate-spin-slow text-gold-400" fill="currentColor">
            <path d="M20 2l4.6 6.9 8.1-1.6-1.6 8.1L38 20l-6.9 4.6 1.6 8.1-8.1-1.6L20 38l-4.6-6.9-8.1 1.6 1.6-8.1L2 20l6.9-4.6-1.6-8.1 8.1 1.6z" />
          </svg>
        </span>
      ))}
    </>
  );
}

export function VelocityBand({ words }: { words: string[] }) {
  return (
    <section aria-label={words.join(", ")} className="overflow-hidden py-10 sm:py-14">
      <div aria-hidden className="-rotate-2 space-y-1">
        <VelocityRow baseVelocity={-2}>
          <BandWords words={words} />
        </VelocityRow>
        <VelocityRow baseVelocity={2}>
          <BandWords words={words} outline />
        </VelocityRow>
      </div>
    </section>
  );
}

/* ─────────────── Text effects ─────────────── */

/** Marker-style highlight that sweeps behind the words when scrolled into view. */
export function Highlight({ children, color = "bg-gold-300/60" }: { children: ReactNode; color?: string }) {
  return (
    <span className="relative isolate inline-block whitespace-nowrap">
      <motion.span
        aria-hidden
        className={`absolute inset-x-[-0.12em] bottom-[0.08em] -z-10 h-[0.42em] origin-left -skew-x-6 rtl:origin-right rounded-sm ${color}`}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
      />
      <span className="relative">{children}</span>
    </span>
  );
}

/** Hand-drawn circle that draws itself around the content. */
export function DrawnCircle({ children, color = "text-gold-400" }: { children: ReactNode; color?: string }) {
  return (
    <span className="relative inline-block">
      {children}
      <svg aria-hidden viewBox="0 0 220 80" preserveAspectRatio="none" className={`pointer-events-none absolute -inset-x-[12%] -inset-y-[22%] h-[144%] w-[124%] ${color}`}>
        <motion.path
          d="M30 44 C 28 16, 190 8, 205 36 C 218 62, 60 76, 22 56 C 6 46, 30 22, 70 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1.3, ease: "easeInOut", delay: 0.4 }}
        />
      </svg>
    </span>
  );
}

/** Curly arrow doodle that draws in. */
export function DoodleArrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 80" className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <motion.path
        d="M8 12 C 40 6, 70 20, 60 40 C 52 56, 30 46, 44 34 C 60 22, 92 40, 104 64"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: "easeInOut", delay: 0.3 }}
      />
      <motion.path
        d="M92 62 L105 66 L108 52"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 1.4 }}
      />
    </svg>
  );
}

/** Small light motes rising through a section. */
export function Particles({ count = 14, className = "bg-gold-300" }: { count?: number; className?: string }) {
  const motes = Array.from({ length: count }, (_, i) => ({
    left: `${(i * 37) % 100}%`,
    size: 4 + ((i * 7) % 6),
    dur: 9 + ((i * 13) % 9),
    delay: -((i * 3.1) % 12),
  }));
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {motes.map((m, i) => (
        <span
          key={i}
          className={`absolute bottom-[-10px] animate-rise rounded-full opacity-0 ${className}`}
          style={{
            left: m.left,
            width: m.size,
            height: m.size,
            animationDuration: `${m.dur}s`,
            animationDelay: `${m.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
