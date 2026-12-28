"use client";

// Building blocks shared by the admin editors (projects, programs).
import {
  Droplets,
  HeartHandshake,
  ImagePlus,
  Landmark,
  School,
  Stethoscope,
  Wheat,
} from "lucide-react";
import { useRef, useState } from "react";
import type { ProgramIcon } from "@/lib/site";
import { inputClass, kb } from "./admin-shared";

export const categoryIcons: Record<ProgramIcon, typeof Droplets> = {
  droplets: Droplets,
  landmark: Landmark,
  school: School,
  stethoscope: Stethoscope,
  wheat: Wheat,
  heart: HeartHandshake,
};

export function IconButton({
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

export function TextField({
  label,
  value,
  onChange,
  required,
  maxLength,
  placeholder,
  rtl,
  multiline,
  rows = 4,
  ref,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  maxLength: number;
  placeholder?: string;
  rtl?: boolean;
  multiline?: boolean;
  rows?: number;
  ref?: React.Ref<HTMLInputElement>;
}) {
  return (
    <label className="block min-w-0" dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined}>
      <span className="mb-1.5 flex items-center justify-between gap-2 text-sm font-medium">
        <span className="truncate">
          {label}
          {required && <span className="text-rose-600"> *</span>}
        </span>
        <span
          className={`shrink-0 text-xs font-normal tabular-nums ${value.length >= maxLength ? "text-rose-600" : "text-muted"}`}
        >
          {value.length}/{maxLength}
        </span>
      </span>
      {multiline ? (
        <textarea
          value={value}
          rows={rows}
          required={required}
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

/** Photo chooser with preview, drag & drop, "remove", and the optional "also add to gallery" box. */
export function PhotoPicker({
  previewSrc,
  fallback,
  busy,
  sizes,
  hasNewFile,
  onPick,
  onRemove,
  addToGallery,
  onAddToGallery,
  district,
  onDistrict,
  districts,
  captionHint,
  aspect = "aspect-[4/3]",
}: {
  previewSrc?: string;
  /** Shown when there is no photo. */
  fallback: React.ReactNode;
  busy: boolean;
  sizes: { before: number; after?: number } | null;
  hasNewFile: boolean;
  onPick: (file: File) => void;
  onRemove: () => void;
  addToGallery: boolean;
  onAddToGallery: (v: boolean) => void;
  district: string;
  onDistrict: (v: string) => void;
  districts: string[];
  captionHint: string;
  aspect?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const shown = previewSrc && failed !== previewSrc ? previewSrc : undefined;
  const pick = (f: File | undefined) => f && f.type.startsWith("image/") && onPick(f);

  return (
    <div>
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
        className={`group relative block w-full overflow-hidden rounded-2xl ring-2 transition ${aspect} ${
          drag ? "ring-brand-500" : "ring-transparent hover:ring-brand-300"
        }`}
      >
        <span className="absolute inset-0">{fallback}</span>
        {shown && (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview, straight from Cloudinary or the chosen file
          <img src={shown} alt="" onError={() => setFailed(shown)} className="absolute inset-0 h-full w-full object-cover" />
        )}
        <span
          className={`absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm font-semibold transition ${
            shown ? "bg-ink/40 text-white opacity-0 group-hover:opacity-100" : "bg-white/70 text-brand-800"
          }`}
        >
          <ImagePlus size={26} />
          {shown ? "Change photo" : "Drop a photo or click to choose"}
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
        {shown && (
          <button type="button" disabled={busy} onClick={onRemove} className="shrink-0 font-semibold text-rose-600 hover:underline">
            Remove photo
          </button>
        )}
      </div>

      {hasNewFile && (
        <div className="mt-4 rounded-2xl bg-cream p-4 ring-1 ring-ink/5">
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={addToGallery}
              onChange={(e) => onAddToGallery(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-brand-600"
            />
            <span>
              <span className="font-semibold">Also add this photo to the gallery</span>
              <span className="block text-muted">{captionHint}</span>
            </span>
          </label>
          {addToGallery && (
            <label className="mt-3 block">
              <span className="mb-1 block text-xs font-medium text-muted">Gallery district</span>
              <select value={district} onChange={(e) => onDistrict(e.target.value)} className={inputClass}>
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
  );
}
