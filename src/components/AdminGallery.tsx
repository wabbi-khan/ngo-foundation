"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  ExternalLink,
  FolderKanban,
  HandHeart,
  Images,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  Loader2,
  LogOut,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase-client";
import { checkGalleryAdmin, deleteGalleryPhoto, refreshGallery, signGalleryUpload } from "@/lib/gallery-actions";
import { cloudinaryUrl, galleryCategories, type GalleryCategory, type GalleryPhoto } from "@/lib/gallery-shared";
import type { Program } from "@/lib/programs-shared";
import type { Project } from "@/lib/projects-shared";
import { categoryNames, inputClass, kb, toWebp, upload } from "./admin-shared";
import { AdminPrograms } from "./AdminPrograms";
import { AdminProjects } from "./AdminProjects";
import { Logo } from "./Logo";

type Setup = { cloudinary: boolean; firebase: boolean; admins: boolean };

type Item = {
  key: string;
  file: File;
  preview: string;
  caption: string;
  category: GalleryCategory;
  district: string;
  status: "ready" | "converting" | "uploading" | "done" | "error";
  progress: number;
  before: number;
  after?: number;
  error?: string;
};

function authMessage(e: unknown) {
  const code = (e as { code?: string })?.code ?? "";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found"))
    return "Wrong email or password.";
  if (code.includes("too-many-requests")) return "Too many attempts. Please wait a few minutes and try again.";
  if (code.includes("invalid-email")) return "Please enter a valid email address.";
  if (code.includes("network")) return "Network error. Check your connection.";
  return "Could not sign in. Please try again.";
}

/* ─────────── main ─────────── */

type Tab = "gallery" | "projects" | "programs";

