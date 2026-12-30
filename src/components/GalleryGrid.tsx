"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, ImageIcon, ImageOff, Loader2, MapPin, X } from "lucide-react";
import Image, { type ImageLoader } from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import {
  blurUrl,
  categoryLabel,
  cloudinaryUrl,
  galleryCategories,
  type GalleryAlbum,
  type GalleryCategory,
  type GalleryPhoto,
} from "@/lib/gallery-shared";

const PAGE = 12;
const ease = [0.22, 1, 0.36, 1] as const;

/** Bento layout: every 7th photo is featured large, wide photos span two columns, tall ones two rows. */
function tileClass(p: GalleryPhoto, i: number) {
  const ratio = p.width / p.height;
  if (i % 7 === 0) return "col-span-2 row-span-2";
  if (ratio > 1.45) return "col-span-2";
  if (ratio < 0.8) return "row-span-2";
  return "";
}

type Filter = GalleryCategory | "all" | `project:${string}`;

/**
 * Applies ?project=<id> from the URL (the homepage project cards link here).
 * It lives in its own Suspense boundary so the rest of the gallery stays in the prerendered page.
 */
function ProjectFromUrl({ albums, onProject }: { albums: GalleryAlbum[]; onProject: (id: string) => void }) {
  const id = useSearchParams().get("project");
  useEffect(() => {
    if (id && albums.some((a) => a.id === id)) onProject(id);
  }, [id, albums, onProject]);
  return null;
}

