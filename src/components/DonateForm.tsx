"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Building2,
  Check,
  Copy,
  CreditCard,
  Droplets,
  HandHeart,
  HeartHandshake,
  Landmark,
  Lock,
  School,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  Wheat,
} from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/i18n/client";
import { fmt, pkr as formatPkr } from "@/i18n/config";
import { donation, programs, site, type ProgramIcon } from "@/lib/site";
import { Arrow } from "./Arrow";
import { foreignPresets, formatCurrency } from "@/lib/currency-shared";
import { CurrencyNote, CurrencySwitcher, useCurrency } from "./currency";

const ease = [0.22, 1, 0.36, 1] as const;

const icons: Record<ProgramIcon | "general", typeof Droplets> = {
  general: HandHeart,
  droplets: Droplets,
  landmark: Landmark,
  school: School,
  stethoscope: Stethoscope,
  wheat: Wheat,
  heart: HeartHandshake,
};


const typeIds = ["sadaqah", "zakat", "jariyah", "fidya"] as const;
type TypeId = (typeof typeIds)[number];


type Method = "bank" | "jazzcash" | "card";


/* ─────────── small UI pieces ─────────── */

function StepLabel({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 font-display text-lg font-semibold">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
        {n}
      </span>
      {children}
    </p>
  );
}

function Segmented<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T;
  options: { id: T; label: string; sub?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="relative grid gap-2 rounded-2xl bg-cream p-1.5 ring-1 ring-ink/5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.id)}
            className={`relative rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${active ? "text-white" : "text-ink/70 hover:text-ink"}`}
          >
            {active && (
              <motion.span
                layoutId={`seg-${name}`}
                className="absolute inset-0 rounded-xl bg-brand-600 shadow-lg shadow-brand-600/25"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative block">{o.label}</span>
            {o.sub && <span className={`relative block text-[11px] font-normal ${active ? "text-white/80" : "text-muted"}`}>{o.sub}</span>}
          </button>
        );
      })}
    </div>
  );
}