export function AdminGallery({
  photos,
  projects,
  projectsSaved,
  programs,
  programsSaved,
  cloud,
  districts,
  setup,
}: {
  photos: GalleryPhoto[];
  projects: Project[];
  projectsSaved: boolean;
  programs: Program[];
  programsSaved: boolean;
  cloud: string;
  districts: string[];
  setup: Setup;
}) {
  const [tab, setTab] = useState<Tab>("gallery");
  const [user, setUser] = useState<User | null>(null);
  const [authState, setAuthState] = useState<"loading" | "signedOut" | "checking" | "denied" | "ready">("loading");
  const [denied, setDenied] = useState("");

  useEffect(() => {
    if (!setup.firebase) return;
    return onAuthStateChanged(firebaseAuth(), async (u) => {
      setUser(u);
      if (!u) return setAuthState("signedOut");
      setAuthState("checking");
      const res = await checkGalleryAdmin(await u.getIdToken());
      if (res.ok) setAuthState("ready");
      else {
        setDenied(res.error);
        setAuthState("denied");
      }
    });
  }, [setup.firebase]);

  const missing = [
    !setup.cloudinary && "Cloudinary keys (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)",
    !setup.firebase && "Firebase settings (NEXT_PUBLIC_FIREBASE_*)",
    !setup.admins && "ADMIN_EMAILS: the email(s) allowed to upload",
  ].filter(Boolean) as string[];

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-40 border-b border-ink/5 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <div className="flex items-center gap-3">
            <Logo className="h-10 w-10" />
            <div>
              <p className="font-display text-base font-semibold text-brand-800">Website admin</p>
              <p className="text-xs text-muted">Hafsa Foundation</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={tab === "gallery" ? "/en/gallery" : `/en#${tab}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50"
            >
              {tab === "gallery" ? "View gallery" : "View homepage"} <ExternalLink size={14} />
            </Link>
            {user && (
              <button
                type="button"
                onClick={() => signOut(firebaseAuth())}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-ink/70 hover:bg-ink/5"
              >
                <LogOut size={15} /> Sign out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        {missing.length > 0 && (
          <div className="mb-8 flex gap-3 rounded-2xl bg-gold-100 p-4 text-sm text-brand-900 ring-1 ring-gold-300">
            <AlertTriangle size={20} className="shrink-0 text-gold-500" />
            <div>
              <p className="font-semibold">Setup needed in your .env file (and your hosting settings):</p>
              <ul className="mt-1 list-disc ps-5">
                {missing.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
              <p className="mt-1">Restart the dev server after editing .env.</p>
            </div>
          </div>
        )}

        {!setup.firebase ? null : authState === "loading" || authState === "checking" ? (
          <div className="flex items-center justify-center gap-3 py-24 text-muted">
            <Loader2 className="animate-spin" /> {authState === "checking" ? "Checking your access…" : "Loading…"}
          </div>
        ) : authState === "signedOut" ? (
          <SignIn />
        ) : authState === "denied" ? (
          <div className="mx-auto max-w-md rounded-3xl bg-white p-8 text-center ring-1 ring-ink/5">
            <AlertTriangle className="mx-auto text-gold-500" size={32} />
            <p className="mt-4 font-display text-xl font-semibold">No access</p>
            <p className="mt-2 text-sm text-muted">{denied}</p>
            <p className="mt-1 text-sm text-muted">Signed in as {user?.email}</p>
            <button
              type="button"
              onClick={() => signOut(firebaseAuth())}
              className="mt-6 rounded-full bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
            >
              Use another account
            </button>
          </div>
        ) : user ? (
          <>
            <div role="tablist" aria-label="Admin sections" className="mb-8 inline-flex max-w-full overflow-x-auto rounded-full bg-white p-1 shadow-sm ring-1 ring-ink/5">
              {(
                [
                  { id: "gallery", label: "Gallery", icon: Images, count: photos.length },
                  { id: "projects", label: "Projects", icon: FolderKanban, count: projects.length },
                  { id: "programs", label: "Programs", icon: HandHeart, count: programs.length },
                ] as const
              ).map(({ id, label, icon: Icon, count }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`tab-${id}`}
                  aria-selected={tab === id}
                  aria-controls={`panel-${id}`}
                  onClick={() => setTab(id)}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm sm:gap-2 sm:px-5 font-semibold transition-colors ${
                    tab === id ? "text-white" : "text-ink/70 hover:text-brand-700"
                  }`}
                >
                  {tab === id && (
                    <motion.span
                      layoutId="admin-tab"
                      className="absolute inset-0 rounded-full bg-brand-600 shadow-md shadow-brand-600/25"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon size={16} className="relative hidden sm:block" />
                  <span className="relative">{label}</span>
                  <span
                    className={`relative rounded-full px-1.5 text-xs tabular-nums ${tab === id ? "bg-white/20" : "bg-brand-50 text-brand-700"}`}
                  >
                    {count}
                  </span>
                </button>
              ))}
            </div>
            {/* Both stay mounted so switching tabs never loses unsaved uploads. */}
            <div role="tabpanel" id="panel-gallery" aria-labelledby="tab-gallery" hidden={tab !== "gallery"}>
              <Uploader user={user} districts={districts} />
              <Library user={user} photos={photos} cloud={cloud} />
            </div>
            <div role="tabpanel" id="panel-projects" aria-labelledby="tab-projects" hidden={tab !== "projects"}>
              <AdminProjects user={user} initial={projects} saved={projectsSaved} cloud={cloud} districts={districts} />
            </div>
            <div role="tabpanel" id="panel-programs" aria-labelledby="tab-programs" hidden={tab !== "programs"}>
              <AdminPrograms user={user} initial={programs} saved={programsSaved} cloud={cloud} districts={districts} />
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}