export function GalleryGrid({ photos, albums = [], cloud }: { photos: GalleryPhoto[]; albums?: GalleryAlbum[]; cloud: string }) {
  const { t, rtl } = useI18n();
  const g = t.gallery;
  const [filter, setFilterState] = useState<Filter>("all");
  const [visible, setVisible] = useState(PAGE);
  const barRef = useRef<HTMLDivElement>(null);

  // Keeps the address bar in step, so a project's tab can be shared or bookmarked.
  const setFilter = useCallback((f: Filter) => {
    setFilterState(f);
    const url = new URL(window.location.href);
    if (f.startsWith("project:")) url.searchParams.set("project", f.slice(8));
    else url.searchParams.delete("project");
    window.history.replaceState(null, "", url);
  }, []);
  const openProject = useCallback((id: string) => {
    setFilterState(`project:${id}`);
    setVisible(PAGE);
    barRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);
  const [open, setOpen] = useState<number | null>(null);

  // Images come straight from Cloudinary at the exact width each screen needs, as WebP/AVIF.
  const loader = useCallback<ImageLoader>(({ src, width }) => cloudinaryUrl(cloud, src, width), [cloud]);
  const titles = t.programs.items.map((p) => p.title);
  const select = (f: Filter) => {
    setFilter(f);
    setVisible(PAGE);
  };
  const label = (c: GalleryCategory) => categoryLabel(c, titles, g.other);

  // Gallery photos plus every project's photos (a project cover may already be in the gallery).
  const everything = useMemo(() => {
    const seen = new Set(photos.map((p) => p.id));
    const extra = albums.flatMap((a) => a.photos).filter((p) => !seen.has(p.id) && (seen.add(p.id), true));
    return [...photos, ...extra];
  }, [photos, albums]);
  // Only offer filters for categories that actually have photos.
  const usedCategories = useMemo(() => galleryCategories.filter((c) => everything.some((p) => p.category === c)), [everything]);
  const album = filter.startsWith("project:") ? albums.find((a) => a.id === filter.slice(8)) : undefined;
  const filtered = useMemo(
    () => (album ? album.photos : filter === "all" || filter.startsWith("project:") ? everything : everything.filter((p) => p.category === filter)),
    [album, everything, filter],
  );
  const shown = filtered.slice(0, visible);

  if (everything.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg animate-fade-up flex-col items-center rounded-[2rem] bg-white px-8 py-16 text-center ring-1 ring-ink/5">
        <span className="flex h-16 w-16 animate-float items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <ImageIcon size={30} />
        </span>
        <p className="mt-6 font-display text-2xl font-semibold">{g.empty}</p>
        <p className="mt-2 text-muted">{g.emptyText}</p>
      </div>
    );
  }

  return (
    <>
      <Suspense fallback={null}>
        <ProjectFromUrl albums={albums} onProject={openProject} />
      </Suspense>
      <div ref={barRef} className="mb-8 animate-fade-up scroll-mt-28 [animation-delay:150ms]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {usedCategories.length > 1 || albums.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {(["all", ...(usedCategories.length > 1 ? usedCategories : [])] as const).map((c) => (
                <FilterChip key={c} active={filter === c} onClick={() => select(c)}>
                  {c === "all" ? g.all : label(c)}
                </FilterChip>
              ))}
              {albums.map((a) => (
                <FilterChip key={a.id} active={filter === `project:${a.id}`} onClick={() => select(`project:${a.id}`)}>
                  {a.title}
                </FilterChip>
              ))}
            </div>
          ) : (
            <span />
          )}
          <p className="text-sm font-medium text-muted">{fmt(g.photos, { count: filtered.length })}</p>
        </div>
        {album && (
          <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight rtl:leading-[1.3]">
            {fmt(g.projectPhotos, { project: album.title })}
          </h2>
        )}
      </div>

      <motion.ul
        layout
        className="grid grid-flow-dense auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[200px] sm:gap-4 md:grid-cols-3 lg:auto-rows-[220px] lg:grid-cols-4"
      >
        {/* initial={false}: tiles are visible in the server HTML; a CSS fade-up plays straight away. */}
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((p, i) => {
            const tile = tileClass(p, i);
            const alt = p.caption || label(p.category);
            return (
              <motion.li
                key={p.id}
                layout
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, ease }}
                style={{ animationDelay: `${200 + Math.min(i % PAGE, 8) * 60}ms` }}
                className={`group relative animate-fade-up overflow-hidden rounded-2xl ring-1 ring-ink/5 sm:rounded-3xl ${tile}`}
              >
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={fmt(g.open, { caption: alt })}
                  className="absolute inset-0 h-full w-full cursor-zoom-in"
                >
                  <TileImage
                    loader={loader}
                    id={p.id}
                    alt={alt}
                    sizes={
                      tile.includes("col-span-2")
                        ? "(min-width:1024px) 50vw, (min-width:768px) 66vw, 100vw"
                        : "(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw"
                    }
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-brand-900/85 via-brand-900/10 to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100" />
                  <span className="absolute end-3 top-3 flex h-9 w-9 scale-75 items-center justify-center rounded-full bg-white/90 text-brand-700 opacity-0 shadow transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                    <Expand size={16} />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 p-3 text-start sm:p-4">
                    <span className="inline-block rounded-full bg-gold-400 px-2.5 py-0.5 text-[11px] font-semibold text-brand-900">
                      {label(p.category)}
                    </span>
                    {p.caption && (
                      <span className="mt-1.5 line-clamp-2 block text-sm font-semibold text-white sm:translate-y-2 sm:opacity-0 sm:transition-all sm:duration-500 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
                        {p.caption}
                      </span>
                    )}
                    {p.district && (
                      <span className="mt-1 flex items-center gap-1 text-xs text-white/85">
                        <MapPin size={12} /> {p.district}
                      </span>
                    )}
                  </span>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>

      {visible < filtered.length && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-brand-700 shadow-sm ring-1 ring-ink/10 transition-all hover:-translate-y-0.5 hover:ring-brand-300"
          >
            {g.loadMore}
          </button>
        </div>
      )}

      <AnimatePresence>
        {open !== null && shown[open] && (
          <Lightbox photos={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} cloud={cloud} label={label} rtl={rtl} />
        )}
      </AnimatePresence>
    </>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`relative max-w-full rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
        active ? "text-white" : "bg-white text-ink/70 ring-1 ring-ink/10 hover:text-brand-700 hover:ring-brand-200"
      }`}
    >
      {active && (
        <motion.span
          layoutId="gallery-filter"
          className="absolute inset-0 rounded-full bg-brand-600 shadow-lg shadow-brand-600/25"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
      <span className="relative flex min-w-0 items-center">
        <span className="truncate">{children}</span>
      </span>
    </button>
  );
}