// Account numbers, IBANs and codes (e.g. "PK45 ALFH…", "0300 1234567") — not names like "WATER DRILLING STATION".
const isCode = (v: string) => /^[\dA-Z-]+$/.test(v) || /^(?=.*\d)[\dA-Z\s-]+$/.test(v);

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const { t } = useI18n();
  const copy = async () => {
    try {
      // Numbers and IBANs are copied without spaces; names are copied as written.
      await navigator.clipboard.writeText(isCode(value) ? value.replace(/[\s-]/g, "") : value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable: the value is still visible to copy by hand */
    }
  };
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink/5 py-3 last:border-0">
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p dir="auto" className={`truncate text-[15px] font-semibold text-ink ${isCode(value) ? "font-mono tracking-tight" : ""}`}>{value}</p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={fmt(t.form.copyAria, { label })}
        className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
          copied ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700 hover:bg-brand-100"
        }`}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? t.form.copied : t.form.copy}
      </button>
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-ink/10 bg-white px-4 py-3.5 text-[15px] outline-none transition placeholder:text-ink/35 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";

/* ─────────── main form ─────────── */

export function DonateForm() {
  const { lang, t, rtl } = useI18n();
  const f = t.form;
  const pkr = (n: number) => formatPkr(n, lang);
  const { currency, rates, convert } = useCurrency();
  // With USD or EUR picked, the donor chooses and sees amounts in that currency;
  // `amount` below is always the rupee equivalent (what the bank receives).
  const foreign = currency === "PKR" ? null : currency;
  const presets = foreign ? foreignPresets : donation.presets;
  const shown = (v: number) => (foreign ? formatCurrency(v, foreign) : pkr(v));
  const funds = [
    { id: "general", icon: "general" as const, label: f.generalFund, hint: f.generalHint },
    ...programs.map((p, i) => ({
      id: p.icon as string,
      icon: p.icon,
      label: t.programs.items[i].title,
      hint: fmt(f.fromPrice, { price: convert(p.price) ?? pkr(p.price) }),
    })),
  ];
  const [stage, setStage] = useState<"details" | "payment">("details");
  const [fundId, setFund] = useState(funds[0].id);
  const [typeId, setType] = useState<TypeId>("sadaqah");
  const [frequency, setFrequency] = useState<"once" | "monthly">("once");
  // The position of the chosen amount button, so the choice carries over when the currency changes.
  const [preset, setPreset] = useState<number | "other">(1);
  // A typed amount only counts in the currency it was typed in.
  const [customEntry, setCustomEntry] = useState({ value: "", currency });
  const custom = customEntry.currency === currency ? customEntry.value : "";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [onBehalf, setOnBehalf] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [method, setMethod] = useState<Method>("bank");
  const [reference, setReference] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const entered = preset === "other" ? Number(custom.replace(/[^\d]/g, "")) || 0 : (presets[preset] ?? 0);
  const amount = foreign ? Math.round(entered / rates[foreign]) : entered;
  const amountText = shown(entered);
  const minimum = foreign ? Math.max(1, Math.ceil(donation.minimum * rates[foreign])) : donation.minimum;
  const fund = funds.find((x) => x.id === fundId)?.label ?? f.generalFund;
  const type = f.types[typeId][0];
  // Foreign amounts use the line for the largest rupee preset they cover.
  const impactKey = foreign ? Math.max(0, ...donation.presets.filter((p) => p <= amount)) : amount;
  const impactLine = f.impact[String(impactKey)];

  const validate = () => {
    const e: Record<string, string> = {};
    if (entered < minimum) e.amount = fmt(f.errors.amount, { amount: shown(minimum) });
    if (name.trim().length < 2) e.name = f.errors.name;
    if (!/^\+?[\d\s-]{10,15}$/.test(phone.trim())) e.phone = f.errors.phone;
    if (email && !/^\S+@\S+\.\S+$/.test(email)) e.email = f.errors.email;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const toPayment = () => {
    if (!validate()) {
      document.getElementById("donate-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (!reference) {
      const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
      setReference(`HF-${Date.now().toString().slice(-4)}${rand}`);
    }
    setStage("payment");
    document.getElementById("donate-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const methodLabel = f.methods[method][0];
  const m = f.message;
  const confirmMessage = [
    m.intro,
    "",
    `${m.reference}: ${reference}`,
    `${m.amount}: ${amountText}${foreign ? ` (≈ ${pkr(amount)})` : ""}${frequency === "monthly" ? ` ${m.monthly}` : ""}`,
    `${m.fund}: ${fund}`,
    `${m.type}: ${type}`,
    `${m.paidVia}: ${methodLabel}`,
    `${m.name}: ${anonymous ? `${name} ${m.anonymous}` : name}`,
    `${m.phone}: ${phone}`,
    email ? `${m.email}: ${email}` : null,
    city ? `${m.city}: ${city}` : null,
    onBehalf ? `${m.onBehalf}: ${onBehalf}` : null,
    "",
    m.attach,
  ]
    .filter((l) => l !== null)
    .join("\n");
  const confirmLink = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(confirmMessage)}`;

  return (
    <div id="donate-form" className="grid scroll-mt-28 gap-8 lg:grid-cols-[1.45fr_1fr]">
      {/* ───── Left: form ───── */}
      <div className="rounded-[2rem] bg-white p-5 shadow-[0_30px_80px_-40px_rgba(8,64,112,0.35)] ring-1 ring-ink/5 sm:p-8">
        {/* Progress */}
        <div className="mb-8 flex items-center gap-3 text-sm font-semibold">
          <span className={stage === "details" ? "text-brand-700" : "text-muted"}>{f.stepDonation}</span>
          <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-brand-100">
            <motion.span
              className="absolute inset-y-0 start-0 rounded-full bg-gradient-to-r from-brand-500 to-gold-400 rtl:bg-gradient-to-l"
              animate={{ width: stage === "details" ? "50%" : "100%" }}
              transition={{ duration: 0.6, ease }}
            />
          </span>
          <span className={stage === "payment" ? "text-brand-700" : "text-muted"}>{f.stepPayment}</span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {stage === "details" ? (
            <motion.form
              key="details"
              initial={{ opacity: 0, x: rtl ? 30 : -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: rtl ? 30 : -30 }}
              transition={{ duration: 0.4, ease }}
              onSubmit={(e) => {
                e.preventDefault();
                toPayment();
              }}
              noValidate
              className="space-y-9"
            >
              {/* Fund */}
              <fieldset className="space-y-4">
                <legend className="contents [&>p]:mb-6">
                  <StepLabel n={1}>{f.chooseFund}</StepLabel>
                </legend>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
                  {funds.map((fd) => {
                    const Icon = icons[fd.icon];
                    const active = fundId === fd.id;
                    return (
                      <button
                        key={fd.id}
                        type="button"
                        onClick={() => setFund(fd.id)}
                        aria-pressed={active}
                        className={`group relative flex flex-col items-start gap-2 rounded-2xl p-3.5 text-start ring-1 transition-all duration-300 sm:p-4 ${
                          active
                            ? "bg-brand-50 ring-2 ring-brand-500"
                            : "bg-cream ring-ink/5 hover:-translate-y-0.5 hover:bg-white hover:ring-brand-200"
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                            active ? "bg-brand-600 text-white" : "bg-white text-brand-600 ring-1 ring-ink/5"
                          }`}
                        >
                          <Icon size={20} className="group-hover:animate-wiggle" />
                        </span>
                        <span className="text-sm font-semibold leading-tight">{fd.label}</span>
                        <span className="text-[11px] text-muted">{fd.hint}</span>
                        {active && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute end-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white"
                          >
                            <Check size={12} strokeWidth={3} />
                          </motion.span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Type */}
              <fieldset className="space-y-4">
                <legend className="contents [&>p]:mb-6">
                  <StepLabel n={2}>{f.typeTitle}</StepLabel>
                </legend>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {typeIds.map((id) => {
                    const active = typeId === id;
                    const [label, hint] = f.types[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setType(id)}
                        aria-pressed={active}
                        className={`rounded-2xl px-3 py-3 text-start ring-1 transition-all duration-300 ${
                          active ? "bg-gold-100 ring-2 ring-gold-400" : "bg-cream ring-ink/5 hover:bg-white hover:ring-gold-300"
                        }`}
                      >
                        <span className="block text-sm font-semibold">{label}</span>
                        <span className="block text-[11px] text-muted">{hint}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Amount */}
              <fieldset className="space-y-4">
                <legend className="contents [&>p]:mb-6">
                  <StepLabel n={3}>{f.amountTitle}</StepLabel>
                </legend>
                <Segmented
                  name={f.frequency}
                  value={frequency}
                  onChange={setFrequency}
                  options={[
                    { id: "once", label: f.once },
                    { id: "monthly", label: f.monthly },
                  ]}
                />
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {presets.map((p, i) => {
                    const active = preset === i;
                    return (
                      <motion.button
                        key={p}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setPreset(i)}
                        aria-pressed={active}
                        className={`rounded-2xl px-3 py-4 font-display font-semibold ring-1 transition-colors duration-300 ${
                          active ? "bg-brand-600 text-white ring-brand-600" : "bg-cream text-ink ring-ink/5 hover:bg-white hover:ring-brand-200"
                        }`}
                      >
                        <span className="block text-[11px] font-medium opacity-70">{foreign ?? f.currency}</span>
                        {p.toLocaleString("en-PK")}
                      </motion.button>
                    );
                  })}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setPreset("other")}
                    aria-pressed={preset === "other"}
                    className={`col-span-2 rounded-2xl px-3 py-4 font-display font-semibold ring-1 transition-colors duration-300 sm:col-span-1 ${
                      preset === "other" ? "bg-brand-600 text-white ring-brand-600" : "bg-cream text-ink ring-ink/5 hover:bg-white hover:ring-brand-200"
                    }`}
                  >
                    <span className="block text-[11px] font-medium opacity-70">{f.custom}</span>
                    {f.other}
                  </motion.button>
                </div>
                <AnimatePresence>
                  {preset === "other" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <label className="relative block pt-1">
                        <span className="sr-only">{fmt(f.customAria, { currency: foreign ?? f.currency })}</span>
                        <span className="pointer-events-none absolute start-4 top-1/2 mt-0.5 -translate-y-1/2 text-sm font-semibold text-muted">{foreign ?? f.currency}</span>
                        <input
                          inputMode="numeric"
                          autoFocus
                          value={custom}
                          onChange={(e) => setCustomEntry({ value: e.target.value.replace(/[^\d,]/g, ""), currency })}
                          placeholder={f.enterAmount}
                          className={`${inputClass} ps-16 font-display text-lg font-semibold`}
                        />
                      </label>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <CurrencyNote className="min-w-0 flex-1" />
                  <CurrencySwitcher className="ms-auto" />
                </div>
                {errors.amount && <p className="text-sm text-rose-600">{errors.amount}</p>}
                <AnimatePresence mode="wait">
                  {impactLine && (
                    <motion.p
                      key={amount}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800"
                    >
                      <HandHeart size={17} className="shrink-0 text-brand-600" />
                      {fmt(impactLine, { amount: amountText })}
                    </motion.p>
                  )}
                </AnimatePresence>
              </fieldset>

              {/* Donor */}
              <fieldset className="space-y-4">
                <legend className="contents [&>p]:mb-6">
                  <StepLabel n={4}>{f.detailsTitle}</StepLabel>
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">{f.fullName}</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputClass} placeholder={f.namePlaceholder} />
                    {errors.name && <span className="mt-1 block text-sm text-rose-600">{errors.name}</span>}
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">{f.phone}</span>
                    <input dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" className={inputClass} placeholder="0300 1234567" />
                    {errors.phone && <span className="mt-1 block text-sm text-rose-600">{errors.phone}</span>}
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">{f.email} <span className="text-muted">{f.emailHint}</span></span>
                    <input dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" className={inputClass} placeholder="you@example.com" />
                    {errors.email && <span className="mt-1 block text-sm text-rose-600">{errors.email}</span>}
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">{f.city}</span>
                    <input value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" className={inputClass} placeholder={f.cityPlaceholder} />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-sm font-medium">{f.onBehalf} <span className="text-muted">{f.optional}</span></span>
                    <input value={onBehalf} onChange={(e) => setOnBehalf(e.target.value)} className={inputClass} placeholder={f.onBehalfPlaceholder} />
                  </label>
                </div>
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="h-5 w-5 accent-brand-600" />
                  {f.anonymous}
                </label>
              </fieldset>

              <button
                type="submit"
                className="group flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-7 py-4 text-base font-semibold text-white shadow-xl shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-700"
              >
                {fmt(f.continue, { amount: amountText })}
                <Arrow />
              </button>
            </motion.form>
          ) : (
            <motion.div
              key="payment"
              initial={{ opacity: 0, x: rtl ? -30 : 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: rtl ? -30 : 30 }}
              transition={{ duration: 0.4, ease }}
              className="space-y-7"
            >
              <button
                type="button"
                onClick={() => setStage("details")}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
              >
                <ArrowLeft size={16} className="rtl:-scale-x-100" /> {f.edit}
              </button>

              <div>
                <StepLabel n={5}>{f.howToPay}</StepLabel>
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: "bank", label: f.methods.bank[0], sub: f.methods.bank[1], icon: Building2 },
                      { id: "jazzcash", label: f.methods.jazzcash[0], sub: f.methods.jazzcash[1], icon: Smartphone },
                      { id: "card", label: f.methods.card[0], sub: f.methods.card[1], icon: CreditCard },
                    ] as const
                  ).map((m) => {
                    const active = method === m.id;
                    const disabled = m.id === "card";
                    return (
                      <button
                        key={m.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => setMethod(m.id)}
                        aria-pressed={active}
                        className={`relative flex flex-col items-center gap-1.5 rounded-2xl px-2 py-4 text-center ring-1 transition-all ${
                          disabled
                            ? "cursor-not-allowed bg-cream/60 text-ink/40 ring-ink/5"
                            : active
                              ? "bg-brand-50 ring-2 ring-brand-500"
                              : "bg-cream ring-ink/5 hover:bg-white hover:ring-brand-200"
                        }`}
                      >
                        <m.icon size={22} className={active ? "text-brand-600" : ""} />
                        <span className="text-sm font-semibold leading-tight">{m.label}</span>
                        <span className="text-[11px] text-muted">{m.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={method}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-3xl bg-cream p-5 ring-1 ring-ink/5 sm:p-6"
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <p className="font-display text-lg font-semibold">
                      {method === "bank" ? f.bankHeading : f.jazzHeading}
                    </p>
                    <span className="shrink-0 rounded-full bg-white px-3 py-1 font-display text-sm font-bold text-brand-700 ring-1 ring-ink/5">
                      {amountText}
                    </span>
                  </div>
                  {method === "bank" ? (
                    <div>
                      <CopyRow label={f.rows.bank} value={donation.bank.bankName} />
                      <CopyRow label={f.rows.accountTitle} value={donation.bank.accountTitle} />
                      <CopyRow label={f.rows.accountNumber} value={donation.bank.accountNumber} />
                      <CopyRow label={f.rows.iban} value={donation.bank.iban} />
                      <CopyRow label={f.rows.branch} value={donation.bank.branch} />
                      <CopyRow label={f.rows.branchCode} value={donation.bank.branchCode} />
                      <CopyRow label={f.rows.swift} value={donation.bank.swift} />
                    </div>
                  ) : (
                    <div>
                      <CopyRow label={f.rows.accountTitle} value={donation.jazzcash.accountTitle} />
                      <CopyRow label={f.rows.jazzNumber} value={donation.jazzcash.number} />
                      <p className="mt-3 text-sm text-muted">{f.jazzSteps}</p>
                    </div>
                  )}
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-gold-100 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-xs text-ink/70">{f.referenceLabel}</p>
                      <p dir="ltr" className="text-start font-mono text-lg font-bold tracking-wider text-ink">{reference}</p>
                    </div>
                    <CopyButton value={reference} />
                  </div>
                </motion.div>
              </AnimatePresence>

              <div>
                <StepLabel n={6}>{f.confirmTitle}</StepLabel>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {frequency === "monthly" ? f.confirmTextMonthly : f.confirmText}
                </p>
                <a
                  href={confirmLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-5 flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1fae5b] px-7 py-4 text-base font-semibold text-white shadow-xl shadow-[#1fae5b]/25 transition-all hover:-translate-y-0.5 hover:bg-[#189a4f]"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
                    <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3ZM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8Zm0-21.6A11.8 11.8 0 0 0 1.9 18L.2 24l6.2-1.6A11.8 11.8 0 1 0 12 .2Z" />
                  </svg>
                  {f.confirmButton}
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ───── Right: summary ───── */}
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-700 p-7 text-white">
          <svg aria-hidden viewBox="-320 -320 640 640" className="absolute -end-28 -top-28 h-72 w-72 animate-spin-slow text-white/10" fill="none" stroke="currentColor" strokeWidth="3">
            <rect x="-210" y="-210" width="420" height="420" />
            <rect x="-210" y="-210" width="420" height="420" transform="rotate(45)" />
            <circle r="297" />
          </svg>
          <p className="relative text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">{f.yourGift}</p>
          <motion.p
            key={amount}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="relative mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl"
          >
            {amountText}
          </motion.p>
          <p className="relative mt-1 text-sm text-white/70">{frequency === "monthly" ? f.everyMonth : f.oneTime}</p>

          <dl className="relative mt-6 space-y-3 border-t border-white/15 pt-5 text-sm">
            {[
              [f.summary.fund, fund],
              [f.summary.type, type],
              [f.summary.payment, stage === "payment" ? methodLabel : f.summary.paymentAny],
              ...(onBehalf ? [[f.summary.onBehalf, onBehalf]] : []),
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-white/65">{k}</dt>
                <dd className="text-end font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ul className="mt-4 space-y-2.5">
          {[
            { icon: ShieldCheck, text: f.trust[0] },
            { icon: Lock, text: f.trust[1] },
            { icon: HeartHandshake, text: f.trust[2] },
          ].map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 rounded-2xl bg-white p-3.5 text-sm ring-1 ring-ink/5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon size={18} />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          /* ignore */
        }
      }}
      aria-label={t.form.referenceAria}
      className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
        copied ? "bg-brand-600 text-white" : "bg-white text-brand-700 hover:bg-brand-50"
      }`}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? t.form.copied : t.form.copy}
    </button>
  );
}