/* ─────────── sign in ─────────── */

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  return (
    <motion.form
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          await signInWithEmailAndPassword(firebaseAuth(), email.trim(), password);
        } catch (err) {
          setError(authMessage(err));
          setBusy(false);
        }
      }}
      className="mx-auto max-w-md rounded-[2rem] bg-white p-8 shadow-[0_30px_80px_-40px_rgba(8,64,112,0.35)] ring-1 ring-ink/5"
    >
      <h1 className="font-display text-2xl font-bold">Sign in</h1>
      <p className="mt-1 text-sm text-muted">Use the Firebase account created for the website admin.</p>
      <label className="mt-6 block">
        <span className="mb-1.5 block text-sm font-medium">Email</span>
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
      </label>
      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm font-medium">Password</span>
        <span className="relative block">
          <input
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${inputClass} pe-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 end-1 my-auto flex h-9 w-9 items-center justify-center rounded-lg text-ink/50 transition-colors hover:bg-brand-50 hover:text-brand-700"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </span>
      </label>
      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
      {note && <p className="mt-3 text-sm text-brand-700">{note}</p>}
      <button
        type="submit"
        disabled={busy}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
      >
        {busy && <Loader2 size={18} className="animate-spin" />} Sign in
      </button>
      <button
        type="button"
        onClick={async () => {
          setError("");
          setNote("");
          if (!email.trim()) return setError("Type your email first, then click “Forgot password?”.");
          try {
            await sendPasswordResetEmail(firebaseAuth(), email.trim());
            setNote("If this email has an account, a reset link is on its way.");
          } catch (err) {
            setError(authMessage(err));
          }
        }}
        className="mt-3 w-full text-center text-sm font-medium text-brand-700 hover:underline"
      >
        Forgot password?
      </button>
    </motion.form>
  );
}

/* ─────────── uploader ─────────── */

