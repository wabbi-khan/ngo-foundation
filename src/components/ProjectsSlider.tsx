"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Droplets,
  HeartHandshake,
  Images,
  Landmark,
  MapPin,
  RotateCw,
  School,
  Stethoscope,
  Wheat,
} from "lucide-react";
import { type ImageLoader } from "next/image";
import { LoadingImage } from "./LoadingImage";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { cloudinaryUrl } from "@/lib/gallery-shared";
import { projectAlbum, projectText, projectTones, type Project } from "@/lib/projects-shared";
import { whatsappLink, type ProgramIcon } from "@/lib/site";
import { Arrow } from "./Arrow";
import { Pattern } from "./Pattern";

const icons: Record<ProgramIcon, typeof Droplets> = {
  droplets: Droplets,
  landmark: Landmark,
  school: School,
  stethoscope: Stethoscope,
  wheat: Wheat,
  heart: HeartHandshake,
};

const ease = [0.22, 1, 0.36, 1] as const;

/** The homepage projects, managed by the owner from the admin page. */
export function ProjectsSlider({ projects, cloud }: { projects: Project[]; cloud: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const distance = useMotionValue(0);
  const [height, setHeight] = useState<string>("320vh");
  const [active, setActive] = useState(0);
  // Photos that failed to load (e.g. deleted in Cloudinary) fall back to the illustration.
  const [broken, setBroken] = useState<string[]>([]);
  // Card turned over by tap or keyboard (mouse users flip by hovering).
  const [flipped, setFlipped] = useState<string | null>(null);
  const toggle = (id: string) => setFlipped((f) => (f === id ? null : id));
  const { t, rtl, lang } = useI18n();
  const loader = useCallback<ImageLoader>(({ src, width }) => cloudinaryUrl(cloud, src, width), [cloud]);
  const pt = t.projects;

  // Measure how far the track needs to travel; the section is made exactly
  // that much taller than the viewport so vertical scroll maps 1:1 to sideways movement.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const d = Math.max(0, track.scrollWidth - window.innerWidth);
      distance.set(d);
      setHeight(`calc(100vh + ${d}px)`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [distance]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  // In Arabic the cards start on the right, so the track moves the other way.
  const x = useTransform([smooth, distance], ([p, d]: number[]) => (rtl ? p * d : -p * d));
  const bar = useTransform(smooth, [0, 1], ["0%", "100%"]);

  useMotionValueEvent(scrollYProgress, "change", (p) =>
    setActive(Math.max(0, Math.min(projects.length - 1, Math.floor(p * projects.length)))),
  );

  return (
    <section
      id="projects"
      ref={sectionRef}
      style={{ height }}
      aria-labelledby="projects-title"
      className="relative bg-white"
    >
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pb-8 pt-24 sm:pt-28">
        <Pattern className="pointer-events-none absolute -end-48 top-1/2 h-[700px] w-[700px] -translate-y-1/2 text-brand-700/[0.04]" />

        {/* Heading row */}
        <div className="relative mx-auto flex w-full max-w-6xl flex-wrap items-end justify-between gap-6 px-5">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease }}
          >
            <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
              <span className="h-px w-8 bg-brand-400" />
              {pt.eyebrow}
            </p>
            <h2
              id="projects-title"
              className="mt-3 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-[-0.035em] sm:text-5xl lg:text-6xl rtl:leading-[1.3]"
            >
              {pt.titleBefore}{" "}
              <span className="font-serif font-medium italic tracking-[-0.01em] text-brand-600">
                {pt.titleAccent}
              </span>
            </h2>
          </motion.div>

          <div className="flex items-center gap-4" aria-hidden>
            <p className="font-display text-sm font-semibold tabular-nums text-ink">
              <motion.span
                key={active}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="inline-block text-2xl text-brand-600"
              >
                {String(active + 1).padStart(2, "0")}
              </motion.span>
              <span className="text-muted"> / {String(projects.length).padStart(2, "0")}</span>
            </p>
            <div className="h-1 w-28 overflow-hidden rounded-full bg-brand-100 sm:w-40">
              <motion.div
                style={{ width: bar }}
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-gold-400 rtl:bg-gradient-to-l"
              />
            </div>
          </div>
        </div>

        {/* Track */}
        <motion.div
          ref={trackRef}
          style={{ x }}
          className="relative mt-10 flex w-max gap-6 px-5 will-change-transform sm:mt-12 xl:px-[calc((100vw-72rem)/2+1.25rem)]"
        >
          {projects.map((p, i) => {
            const Icon = icons[p.category];
            const text = projectText(p, lang);
            const hasDescription = Boolean(text.description);
            const isFlipped = hasDescription && flipped === p.id;
            // Projects with extra photos open the gallery on their own tab.
            const photoCount = p.photos.length > 0 ? projectAlbum(p).length : 0;
            const galleryHref = `/${lang}/gallery?project=${encodeURIComponent(p.id)}`;
            return (
              <motion.article
                key={p.id}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease, delay: Math.min(i, 3) * 0.1 }}
                // Cards with a description flip over on hover (mouse) or tap / Enter (touch, keyboard).
                tabIndex={hasDescription ? 0 : undefined}
                aria-label={hasDescription ? `${text.title}: ${pt.flipHint}` : undefined}
                onPointerUp={(e) => hasDescription && e.pointerType !== "mouse" && toggle(p.id)}
                onKeyDown={(e) => {
                  if (hasDescription && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    toggle(p.id);
                  }
                }}
                className={`group w-[78vw] shrink-0 rounded-[2rem] [perspective:1600px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/40 sm:w-[400px] ${
                  hasDescription ? "cursor-pointer" : ""
                }`}
              >
                <div
                  className={`relative h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] motion-reduce:transition-none ${
                    hasDescription ? `group-hover:[transform:rotateY(180deg)] ${isFlipped ? "[transform:rotateY(180deg)]" : ""}` : ""
                  }`}
                >
                  {/* Front */}
                  <div
                    aria-hidden={isFlipped || undefined}
                    className="relative h-full overflow-hidden rounded-[2rem] bg-cream ring-1 ring-ink/5 transition-shadow duration-500 [backface-visibility:hidden] group-hover:shadow-[0_40px_80px_-40px_rgba(8,64,112,0.45)]"
                  >
                    <div
                      className={`relative h-[min(34vh,280px)] overflow-hidden bg-gradient-to-br ${projectTones[p.category]}`}
                    >
                      <div className="absolute inset-0 flex items-center justify-center transition-transform duration-700 ease-out group-hover:scale-110">
                        <Icon size={96} strokeWidth={0.9} className="text-brand-700/40" />
                      </div>
                      {p.image && !broken.includes(p.image.id) ? (
                        <>
                          <LoadingImage
                            loader={loader}
                            src={p.image.id}
                            alt={text.title}
                            fill
                            sizes="(min-width: 640px) 400px, 78vw"
                            onError={() => setBroken((b) => [...b, p.image!.id])}
                            className="object-cover group-hover:scale-110"
                          />
                          {/* Keeps the badges and number readable on any photo */}
                          <span className="absolute inset-0 bg-gradient-to-t from-brand-900/55 via-transparent to-brand-900/25" />
                        </>
                      ) : (
                        <Pattern className="absolute -bottom-20 -end-20 h-64 w-64 text-brand-800/10 transition-transform duration-[1.5s] group-hover:rotate-45" />
                      )}
                      <span
                        className={`absolute start-5 top-5 rounded-full px-3 py-1 text-xs font-semibold ${
                          p.status === "completed"
                            ? "bg-brand-600 text-white"
                            : "bg-gold-400 text-brand-900"
                        }`}
                      >
                        {pt.status[p.status]}
                      </span>
                      <span className="absolute end-5 top-5 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-ink backdrop-blur">
                        {p.year}
                      </span>
                      <span className="absolute bottom-4 start-5 font-display text-6xl font-bold text-white/70">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {photoCount > 0 && (
                        <span className="absolute bottom-5 end-5 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-brand-800 backdrop-blur">
                          <Images size={14} aria-hidden /> {photoCount}
                        </span>
                      )}
                    </div>
                    <div className="p-6 sm:p-7">
                      <p className="flex items-center gap-1.5 text-sm text-muted">
                        <MapPin size={15} className="text-brand-500" /> {text.location}
                      </p>
                      <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">{text.title}</h3>
                      <div className="mt-4 flex items-center justify-between gap-4 border-t border-ink/5 pt-4">
                        <p className="text-sm font-medium text-brand-700">{text.impact}</p>
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-ink/10 transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600">
                          {hasDescription ? (
                            <RotateCw size={16} aria-hidden className="transition-transform duration-500 group-hover:rotate-180" />
                          ) : photoCount > 0 ? (
                            <Images size={17} aria-hidden />
                          ) : (
                            <ArrowRight size={17} className="transition-transform duration-300 rtl:-scale-x-100 group-hover:-rotate-45 rtl:group-hover:rotate-45" />
                          )}
                        </span>
                      </div>
                    </div>
                    {/* No description: the whole card opens the project's photos */}
                    {!hasDescription && photoCount > 0 && (
                      <Link
                        href={galleryHref}
                        aria-label={fmt(pt.seePhotosAria, { project: text.title })}
                        className="absolute inset-0 z-10 rounded-[2rem] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/40"
                      />
                    )}
                  </div>

                  {/* Back: the description */}
                  {hasDescription && (
                    <div
                      aria-hidden={!isFlipped || undefined}
                      className="absolute inset-0 flex flex-col overflow-hidden rounded-[2rem] bg-brand-700 p-7 text-white shadow-[0_40px_80px_-40px_rgba(8,64,112,0.6)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
                    >
                      <Pattern className="pointer-events-none absolute -bottom-24 -end-24 h-72 w-72 text-white/[0.06]" />
                      <Icon size={120} strokeWidth={0.8} className="pointer-events-none absolute -end-4 -top-4 text-white/[0.07]" />
                      <div className="relative flex items-center gap-2 text-xs font-semibold">
                        <span
                          className={`rounded-full px-3 py-1 ${p.status === "completed" ? "bg-white/15 text-white" : "bg-gold-400 text-brand-900"}`}
                        >
                          {pt.status[p.status]}
                        </span>
                        <span className="rounded-full bg-white/10 px-3 py-1">{p.year}</span>
                      </div>
                      <h3 className="relative mt-5 font-display text-2xl font-semibold tracking-tight">{text.title}</h3>
                      <p className="relative mt-1.5 flex items-center gap-1.5 text-sm text-white/70">
                        <MapPin size={14} className="shrink-0 text-gold-300" /> {text.location}
                      </p>
                      <p className="relative mt-4 min-h-0 flex-1 overflow-y-auto whitespace-pre-line pe-1 text-[15px] leading-relaxed text-white/85">
                        {text.description}
                      </p>
                      {text.impact && (
                        <p className="relative mt-4 border-t border-white/15 pt-4 text-sm font-semibold text-gold-300">{text.impact}</p>
                      )}
                      {photoCount > 0 && (
                        <Link
                          href={galleryHref}
                          tabIndex={isFlipped ? 0 : -1}
                          aria-label={fmt(pt.seePhotosAria, { project: text.title })}
                          // Don't let the tap that follows the link flip the card back.
                          onPointerUp={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                          className="relative mt-4 inline-flex items-center gap-2 self-start rounded-full bg-gold-400 px-5 py-2.5 text-sm font-semibold text-brand-900 transition hover:-translate-y-0.5 hover:bg-gold-300"
                        >
                          <Images size={16} aria-hidden />
                          {fmt(pt.seePhotos, { count: photoCount })}
                          <ArrowRight size={15} aria-hidden className="rtl:-scale-x-100" />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}

          {/* Closing card */}
          <div className="flex w-[78vw] shrink-0 flex-col justify-between overflow-hidden rounded-[2rem] bg-brand-700 p-8 text-white sm:w-[400px]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">
                {pt.turn}
              </p>
              <p className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                {pt.nextBefore}{" "}
                <span className="font-serif font-medium italic text-gold-300">{pt.nextAccent}</span>
              </p>
              <p className="mt-4 text-white/75">
                {pt.nextText}
              </p>
            </div>
            <a
              href={whatsappLink(t.whatsapp.startProject)}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-8 inline-flex items-center justify-center gap-2 self-start rounded-full bg-gold-400 px-6 py-3.5 font-semibold text-brand-900 transition-all hover:-translate-y-0.5 hover:bg-gold-300"
            >
              {pt.startProject}
              <Arrow />
            </a>
          </div>
        </motion.div>

        <p className="relative mx-auto mt-8 w-full max-w-6xl px-5 text-xs font-medium uppercase tracking-[0.2em] text-muted">
          {pt.keepScrolling}
        </p>
      </div>
    </section>
  );
}
