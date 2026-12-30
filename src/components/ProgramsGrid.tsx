"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { type ImageLoader } from "next/image";
import { LoadingImage } from "./LoadingImage";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { cloudinaryUrl } from "@/lib/gallery-shared";
import { programText, type Program } from "@/lib/programs-shared";
import { projectTones } from "@/lib/projects-shared";
import { whatsappLink } from "@/lib/site";
import { categoryIcons } from "./admin-ui";
import { CurrencyNote, CurrencySwitcher, Price } from "./currency";
import { DetailIcon } from "./program-icons";

const ease = [0.22, 1, 0.36, 1] as const;
// Long words / URLs must wrap instead of pushing the layout wider.
const wrap = "break-words [overflow-wrap:anywhere]";

/** The "Our programs" cards; each opens a full sheet with the whole description and details. */
export function ProgramsGrid({ programs, cloud }: { programs: Program[]; cloud: string }) {
  const { lang, t } = useI18n();
  const pg = t.programs;
  const [open, setOpen] = useState<string | null>(null);
  const [broken, setBroken] = useState<string[]>([]);
  const loader = useCallback<ImageLoader>(({ src, width }) => cloudinaryUrl(cloud, src, width), [cloud]);
  const current = programs.find((p) => p.id === open);

  return (
    <>
      {programs.some((p) => p.price > 0) && (
        <div className="mt-10 flex justify-end">
          <CurrencySwitcher />
        </div>
      )}
      <ul className={`${programs.some((p) => p.price > 0) ? "mt-4" : "mt-14"} grid gap-5 sm:grid-cols-2 lg:grid-cols-3`}>
        {programs.map((p, i) => {
          const text = programText(p, lang);
          const Icon = categoryIcons[p.category];
          const showImage = p.image && !broken.includes(p.image.id);
          const summary = text.description.replace(/\s*\n+\s*/g, " ");
          return (
            <motion.li
              key={p.id}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease, delay: (i % 3) * 0.08 }}
              className="min-w-0"
            >
              <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink/5 bg-cream transition-all duration-500 hover:-translate-y-1.5 hover:border-brand-200 hover:bg-white hover:shadow-[0_30px_60px_-30px_rgba(8,64,112,0.35)]">
                {/* Photo (or illustration) */}
                <button
                  type="button"
                  onClick={() => setOpen(p.id)}
                  aria-label={fmt(pg.readMoreAria, { program: text.title })}
                  className={`relative block aspect-[16/10] w-full overflow-hidden bg-gradient-to-br ${projectTones[p.category]}`}
                >
                  <span className="absolute inset-0 flex items-center justify-center transition-transform duration-700 group-hover:scale-110">
                    <Icon size={72} strokeWidth={0.9} className="text-brand-700/35" />
                  </span>
                  {showImage && (
                    <LoadingImage
                      loader={loader}
                      src={p.image!.id}
                      alt={text.title}
                      fill
                      sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                      onError={() => setBroken((b) => [...b, p.image!.id])}
                      className="object-cover group-hover:scale-105"
                    />
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-brand-900/45 via-transparent to-transparent" />
                  <span className="absolute start-4 top-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/95 text-brand-600 shadow-sm transition-all duration-500 group-hover:rotate-[-8deg] group-hover:bg-brand-600 group-hover:text-white">
                    <Icon size={22} />
                  </span>
                </button>

                <div className="flex min-w-0 flex-1 flex-col p-6">
                  {text.tagline && (
                    <p className={`line-clamp-1 text-xs font-semibold uppercase tracking-[0.16em] text-gold-500 ${wrap}`}>
                      {text.tagline}
                    </p>
                  )}
                  <h3 className={`mt-1 line-clamp-2 font-display text-xl font-semibold leading-snug sm:text-2xl ${wrap}`}>
                    {text.title}
                  </h3>
                  {summary && <p className={`mt-3 line-clamp-3 leading-relaxed text-muted ${wrap}`}>{summary}</p>}

                  {text.details.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {text.details.slice(0, 2).map((d, j) => (
                        <li
                          key={j}
                          className="flex max-w-full items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-brand-800 ring-1 ring-ink/5"
                        >
                          <DetailIcon icon={d.icon} size={14} className="shrink-0 text-brand-500" />
                          <span className="truncate">{d.value}</span>
                        </li>
                      ))}
                      {text.details.length > 2 && (
                        <li className="rounded-full px-2 py-1.5 text-xs font-semibold text-muted">
                          {fmt(pg.moreDetails, { n: text.details.length - 2 })}
                        </li>
                      )}
                    </ul>
                  )}

                  <button
                    type="button"
                    onClick={() => setOpen(p.id)}
                    className="mt-4 self-start text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
                  >
                    {pg.readMore} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
                  </button>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink/5 pt-5">
                    <p className="min-w-0 text-sm">
                      {p.price > 0 && (
                        <>
                          <span className="text-muted">{pg.from} </span>
                          <Price
                            amount={p.price}
                            suffix={p.monthly && ` ${pg.perMonth}`}
                            className="font-semibold text-brand-700"
                          />
                        </>
                      )}
                    </p>
                    <a
                      href={whatsappLink(fmt(t.whatsapp.interested, { program: text.title }))}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={fmt(pg.enquire, { program: text.title })}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-ink/10 transition-all duration-300 group-hover:bg-gold-400 group-hover:ring-gold-400"
                    >
                      <ArrowUpRight
                        size={18}
                        className="transition-transform duration-300 rtl:-scale-x-100 group-hover:rotate-45 rtl:group-hover:-rotate-45"
                      />
                    </a>
                  </div>
                </div>
              </article>
            </motion.li>
          );
        })}
      </ul>

      <AnimatePresence>
        {current && (
          <ProgramSheet
            key={current.id}
            program={current}
            loader={loader}
            showImage={Boolean(current.image && !broken.includes(current.image.id))}
            onClose={() => setOpen(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/** Full program view, laid out like a flyer: photo, tagline, description, detail rows, price and actions. */
function ProgramSheet({
  program: p,
  loader,
  showImage,
  onClose,
}: {
  program: Program;
  loader: ImageLoader;
  showImage: boolean;
  onClose: () => void;
}) {
  const { lang, t } = useI18n();
  const pg = t.programs;
  const text = programText(p, lang);
  const Icon = categoryIcons[p.category];
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-brand-900/60 backdrop-blur-sm sm:items-center sm:p-6"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="program-sheet-title"
        initial={{ y: 48, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 48, opacity: 0, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem] md:flex-row"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={pg.close}
          className="absolute end-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-md backdrop-blur transition-colors hover:bg-white"
        >
          <X size={20} />
        </button>

        {/* Photo */}
        <div className={`relative aspect-[16/10] max-h-[34vh] w-full shrink-0 bg-gradient-to-br md:aspect-auto md:max-h-none md:w-[46%] ${projectTones[p.category]}`}>
          <span className="absolute inset-0 flex items-center justify-center">
            <Icon size={120} strokeWidth={0.8} className="text-brand-700/30" />
          </span>
          {showImage && p.image && (
            <LoadingImage
              loader={loader}
              src={p.image.id}
              alt={text.title}
              fill
              sizes="(min-width: 768px) 480px, 100vw"
              className="object-cover"
            />
          )}
          <span className="absolute inset-0 bg-gradient-to-t from-brand-900/40 via-transparent to-transparent md:bg-gradient-to-r rtl:md:bg-gradient-to-l md:from-transparent md:to-brand-900/10" />
        </div>

        {/* Text (scrolls on its own if long) */}
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-6 sm:p-9">
          {text.tagline && (
            <span className={`inline-block max-w-full rounded-full bg-gold-400 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand-900 ${wrap}`}>
              {text.tagline}
            </span>
          )}
          <h2 id="program-sheet-title" className={`mt-4 pe-10 font-display text-3xl font-bold leading-tight tracking-tight text-brand-800 sm:text-4xl rtl:leading-[1.35] ${wrap}`}>
            {text.title}
          </h2>
          {text.description && (
            <p className={`mt-5 whitespace-pre-line text-[15px] leading-relaxed text-ink/75 sm:text-base ${wrap}`}>{text.description}</p>
          )}

          {text.details.length > 0 && (
            <div className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">{pg.atAGlance}</p>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {text.details.map((d, i) => (
                  <li key={i} className="flex min-w-0 items-center gap-3 rounded-2xl bg-cream p-3 ring-1 ring-ink/5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white ring-4 ring-gold-100">
                      <DetailIcon icon={d.icon} size={20} />
                    </span>
                    <span className="min-w-0">
                      <span className={`block text-xs font-semibold text-muted ${wrap}`}>{d.label}</span>
                      <span className={`block font-semibold leading-snug text-brand-800 ${wrap}`}>{d.value}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-ink/5 pt-6">
            {p.price > 0 && (
              <p className="me-auto text-sm">
                <span className="text-muted">{pg.from} </span>
                <Price
                  amount={p.price}
                  suffix={p.monthly && <span className="text-sm font-semibold"> {pg.perMonth}</span>}
                  className="font-display text-xl font-bold text-brand-700"
                />
              </p>
            )}
            <a
              href={whatsappLink(fmt(t.whatsapp.interested, { program: text.title }))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 transition-colors hover:bg-brand-50"
            >
              {pg.askWhatsApp}
            </a>
            <Link
              href={`/${lang}/donate`}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:-translate-y-0.5 hover:bg-brand-700"
            >
              {t.nav.donateNow}
            </Link>
          </div>
          {p.price > 0 && <CurrencyNote className="mt-3" />}
        </div>
      </motion.div>
    </motion.div>
  );
}