/** Shimmer + spinner until the photo arrives, then the photo fades in. */
function TileImage({ loader, id, alt, sizes }: { loader: ImageLoader; id: string; alt: string; sizes: string }) {
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");
  return (
    <>
      <span
        aria-hidden
        className={`absolute inset-0 bg-[linear-gradient(110deg,var(--color-brand-100)_30%,var(--color-brand-50)_50%,var(--color-brand-100)_70%)] bg-[length:200%_100%] ${
          state === "loading" ? "animate-shimmer" : ""
        }`}
      />
      {state !== "error" && (
        <Image
          loader={loader}
          src={id}
          alt={alt}
          fill
          sizes={sizes}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          className={`object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-[1.06] ${
            state === "loaded" ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      {state === "loading" && (
        <span aria-hidden className="absolute inset-0 flex items-center justify-center text-brand-500">
          <Loader2 size={26} className="animate-spin" />
        </span>
      )}
      {state === "error" && (
        <span aria-hidden className="absolute inset-0 flex items-center justify-center text-brand-300">
          <ImageOff size={30} />
        </span>
      )}
    </>
  );
}

function LightboxImage({ cloud, id, alt }: { cloud: string; id: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded && (
        <span aria-hidden className="absolute inset-0 flex items-center justify-center text-white/70">
          <Loader2 size={34} className="animate-spin" />
        </span>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- responsive srcset served straight from Cloudinary */}
      <img
        src={cloudinaryUrl(cloud, id, 1600)}
        srcSet={[800, 1200, 1600, 2200].map((w) => `${cloudinaryUrl(cloud, id, w)} ${w}w`).join(", ")}
        sizes="(min-width: 1024px) 80vw, 100vw"
        alt={alt}
        draggable={false}
        ref={(el) => {
          if (el?.complete && el.naturalWidth) setLoaded(true);
        }}
        onLoad={() => setLoaded(true)}
        className="relative h-full w-full select-none rounded-2xl bg-contain bg-center bg-no-repeat object-contain"
        style={{ backgroundImage: `url(${blurUrl(cloud, id)})` }}
      />
    </>
  );
}

function Lightbox({
  photos,
  index,
  onIndex,
  onClose,
  cloud,
  label,
  rtl,
}: {
  photos: GalleryPhoto[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  cloud: string;
  label: (c: GalleryCategory) => string;
  rtl: boolean;
}) {
  const { t } = useI18n();
  const g = t.gallery;
  const p = photos[index];
  const alt = p.caption || label(p.category);
  const closeRef = useRef<HTMLButtonElement>(null);
  const go = useCallback((d: number) => onIndex((index + d + photos.length) % photos.length), [index, onIndex, photos.length]);

  useEffect(() => {
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // In Arabic the next photo is to the left.
      if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [go, onClose, rtl]);

  const stop = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex flex-col bg-brand-900/95 backdrop-blur-md"
    >
      <div className="flex items-center justify-between p-4 text-white/80 sm:p-6" onClick={stop}>
        <span className="text-sm font-medium tabular-nums">{fmt(g.counter, { n: index + 1, total: photos.length })}</span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={g.close}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <X size={22} />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={p.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease }}
            drag={photos.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) < 80) return;
              const swipedLeft = info.offset.x < 0;
              go(swipedLeft !== rtl ? 1 : -1);
            }}
            onClick={stop}
            className="relative h-full max-h-[76vh] w-full max-w-5xl touch-pan-y"
          >
            <LightboxImage cloud={cloud} id={p.id} alt={alt} />
          </motion.div>
        </AnimatePresence>

        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                stop(e);
                go(-1);
              }}
              aria-label={g.previous}
              className="absolute start-5 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 sm:flex"
            >
              <ChevronLeft size={24} className="rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                stop(e);
                go(1);
              }}
              aria-label={g.next}
              className="absolute end-5 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 sm:flex"
            >
              <ChevronRight size={24} className="rtl:-scale-x-100" />
            </button>
          </>
        )}
      </div>

      <div className="p-5 text-center text-white sm:p-7" onClick={stop}>
        <span className="inline-block rounded-full bg-gold-400 px-3 py-1 text-xs font-semibold text-brand-900">{label(p.category)}</span>
        {p.caption && <p className="mx-auto mt-2 max-w-2xl font-display text-lg font-semibold">{p.caption}</p>}
        {p.district && (
          <p className="mt-1 inline-flex items-center gap-1 text-sm text-white/70">
            <MapPin size={14} /> {p.district}
          </p>
        )}
      </div>
    </motion.div>
  );
}