function Uploader({ user, districts }: { user: User; districts: string[] }) {
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [message, setMessage] = useState("");
  const [defaults, setDefaults] = useState<{ category: GalleryCategory; district: string }>({ category: "droplets", district: "" });
  const inputRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Free the preview images when the page closes.
  useEffect(() => () => itemsRef.current.forEach((i) => URL.revokeObjectURL(i.preview)), []);

  const update = (key: string, patch: Partial<Item>) => setItems((list) => list.map((i) => (i.key === key ? { ...i, ...patch } : i)));

  const add = (files: FileList | File[]) => {
    const images = [...files].filter((f) => f.type.startsWith("image/"));
    setMessage("");
    setItems((list) => [
      ...list,
      ...images.map((file) => ({
        key: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        preview: URL.createObjectURL(file),
        caption: "",
        category: defaults.category,
        district: defaults.district,
        status: "ready" as const,
        progress: 0,
        before: file.size,
      })),
    ]);
  };

  const remove = (key: string) =>
    setItems((list) => {
      const it = list.find((i) => i.key === key);
      if (it) URL.revokeObjectURL(it.preview);
      return list.filter((i) => i.key !== key);
    });

  const uploadAll = async () => {
    setBusy(true);
    setMessage("");
    let uploaded = 0;
    for (const it of itemsRef.current.filter((i) => i.status === "ready" || i.status === "error")) {
      try {
        update(it.key, { status: "converting", error: undefined, progress: 0 });
        const blob = await toWebp(it.file);
        update(it.key, { status: "uploading", after: blob.size });
        const signed = await signGalleryUpload(await user.getIdToken(), {
          caption: it.caption,
          category: it.category,
          district: it.district,
        });
        if (!signed.ok) throw new Error(signed.error);
        await upload(signed.data.url, signed.data.fields, blob, (p) => update(it.key, { progress: p }));
        update(it.key, { status: "done", progress: 1 });
        uploaded++;
      } catch (e) {
        update(it.key, { status: "error", error: e instanceof Error ? e.message : "Upload failed." });
      }
    }
    if (uploaded) {
      const res = await refreshGallery(await user.getIdToken());
      setMessage(
        res.ok
          ? `${uploaded} photo${uploaded > 1 ? "s" : ""} uploaded and now live in the gallery.`
          : `Uploaded, but the gallery could not refresh: ${res.error}`,
      );
      // Clear finished photos after a moment.
      setTimeout(() => setItems((list) => {
        list.filter((i) => i.status === "done").forEach((i) => URL.revokeObjectURL(i.preview));
        return list.filter((i) => i.status !== "done");
      }), 1500);
    }
    setBusy(false);
  };

  const pending = items.filter((i) => i.status === "ready" || i.status === "error").length;

  /** The top selects set the value for new photos and for every photo still waiting to upload. */
  const setForAll = (patch: Partial<{ category: GalleryCategory; district: string }>) => {
    setDefaults((d) => ({ ...d, ...patch }));
    setItems((list) => list.map((i) => (i.status === "ready" || i.status === "error" ? { ...i, ...patch } : i)));
  };

  const clearAll = () =>
    setItems((list) => {
      list.forEach((i) => URL.revokeObjectURL(i.preview));
      return [];
    });

  return (
    <section className="rounded-[2rem] bg-white p-5 shadow-[0_30px_80px_-40px_rgba(8,64,112,0.3)] ring-1 ring-ink/5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Upload photos</h1>
          <p className="mt-1 text-sm text-muted">
            Photos are resized and converted to lightweight WebP before upload. Signed in as {user.email}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <label className="flex items-center gap-2">
            <span className="text-muted">Category for all photos</span>
            <select
              value={defaults.category}
              onChange={(e) => setForAll({ category: e.target.value as GalleryCategory })}
              className={`${inputClass} w-auto py-2`}
            >
              {galleryCategories.map((c) => (
                <option key={c} value={c}>
                  {categoryNames[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <span className="text-muted">District</span>
            <select
              value={defaults.district}
              onChange={(e) => setForAll({ district: e.target.value })}
              className={`${inputClass} w-auto py-2`}
            >
              <option value="">None</option>
              {districts.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          add(e.dataTransfer.files);
        }}
        disabled={busy}
        className={`mt-6 flex w-full items-center justify-center rounded-3xl border-2 border-dashed px-6 text-center transition-colors disabled:opacity-50 ${
          items.length ? "gap-4 py-5" : "flex-col gap-3 py-12"
        } ${drag ? "border-brand-500 bg-brand-50" : "border-brand-200 bg-cream hover:border-brand-400 hover:bg-brand-50/60"}`}
      >
        <span
          className={`flex shrink-0 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-ink/5 ${
            items.length ? "h-11 w-11" : "h-14 w-14"
          }`}
        >
          {items.length ? <Plus size={22} /> : <UploadCloud size={26} />}
        </span>
        <span className={`flex flex-col gap-1 ${items.length ? "text-start" : ""}`}>
          <span className="font-semibold">
            {items.length ? "Add more photos" : "Drop photos here, or click to choose several"}
          </span>
          <span className="text-sm text-muted">
            Select many at once: hold ⌘ (Mac) or Ctrl (Windows) to pick several, or Shift for a range · JPG, PNG or WebP
          </span>
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) add(e.target.files);
          e.target.value = "";
        }}
      />

      <AnimatePresence initial={false}>
        {items.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6">
          <div className="mb-3 flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold text-brand-700">
              {items.length} photo{items.length > 1 ? "s" : ""} selected
            </span>
            <button
              type="button"
              onClick={clearAll}
              disabled={busy}
              className="rounded-full px-3 py-1.5 font-medium text-muted hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
            >
              Remove all
            </button>
          </div>
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {items.map((it) => (
                <motion.li
                  key={it.key}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="grid gap-3 rounded-2xl bg-cream p-3 ring-1 ring-ink/5 sm:grid-cols-[96px_1fr_auto] sm:items-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file */}
                  <img src={it.preview} alt="" className="h-24 w-full rounded-xl object-cover sm:w-24" />
                  <div className="grid gap-2 sm:grid-cols-[1.6fr_1fr_1fr]">
                    <input
                      value={it.caption}
                      onChange={(e) => update(it.key, { caption: e.target.value })}
                      placeholder="Caption, e.g. Solar well handed over in Mithi"
                      maxLength={160}
                      disabled={it.status !== "ready" && it.status !== "error"}
                      className={inputClass}
                    />
                    <select
                      value={it.category}
                      onChange={(e) => update(it.key, { category: e.target.value as GalleryCategory })}
                      disabled={it.status !== "ready" && it.status !== "error"}
                      className={inputClass}
                    >
                      {galleryCategories.map((c) => (
                        <option key={c} value={c}>
                          {categoryNames[c]}
                        </option>
                      ))}
                    </select>
                    <select
                      value={it.district}
                      onChange={(e) => update(it.key, { district: e.target.value })}
                      disabled={it.status !== "ready" && it.status !== "error"}
                      className={inputClass}
                    >
                      <option value="">No district</option>
                      {districts.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                    <div className="sm:col-span-3">
                      <div className="flex items-center justify-between gap-3 text-xs text-muted">
                        <span className="truncate">
                          {it.file.name} · {kb(it.before)}
                          {it.after !== undefined && (
                            <strong className="text-brand-700"> → {kb(it.after)} WebP</strong>
                          )}
                        </span>
                        <span className="shrink-0 font-semibold">
                          {it.status === "converting" && "Converting…"}
                          {it.status === "uploading" && `Uploading ${Math.round(it.progress * 100)}%`}
                          {it.status === "done" && <span className="inline-flex items-center gap-1 text-brand-700"><Check size={13} /> Live</span>}
                          {it.status === "error" && <span className="text-rose-600">Failed</span>}
                        </span>
                      </div>
                      {(it.status === "uploading" || it.status === "done") && (
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-brand-100">
                          <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-gold-400 transition-[width]" style={{ width: `${it.progress * 100}%` }} />
                        </div>
                      )}
                      {it.error && <p className="mt-1 text-xs text-rose-600">{it.error}</p>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(it.key)}
                    disabled={busy}
                    aria-label={`Remove ${it.file.name}`}
                    className="justify-self-end rounded-full p-2 text-ink/50 hover:bg-white hover:text-rose-600 disabled:opacity-40"
                  >
                    <X size={18} />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-brand-700">{message}</p>
        <button
          type="button"
          onClick={uploadAll}
          disabled={busy || pending === 0}
          className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:-translate-y-0.5 hover:bg-brand-700 disabled:translate-y-0 disabled:opacity-50"
        >
          {busy ? <Loader2 size={18} className="animate-spin" /> : <ImagePlus size={18} />}
          {busy ? "Uploading…" : pending ? `Upload ${pending} photo${pending > 1 ? "s" : ""}` : "Upload"}
        </button>
      </div>
    </section>
  );
}

/* ─────────── existing photos ─────────── */

function Library({ user, photos, cloud }: { user: User; photos: GalleryPhoto[]; cloud: string }) {
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");

  return (
    <section className="mt-10">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-xl font-bold">In the gallery ({photos.length})</h2>
      </div>
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
      {photos.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-white p-6 text-sm text-muted ring-1 ring-ink/5">No photos yet. Upload your first ones above.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {photos.map((p) => (
            <li key={p.id} className="group relative overflow-hidden rounded-2xl bg-white ring-1 ring-ink/5">
              {/* eslint-disable-next-line @next/next/no-img-element -- small Cloudinary thumbnail */}
              <img src={cloudinaryUrl(cloud, p.id, 400, "c_fill,h_300")} alt={p.caption} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div className="p-3">
                <p className="truncate text-sm font-semibold">{p.caption || "No caption"}</p>
                <p className="truncate text-xs text-muted">
                  {categoryNames[p.category]}
                  {p.district && ` · ${p.district}`}
                </p>
              </div>
              <button
                type="button"
                disabled={deleting !== null}
                onClick={async () => {
                  if (!confirm("Delete this photo from the gallery? This can't be undone.")) return;
                  setDeleting(p.id);
                  setError("");
                  const res = await deleteGalleryPhoto(await user.getIdToken(), p.id);
                  if (!res.ok) setError(res.error);
                  setDeleting(null);
                }}
                aria-label={`Delete ${p.caption || "photo"}`}
                className="absolute end-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-rose-600 opacity-100 shadow transition hover:bg-rose-600 hover:text-white sm:opacity-0 sm:group-hover:opacity-100"
              >
                {deleting === p.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
