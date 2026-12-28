"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowDown, ArrowUp, Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import type { User } from "firebase/auth";
import { useEffect, useRef, useState } from "react";
import { pkr } from "@/i18n/config";
import { cloudinaryUrl } from "@/lib/gallery-shared";
import { deleteProgramImage, savePrograms, signProgramUpload } from "@/lib/programs-actions";
import {
  detailIcons,
  MAX_DETAILS,
  MAX_PROGRAMS,
  PROGRAM_LIMITS as L,
  type DetailIcon,
  type Program,
  type ProgramDetail,
  type ProgramText,
} from "@/lib/programs-shared";
import { projectTones } from "@/lib/projects-shared";
import type { ProgramIcon } from "@/lib/site";
import { categoryNames, inputClass, toWebp, upload } from "./admin-shared";
import { categoryIcons, IconButton, PhotoPicker, TextField } from "./admin-ui";
import { DetailIcon as DetailIconView, detailIconNames } from "./program-icons";

const emptyText: ProgramText = { title: "", tagline: "", description: "" };
const programTypes: ProgramIcon[] = ["droplets", "landmark", "school", "stethoscope", "wheat", "heart"];

const newProgram = (): Program => ({
  id: `g-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
  category: "droplets",
  price: 0,
  monthly: false,
  en: { ...emptyText },
  ar: { ...emptyText },
  details: [],
});

const newDetail = (): ProgramDetail => ({ icon: "check", en: { label: "", value: "" }, ar: { label: "", value: "" } });

function Thumb({ program, cloud, className = "" }: { program: Program; cloud: string; className?: string }) {
  const Icon = categoryIcons[program.category];
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${projectTones[program.category]} ${className}`}>
      <div className="absolute inset-0 flex items-center justify-center">
        <Icon strokeWidth={1} className="h-1/2 w-1/2 text-brand-700/40" />
      </div>
      {program.image && !failed && (
        // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail straight from Cloudinary
        <img
          src={cloudinaryUrl(cloud, program.image.id, 300)}
          alt=""
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}

/* ─────────── list ─────────── */

export function AdminPrograms({
  user,
  initial,
  saved,
  cloud,
  districts,
}: {
  user: User;
  initial: Program[];
  saved: boolean;
  cloud: string;
  districts: string[];
}) {
  const [list, setList] = useState(initial);
  const [isSaved, setIsSaved] = useState(saved);
  const [editing, setEditing] = useState<{ program: Program; isNew: boolean } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const persist = async (next: Program[], done: string): Promise<string | null> => {
    setError("");
    setMessage("");
    const res = await savePrograms(await user.getIdToken(), next);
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
    await persist(next, "Order saved. The homepage shows programs in this order.");
    setBusy(null);
  };

  const remove = async (p: Program) => {
    if (!confirm(`Delete the program “${p.en.title}”? This can't be undone.`)) return;
    setBusy(p.id);
    const err = await persist(
      list.filter((x) => x.id !== p.id),
      `“${p.en.title}” deleted.`,
    );
    if (!err && p.image) await deleteProgramImage(await user.getIdToken(), p.image.id);
    setBusy(null);
  };

  const saveOne = async (program: Program, isNew: boolean, oldImage?: string) => {
    const next = isNew ? [...list, program] : list.map((x) => (x.id === program.id ? program : x));
    const err = await persist(next, isNew ? `“${program.en.title}” added.` : `“${program.en.title}” updated.`);
    if (!err) {
      if (oldImage && oldImage !== program.image?.id) await deleteProgramImage(await user.getIdToken(), oldImage);
      setEditing(null);
    }
    return err;
  };

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Our programs</h1>
          <p className="mt-1 text-sm text-muted">
            The “Our programs” cards on the homepage, in this order. Visitors can open each one to read everything.
          </p>
        </div>
        <button
          type="button"
          disabled={list.length >= MAX_PROGRAMS || busy !== null}
          onClick={() => setEditing({ program: newProgram(), isNew: true })}
          className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:-translate-y-0.5 hover:bg-brand-700 disabled:translate-y-0 disabled:opacity-50"
        >
          <Plus size={18} /> Add program
        </button>
      </div>

      {!isSaved && (
        <div className="mt-6 flex gap-3 rounded-2xl bg-brand-50 p-4 text-sm text-brand-900 ring-1 ring-brand-200">
          <AlertTriangle size={20} className="shrink-0 text-brand-600" />
          <p>
            These are the <strong>built-in programs</strong>. Edit them to add photos, details and prices, or add your own.
            Your first change replaces them on the homepage.
          </p>
        </div>
      )}

      <div aria-live="polite" className="min-h-6">
        {message && <p className="mt-4 text-sm font-medium text-brand-700">{message}</p>}
        {error && <p className="mt-4 text-sm font-medium text-rose-600">{error}</p>}
      </div>

      {list.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-white p-8 text-center text-sm text-muted ring-1 ring-ink/5">
          No programs yet. The “Our programs” section is hidden until you add one.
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
                <Thumb program={p} cloud={cloud} className="h-16 w-24 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.en.title}</p>
                  <p className="mt-0.5 truncate text-sm text-muted">
                    {p.en.tagline || p.en.description.slice(0, 90) || "No description yet"}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-brand-700">{categoryNames[p.category]}</span>
                    <span className="rounded-full bg-brand-600 px-2 py-0.5 text-white">
                      {p.price ? `${pkr(p.price, "en")}${p.monthly ? " / mo" : ""}` : "No price"}
                    </span>
                    {p.details.length > 0 && (
                      <span className="rounded-full bg-cream px-2 py-0.5 text-ink/70 ring-1 ring-ink/10">
                        {p.details.length} detail{p.details.length > 1 ? "s" : ""}
                      </span>
                    )}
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
                      <IconButton label={`Edit ${p.en.title}`} disabled={busy !== null} onClick={() => setEditing({ program: p, isNew: false })}>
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
          <ProgramEditor
            key={editing.program.id}
            initial={editing.program}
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

/* ─────────── editor ─────────── */

function ProgramEditor({
  initial,
  isNew,
  cloud,
  districts,
  user,
  onCancel,
  onSave,
}: {
  initial: Program;
  isNew: boolean;
  cloud: string;
  districts: string[];
  user: User;
  onCancel: () => void;
  onSave: (program: Program, isNew: boolean, oldImage?: string) => Promise<string | null>;
}) {
  const [draft, setDraft] = useState(initial);
  const [priceText, setPriceText] = useState(initial.price ? String(initial.price) : "");
  const [file, setFile] = useState<{ file: File; preview: string } | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [addToGallery, setAddToGallery] = useState(true);
  const [district, setDistrict] = useState("");
  const [step, setStep] = useState<"idle" | "converting" | "uploading" | "saving">("idle");
  const [progress, setProgress] = useState(0);
  const [sizes, setSizes] = useState<{ before: number; after?: number } | null>(null);
  const [error, setError] = useState("");
  const firstField = useRef<HTMLInputElement>(null);
  const busy = step !== "idle";

  const setText = (lang: "en" | "ar", key: keyof ProgramText, value: string) =>
    setDraft((d) => ({ ...d, [lang]: { ...d[lang], [key]: value } }));
  const setDetail = (i: number, change: (d: ProgramDetail) => ProgramDetail) =>
    setDraft((d) => ({ ...d, details: d.details.map((x, j) => (j === i ? change(x) : x)) }));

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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!draft.en.title.trim()) return setError("Please fill in the English title.");
    const price = priceText.trim() ? Number(priceText.replace(/[,\s]/g, "")) : 0;
    if (!Number.isFinite(price) || price < 0) return setError("Please enter the price as a number, e.g. 65000.");
    const incomplete = draft.details.findIndex((d) => !d.en.label.trim() || !d.en.value.trim());
    if (incomplete >= 0) return setError(`Detail row ${incomplete + 1} needs an English label and value (or remove it).`);

    let program: Program = { ...draft, price: Math.round(price) };
    let uploadedId: string | undefined;
    try {
      if (file) {
        setStep("converting");
        const blob = await toWebp(file.file);
        setSizes({ before: file.file.size, after: blob.size });
        setStep("uploading");
        const signed = await signProgramUpload(await user.getIdToken(), {
          addToGallery,
          caption: draft.en.title,
          category: draft.category,
          district,
        });
        if (!signed.ok) throw new Error(signed.error);
        const res = await upload(signed.data.url, signed.data.fields, blob, setProgress);
        uploadedId = res.public_id;
        program = { ...program, image: { id: res.public_id, width: res.width, height: res.height } };
      } else if (removePhoto) {
        program = { ...program, image: undefined };
      }
      setStep("saving");
      const err = await onSave(program, isNew, initial.image?.id);
      if (err) throw new Error(err);
    } catch (err) {
      if (uploadedId) await deleteProgramImage(await user.getIdToken(), uploadedId);
      setError(err instanceof Error ? err.message : "Could not save the program.");
      setStep("idle");
    }
  };

  const previewSrc = file?.preview ?? (removePhoto ? undefined : initial.image ? cloudinaryUrl(cloud, initial.image.id, 900) : undefined);
  const FallbackIcon = categoryIcons[draft.category];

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
        aria-labelledby="program-editor-title"
        onSubmit={submit}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]"
      >
        <div className="flex items-center justify-between border-b border-ink/5 px-6 py-4">
          <h2 id="program-editor-title" className="font-display text-xl font-bold">
            {isNew ? "Add a program" : "Edit program"}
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

        <div className="grid flex-1 gap-6 overflow-y-auto p-6 md:grid-cols-[1fr_1.4fr]">
          {/* Photo, type, price */}
          <div className="space-y-5">
            <div>
              <p className="mb-1.5 text-sm font-medium">Photo</p>
              <PhotoPicker
                aspect="aspect-[16/10]"
                previewSrc={previewSrc}
                fallback={
                  <span className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${projectTones[draft.category]}`}>
                    <FallbackIcon strokeWidth={1} className="h-1/2 w-1/2 text-brand-700/40" />
                  </span>
                }
                busy={busy}
                sizes={sizes}
                hasNewFile={Boolean(file)}
                onPick={(f) => {
                  setFile({ file: f, preview: URL.createObjectURL(f) });
                  setSizes({ before: f.size });
                  setRemovePhoto(false);
                }}
                onRemove={() => {
                  setFile(null);
                  setSizes(null);
                  setRemovePhoto(true);
                }}
                addToGallery={addToGallery}
                onAddToGallery={setAddToGallery}
                district={district}
                onDistrict={setDistrict}
                districts={districts}
                captionHint="Uses the program title as the caption."
              />
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Type</span>
              <select
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value as ProgramIcon }))}
                className={inputClass}
              >
                {programTypes.map((c) => (
                  <option key={c} value={c}>
                    {categoryNames[c]}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-xs text-muted">Sets the icon, colour and the donate-form category.</span>
            </label>

            <div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Starting price (PKR)</span>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 start-3.5 flex items-center text-sm text-muted">PKR</span>
                  <input
                    inputMode="numeric"
                    value={priceText}
                    placeholder="e.g. 65000"
                    onChange={(e) => setPriceText(e.target.value.replace(/[^\d,]/g, "").slice(0, 13))}
                    className={`${inputClass} ps-14 tabular-nums`}
                  />
                </div>
                <span className="mt-1 block text-xs text-muted">Leave empty to hide the price.</span>
              </label>
              <label className="mt-3 flex items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={draft.monthly}
                  onChange={(e) => setDraft((d) => ({ ...d, monthly: e.target.checked }))}
                  className="h-4 w-4 accent-brand-600"
                />
                Price is per month (e.g. orphan sponsorship)
              </label>
            </div>
          </div>

          {/* Text */}
          <div className="min-w-0 space-y-6">
            <fieldset className="space-y-3">
              <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">English</legend>
              <TextField
                ref={firstField}
                label="Title"
                required
                maxLength={L.title}
                placeholder="e.g. Dual Water Well"
                value={draft.en.title}
                onChange={(v) => setText("en", "title", v)}
              />
              <TextField
                label="Tagline (optional)"
                maxLength={L.tagline}
                placeholder="e.g. Sadaqah Jariyah"
                value={draft.en.tagline}
                onChange={(v) => setText("en", "tagline", v)}
              />
              <TextField
                multiline
                rows={6}
                label="Description"
                maxLength={L.description}
                placeholder="What the program is, how it works and who it helps. The card shows the first lines; visitors open it to read everything."
                value={draft.en.description}
                onChange={(v) => setText("en", "description", v)}
              />
            </fieldset>

            {/* Detail rows */}
            <fieldset>
              <legend className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
                Details <span className="normal-case tracking-normal text-muted">(optional, up to {MAX_DETAILS})</span>
              </legend>
              <p className="mb-3 text-xs text-muted">Short facts shown as a list, e.g. “Pumps: Hand + Electric Motor”.</p>
              <div className="space-y-3">
                {draft.details.map((d, i) => (
                  <div key={i} className="rounded-2xl bg-cream p-3 ring-1 ring-ink/5">
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-2">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                          <DetailIconView icon={d.icon} size={16} />
                        </span>
                        <select
                          aria-label={`Icon for detail ${i + 1}`}
                          value={d.icon}
                          onChange={(e) => setDetail(i, (x) => ({ ...x, icon: e.target.value as DetailIcon }))}
                          className={`${inputClass} w-auto py-2`}
                        >
                          {detailIcons.map((ic) => (
                            <option key={ic} value={ic}>
                              {detailIconNames[ic]}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="ms-auto">
                        <IconButton
                          label={`Remove detail ${i + 1}`}
                          danger
                          onClick={() => setDraft((x) => ({ ...x, details: x.details.filter((_, j) => j !== i) }))}
                        >
                          <Trash2 size={16} />
                        </IconButton>
                      </div>
                    </div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <TextField
                        label="Label"
                        maxLength={L.label}
                        placeholder="e.g. Pumps"
                        value={d.en.label}
                        onChange={(v) => setDetail(i, (x) => ({ ...x, en: { ...x.en, label: v } }))}
                      />
                      <TextField
                        label="Value"
                        maxLength={L.value}
                        placeholder="e.g. Hand + Electric Motor"
                        value={d.en.value}
                        onChange={(v) => setDetail(i, (x) => ({ ...x, en: { ...x.en, value: v } }))}
                      />
                      <TextField
                        rtl
                        label="العنوان"
                        maxLength={L.label}
                        value={d.ar.label}
                        onChange={(v) => setDetail(i, (x) => ({ ...x, ar: { ...x.ar, label: v } }))}
                      />
                      <TextField
                        rtl
                        label="القيمة"
                        maxLength={L.value}
                        value={d.ar.value}
                        onChange={(v) => setDetail(i, (x) => ({ ...x, ar: { ...x.ar, value: v } }))}
                      />
                    </div>
                  </div>
                ))}
              </div>
              {draft.details.length < MAX_DETAILS && (
                <button
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, details: [...d.details, newDetail()] }))}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50"
                >
                  <Plus size={16} /> Add detail
                </button>
              )}
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
                Arabic <span className="normal-case tracking-normal text-muted">(optional: empty fields show the English)</span>
              </legend>
              <TextField rtl label="العنوان" maxLength={L.title} value={draft.ar.title} onChange={(v) => setText("ar", "title", v)} />
              <TextField rtl label="الشعار" maxLength={L.tagline} value={draft.ar.tagline} onChange={(v) => setText("ar", "tagline", v)} />
              <TextField
                rtl
                multiline
                rows={6}
                label="الوصف"
                maxLength={L.description}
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
              {isNew ? "Add program" : "Save changes"}
            </button>
          </div>
        </div>
      </motion.form>
    </motion.div>
  );
}
