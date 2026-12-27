"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Droplets,
  HeartHandshake,
  ImagePlus,
  Landmark,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  School,
  Stethoscope,
  Trash2,
  Wheat,
  X,
} from "lucide-react";
import type { User } from "firebase/auth";
import { useEffect, useRef, useState } from "react";
import { cloudinaryUrl } from "@/lib/gallery-shared";
import { deleteProjectImage, saveProjects, signProjectUpload } from "@/lib/projects-actions";
import {
  MAX_PROJECTS,
  projectCategories,
  projectTones,
  type Project,
  type ProjectStatus,
  type ProjectText,
  DESCRIPTION_MAX,
} from "@/lib/projects-shared";
import type { ProgramIcon } from "@/lib/site";
import { categoryNames, inputClass, kb, toWebp, upload } from "./admin-shared";

const icons: Record<ProgramIcon, typeof Droplets> = {
  droplets: Droplets,
  landmark: Landmark,
  school: School,
  stethoscope: Stethoscope,
  wheat: Wheat,
  heart: HeartHandshake,
};

const statusNames: Record<ProjectStatus, string> = { completed: "Completed", inProgress: "In progress" };
const emptyText: ProjectText = { title: "", location: "", impact: "", description: "" };

const newProject = (): Project => ({
  id: `p-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
  status: "completed",
  year: String(new Date().getFullYear()),
  category: "droplets",
  en: { ...emptyText },
  ar: { ...emptyText },
});

/** Cover photo, or the coloured illustration used when a project has no photo (or it can't load). */
function Cover({ project, cloud, src, className = "" }: { project: Project; cloud: string; src?: string; className?: string }) {
  const Icon = icons[project.category];
  const url = src ?? (project.image ? cloudinaryUrl(cloud, project.image.id, 600) : undefined);
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <div className={`overflow-hidden bg-gradient-to-br ${projectTones[project.category]} ${className}`}>
      <div className="absolute inset-0 flex items-center justify-center">
        <Icon strokeWidth={1} className="h-1/2 w-1/2 text-brand-700/40" />
      </div>
      {url && failed !== url && (
        // eslint-disable-next-line @next/next/no-img-element -- admin preview, straight from Cloudinary or the chosen file
        <img src={url} alt="" onError={() => setFailed(url)} className="absolute inset-0 h-full w-full object-cover" />
      )}
    </div>
  );
}

/* ─────────── list ─────────── */

export function AdminProjects({
  user,
  initial,
  saved,
  cloud,
  districts,
}: {
  user: User;
  initial: Project[];
  saved: boolean;
  cloud: string;
  districts: string[];
}) {
  const [list, setList] = useState(initial);
  const [isSaved, setIsSaved] = useState(saved);
  const [editing, setEditing] = useState<{ project: Project; isNew: boolean } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  /** Saves the whole list; returns an error message, or null when it worked. */
  const persist = async (next: Project[], done: string): Promise<string | null> => {
    setError("");
    setMessage("");
    const res = await saveProjects(await user.getIdToken(), next);
    if (!res.ok) {
      setError(res.error);
      return res.error;
    }
    setList(res.data);
    setIsSaved(true);
    setMessage(done);
    return null;
  };

  const move = async (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    setBusy(list[i].id);
    await persist(next, "Order saved. The homepage shows projects in this order.");
    setBusy(null);
  };

  const remove = async (p: Project) => {
    if (!confirm(`Delete “${p.en.title}” from the homepage? This can't be undone.`)) return;
    setBusy(p.id);
    const err = await persist(
      list.filter((x) => x.id !== p.id),
      `“${p.en.title}” deleted.`,
    );
    if (!err && p.image) await deleteProjectImage(await user.getIdToken(), p.image.id);
    setBusy(null);
  };

  /** Called by the editor once its photo (if any) is uploaded. */
  const saveOne = async (project: Project, isNew: boolean, oldImage?: string) => {
    const next = isNew ? [project, ...list] : list.map((x) => (x.id === project.id ? project : x));
    const err = await persist(next, isNew ? `“${project.en.title}” added to the homepage.` : `“${project.en.title}” updated.`);
    if (!err) {
      if (oldImage && oldImage !== project.image?.id) await deleteProjectImage(await user.getIdToken(), oldImage);
      setEditing(null);
    }
    return err;
  };

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Homepage projects</h1>
          <p className="mt-1 text-sm text-muted">
            These appear in the “Recent projects” slider on the homepage, in this order. Changes go live straight away.
          </p>
        </div>
        <button
          type="button"
          disabled={list.length >= MAX_PROJECTS || busy !== null}
          onClick={() => setEditing({ project: newProject(), isNew: true })}
          className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:-translate-y-0.5 hover:bg-brand-700 disabled:translate-y-0 disabled:opacity-50"
        >
          <Plus size={18} /> Add project
        </button>
      </div>

      {!isSaved && (
        <div className="mt-6 flex gap-3 rounded-2xl bg-brand-50 p-4 text-sm text-brand-900 ring-1 ring-brand-200">
          <AlertTriangle size={20} className="shrink-0 text-brand-600" />
          <p>
            These are the <strong>sample projects</strong> that came with the website. Edit or delete them, or add your own.
            Your first change replaces the samples on the homepage.
          </p>
        </div>
      )}

      <div aria-live="polite" className="min-h-6">
        {message && <p className="mt-4 text-sm font-medium text-brand-700">{message}</p>}
        {error && <p className="mt-4 text-sm font-medium text-rose-600">{error}</p>}
      </div>

      {list.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-white p-8 text-center text-sm text-muted ring-1 ring-ink/5">
          No projects yet. The homepage slider only shows the “Your project could be next” card until you add one.
        </p>
      ) : (
        <ol className="mt-4 space-y-3">
          <AnimatePresence initial={false}>
            {list.map((p, i) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -30 }}
                className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-3 ring-1 ring-ink/5 sm:flex-nowrap"
              >
                <span className="w-6 text-center font-display text-sm font-semibold text-muted tabular-nums">{i + 1}</span>
                <Cover project={p} cloud={cloud} className="relative h-16 w-24 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.en.title}</p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-muted">
                    <MapPin size={13} className="shrink-0 text-brand-500" /> {p.en.location} · {p.year}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    <span
                      className={`rounded-full px-2 py-0.5 ${p.status === "completed" ? "bg-brand-600 text-white" : "bg-gold-400 text-brand-900"}`}
                    >
                      {statusNames[p.status]}
                    </span>
                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-brand-700">{categoryNames[p.category]}</span>
                    {p.en.description && <span className="rounded-full bg-cream px-2 py-0.5 text-ink/70 ring-1 ring-ink/10">Flips to description</span>}
                    {!p.ar.title && <span className="rounded-full bg-gold-100 px-2 py-0.5 text-brand-900">No Arabic text</span>}
                  </div>
                </div>
                <div className="ms-auto flex items-center gap-1">
                  {busy === p.id ? (
                    <Loader2 size={18} className="mx-3 animate-spin text-brand-600" />
                  ) : (
                    <>
                      <IconButton label="Move up" disabled={i === 0 || busy !== null} onClick={() => move(i, -1)}>
                        <ArrowUp size={16} />
                      </IconButton>
                      <IconButton label="Move down" disabled={i === list.length - 1 || busy !== null} onClick={() => move(i, 1)}>
                        <ArrowDown size={16} />
                      </IconButton>
                      <IconButton label={`Edit ${p.en.title}`} disabled={busy !== null} onClick={() => setEditing({ project: p, isNew: false })}>
                        <Pencil size={16} />
                      </IconButton>
                      <IconButton label={`Delete ${p.en.title}`} danger disabled={busy !== null} onClick={() => remove(p)}>
                        <Trash2 size={16} />
                      </IconButton>
                    </>
                  )}
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      )}

      <AnimatePresence>
        {editing && (
          <ProjectEditor
            key={editing.project.id}
            initial={editing.project}
            isNew={editing.isNew}
            cloud={cloud}
            districts={districts}
            user={user}
            onCancel={() => setEditing(null)}
            onSave={saveOne}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

function IconButton({
  label,
  danger,
  disabled,
  onClick,
  children,
}: {
  label: string;
  danger?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors disabled:opacity-30 ${
        danger ? "text-rose-600 hover:bg-rose-50" : "text-ink/60 hover:bg-brand-50 hover:text-brand-700"
      }`}
    >
      {children}
    </button>
  );
}

/* ─────────── editor ─────────── */

function ProjectEditor({
  initial,
  isNew,
  cloud,
  districts,
  user,
  onCancel,
  onSave,
}: {
  initial: Project;
  isNew: boolean;
  cloud: string;
  districts: string[];
  user: User;
  onCancel: () => void;
  onSave: (project: Project, isNew: boolean, oldImage?: string) => Promise<string | null>;
}) {
  const [draft, setDraft] = useState(initial);
  const [file, setFile] = useState<{ file: File; preview: string } | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [addToGallery, setAddToGallery] = useState(true);
  const [district, setDistrict] = useState(() => districts.find((d) => initial.en.location.includes(d)) ?? "");
  const [step, setStep] = useState<"idle" | "converting" | "uploading" | "saving">("idle");
  const [progress, setProgress] = useState(0);
  const [sizes, setSizes] = useState<{ before: number; after?: number } | null>(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const firstField = useRef<HTMLInputElement>(null);
  const busy = step !== "idle";

  const setText = (lang: "en" | "ar", key: keyof ProjectText, value: string) =>
    setDraft((d) => ({ ...d, [lang]: { ...d[lang], [key]: value } }));

  useEffect(() => {
    firstField.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onCancel]);

  useEffect(() => () => {
    if (file) URL.revokeObjectURL(file.preview);
  }, [file]);

  const pick = (f: File | undefined) => {
    if (!f || !f.type.startsWith("image/")) return;
    setFile({ file: f, preview: URL.createObjectURL(f) });
    setSizes({ before: f.size });
    setRemovePhoto(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!draft.en.title.trim() || !draft.en.location.trim()) return setError("Please fill in the English title and location.");
    if (!/^(19|20)\d{2}$/.test(draft.year)) return setError("Please enter a year like 2026.");

    let project: Project = { ...draft };
    let uploadedId: string | undefined;
    try {
      if (file) {
        setStep("converting");
        const blob = await toWebp(file.file);
        setSizes({ before: file.file.size, after: blob.size });
        setStep("uploading");
        const signed = await signProjectUpload(await user.getIdToken(), {
          addToGallery,
          caption: draft.en.title,
          category: draft.category,
          district,
        });
        if (!signed.ok) throw new Error(signed.error);
        const res = await upload(signed.data.url, signed.data.fields, blob, setProgress);
        uploadedId = res.public_id;
        project = { ...project, image: { id: res.public_id, width: res.width, height: res.height } };
      } else if (removePhoto) {
        project = { ...project, image: undefined };
      }
      setStep("saving");
      const err = await onSave(project, isNew, initial.image?.id);
      if (err) throw new Error(err);
    } catch (err) {
      // Don't leave an unused photo behind if saving failed.
      if (uploadedId) await deleteProjectImage(await user.getIdToken(), uploadedId);
      setError(err instanceof Error ? err.message : "Could not save the project.");
      setStep("idle");
    }
  };

  const previewSrc = file?.preview ?? (removePhoto ? undefined : initial.image ? cloudinaryUrl(cloud, initial.image.id, 900) : undefined);
  const hasPhoto = Boolean(previewSrc);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onCancel()}
    >
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-editor-title"
        onSubmit={submit}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]"
      >
        <div className="flex items-center justify-between border-b border-ink/5 px-6 py-4">
          <h2 id="project-editor-title" className="font-display text-xl font-bold">
            {isNew ? "Add a project" : "Edit project"}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink/60 hover:bg-ink/5 disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid flex-1 gap-6 overflow-y-auto p-6 md:grid-cols-[1fr_1.25fr]">
          {/* Photo */}
          <div>
            <p className="mb-1.5 text-sm font-medium">Cover photo</p>
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                pick(e.dataTransfer.files[0]);
              }}
              className={`group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl ring-2 transition ${
                drag ? "ring-brand-500" : "ring-transparent hover:ring-brand-300"
              }`}
            >
              <Cover project={{ ...draft, image: undefined }} cloud={cloud} src={previewSrc} className="absolute inset-0" />
              <span
                className={`absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm font-semibold transition ${
                  hasPhoto ? "bg-ink/40 text-white opacity-0 group-hover:opacity-100" : "bg-white/70 text-brand-800"
                }`}
              >
                <ImagePlus size={26} />
                {hasPhoto ? "Change photo" : "Drop a photo or click to choose"}
              </span>
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                pick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
              <span>
                {sizes
                  ? `${kb(sizes.before)}${sizes.after !== undefined ? ` → ${kb(sizes.after)} WebP` : " · converted to WebP on save"}`
                  : "Without a photo, a coloured illustration is shown."}
              </span>
              {hasPhoto && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setFile(null);
                    setSizes(null);
                    setRemovePhoto(true);
                  }}
                  className="shrink-0 font-semibold text-rose-600 hover:underline"
                >
                  Remove photo
                </button>
              )}
            </div>

            {file && (
              <div className="mt-4 rounded-2xl bg-cream p-4 ring-1 ring-ink/5">
                <label className="flex items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={addToGallery}
                    onChange={(e) => setAddToGallery(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-brand-600"
                  />
                  <span>
                    <span className="font-semibold">Also add this photo to the gallery</span>
                    <span className="block text-muted">Uses the project title as the caption.</span>
                  </span>
                </label>
                {addToGallery && (
                  <label className="mt-3 block">
                    <span className="mb-1 block text-xs font-medium text-muted">Gallery district</span>
                    <select value={district} onChange={(e) => setDistrict(e.target.value)} className={inputClass}>
                      <option value="">No district</option>
                      {districts.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Status</span>
                <select
                  value={draft.status}
                  onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value as ProjectStatus }))}
                  className={inputClass}
                >
                  <option value="completed">{statusNames.completed}</option>
                  <option value="inProgress">{statusNames.inProgress}</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Year</span>
                <input
                  inputMode="numeric"
                  maxLength={4}
                  value={draft.year}
                  onChange={(e) => setDraft((d) => ({ ...d, year: e.target.value.replace(/\D/g, "") }))}
                  className={inputClass}
                />
              </label>
              <label className="col-span-2 block">
                <span className="mb-1.5 block text-sm font-medium">Type</span>
                <select
                  value={draft.category}
                  onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value as ProgramIcon }))}
                  className={inputClass}
                >
                  {projectCategories.map((c) => (
                    <option key={c} value={c}>
                      {categoryNames[c]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <fieldset className="space-y-3">
              <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">English</legend>
              <TextField
                ref={firstField}
                label="Project title"
                required
                maxLength={80}
                placeholder="e.g. Solar Water Well"
                value={draft.en.title}
                onChange={(v) => setText("en", "title", v)}
              />
              <TextField
                label="Location"
                required
                maxLength={80}
                placeholder="e.g. Mithi, Tharparkar · Sindh"
                value={draft.en.location}
                onChange={(v) => setText("en", "location", v)}
              />
              <TextField
                label="Impact"
                maxLength={120}
                placeholder="e.g. Serves 600+ villagers daily"
                value={draft.en.impact}
                onChange={(v) => setText("en", "impact", v)}
              />
              <TextField
                multiline
                label="Description (optional)"
                maxLength={DESCRIPTION_MAX}
                placeholder="A few sentences about the project. Shown when visitors hover or tap the card on the homepage."
                value={draft.en.description}
                onChange={(v) => setText("en", "description", v)}
              />
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
                Arabic <span className="normal-case tracking-normal text-muted">(optional: empty fields show the English)</span>
              </legend>
              <TextField rtl label="عنوان المشروع" maxLength={80} value={draft.ar.title} onChange={(v) => setText("ar", "title", v)} />
              <TextField rtl label="الموقع" maxLength={80} value={draft.ar.location} onChange={(v) => setText("ar", "location", v)} />
              <TextField rtl label="الأثر" maxLength={120} value={draft.ar.impact} onChange={(v) => setText("ar", "impact", v)} />
              <TextField
                rtl
                multiline
                label="الوصف"
                maxLength={DESCRIPTION_MAX}
                value={draft.ar.description}
                onChange={(v) => setText("ar", "description", v)}
              />
            </fieldset>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/5 bg-cream/60 px-6 py-4">
          <p aria-live="polite" className="text-sm">
            {error ? (
              <span className="font-medium text-rose-600">{error}</span>
            ) : step === "converting" ? (
              <span className="text-muted">Converting photo to WebP…</span>
            ) : step === "uploading" ? (
              <span className="text-muted">Uploading photo {Math.round(progress * 100)}%</span>
            ) : step === "saving" ? (
              <span className="text-muted">Saving…</span>
            ) : null}
          </p>
          <div className="ms-auto flex gap-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              className="rounded-full px-5 py-3 text-sm font-semibold text-ink/70 hover:bg-ink/5 disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 disabled:opacity-60"
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
              {isNew ? "Add to homepage" : "Save changes"}
            </button>
          </div>
        </div>
      </motion.form>
    </motion.div>
  );
}

function TextField({
  label,
  value,
  onChange,
  required,
  maxLength,
  placeholder,
  rtl,
  multiline,
  ref,
}: {
  multiline?: boolean;
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  maxLength: number;
  placeholder?: string;
  rtl?: boolean;
  ref?: React.Ref<HTMLInputElement>;
}) {
  return (
    <label className="block" dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined}>
      <span className="mb-1.5 flex items-center justify-between text-sm font-medium">
        <span>
          {label}
          {required && <span className="text-rose-600"> *</span>}
        </span>
        <span className="text-xs font-normal text-muted tabular-nums">
          {value.length}/{maxLength}
        </span>
      </span>
      {multiline ? (
        <textarea
          value={value}
          rows={4}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} resize-y leading-relaxed`}
        />
      ) : (
        <input
          ref={ref}
          value={value}
          required={required}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      )}
    </label>
  );
}
