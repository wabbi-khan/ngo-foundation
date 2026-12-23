"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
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
import { donation, programs, site, type ProgramIcon } from "@/lib/site";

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

const funds = [
  { id: "General Fund", icon: "general" as const, hint: "Where the need is greatest" },
  ...programs.map((p) => ({ id: p.title, icon: p.icon, hint: `From ${p.from}` })),
];

const types = [
  { id: "Sadaqah", hint: "Voluntary charity" },
  { id: "Zakat", hint: "Obligatory alms" },
  { id: "Sadaqah Jariyah", hint: "Ongoing charity" },
  { id: "Fidya / Kaffarah", hint: "Expiation" },
];

// Shown under the amount buttons. TODO: replace with your real cost figures.
const impact: Record<number, string> = {
  2500: "feeds a family for a week",
  5000: "buys a month of rations for a family",
  10000: "provides medicines for 20 patients at a medical camp",
  25000: "covers a big share of a hand-pump water well",
};

type Method = "bank" | "jazzcash" | "card";

const pkr = (n: number) => `PKR ${n.toLocaleString("en-PK")}`;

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

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      // Numbers and IBANs are copied without spaces; names are copied as written.
      await navigator.clipboard.writeText(/^[\dA-Z\s-]+$/.test(value) ? value.replace(/[\s-]/g, "") : value);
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
        <p className={`truncate text-[15px] font-semibold text-ink ${/^[\dA-Z\s-]+$/.test(value) ? "font-mono tracking-tight" : ""}`}>{value}</p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
          copied ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700 hover:bg-brand-100"
        }`}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-ink/10 bg-white px-4 py-3.5 text-[15px] outline-none transition placeholder:text-ink/35 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";

/* ─────────── main form ─────────── */

export function DonateForm() {
  const [stage, setStage] = useState<"details" | "payment">("details");
  const [fund, setFund] = useState(funds[0].id);
  const [type, setType] = useState(types[0].id);
  const [frequency, setFrequency] = useState<"once" | "monthly">("once");
  const [preset, setPreset] = useState<number | "other">(5000);
  const [custom, setCustom] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [onBehalf, setOnBehalf] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [method, setMethod] = useState<Method>("bank");
  const [reference, setReference] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const amount = preset === "other" ? Number(custom.replace(/[^\d]/g, "")) || 0 : preset;

  const validate = () => {
    const e: Record<string, string> = {};
    if (amount < donation.minimum) e.amount = `Please enter at least ${pkr(donation.minimum)}.`;
    if (name.trim().length < 2) e.name = "Please enter your name.";
    if (!/^\+?[\d\s-]{10,15}$/.test(phone.trim())) e.phone = "Please enter a valid phone number, e.g. 0300 1234567.";
    if (email && !/^\S+@\S+\.\S+$/.test(email)) e.email = "Please check your email address.";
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

  const methodLabel = method === "bank" ? "Bank transfer" : method === "jazzcash" ? "JazzCash" : "Card";
  const confirmMessage = [
    "Assalam-o-Alaikum! I have sent a donation to Hafsa Foundation.",
    "",
    `Reference: ${reference}`,
    `Amount: ${pkr(amount)}${frequency === "monthly" ? " (monthly)" : ""}`,
    `Fund: ${fund}`,
    `Type: ${type}`,
    `Paid via: ${methodLabel}`,
    `Name: ${anonymous ? `${name} (please keep anonymous)` : name}`,
    `Phone: ${phone}`,
    email ? `Email: ${email}` : null,
    city ? `City: ${city}` : null,
    onBehalf ? `On behalf of: ${onBehalf}` : null,
    "",
    "I am attaching the payment screenshot below.",
  ]
    .filter((l) => l !== null)
    .join("\n");
  const confirmLink = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(confirmMessage)}`;

  return (
    <div id="donate-form" className="grid scroll-mt-28 gap-8 lg:grid-cols-[1.45fr_1fr]">
      {/* ───── Left: form ───── */}
      <div className="rounded-[2rem] bg-white p-5 shadow-[0_30px_80px_-40px_rgba(8,69,45,0.35)] ring-1 ring-ink/5 sm:p-8">
        {/* Progress */}
        <div className="mb-8 flex items-center gap-3 text-sm font-semibold">
          <span className={stage === "details" ? "text-brand-700" : "text-muted"}>1. Your donation</span>
          <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-brand-100">
            <motion.span
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-brand-500 to-gold-400"
              animate={{ width: stage === "details" ? "50%" : "100%" }}
              transition={{ duration: 0.6, ease }}
            />
          </span>
          <span className={stage === "payment" ? "text-brand-700" : "text-muted"}>2. Payment</span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {stage === "details" ? (
            <motion.form
              key="details"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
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
                <legend className="contents">
                  <StepLabel n={1}>Choose where it goes</StepLabel>
                </legend>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
                  {funds.map((f) => {
                    const Icon = icons[f.icon];
                    const active = fund === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFund(f.id)}
                        aria-pressed={active}
                        className={`group relative flex flex-col items-start gap-2 rounded-2xl p-3.5 text-left ring-1 transition-all duration-300 sm:p-4 ${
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
                        <span className="text-sm font-semibold leading-tight">{f.id}</span>
                        <span className="text-[11px] text-muted">{f.hint}</span>
                        {active && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white"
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
                <legend className="contents">
                  <StepLabel n={2}>Type of giving</StepLabel>
                </legend>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {types.map((t) => {
                    const active = type === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setType(t.id)}
                        aria-pressed={active}
                        className={`rounded-2xl px-3 py-3 text-left ring-1 transition-all duration-300 ${
                          active ? "bg-gold-100 ring-2 ring-gold-400" : "bg-cream ring-ink/5 hover:bg-white hover:ring-gold-300"
                        }`}
                      >
                        <span className="block text-sm font-semibold">{t.id}</span>
                        <span className="block text-[11px] text-muted">{t.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Amount */}
              <fieldset className="space-y-4">
                <legend className="contents">
                  <StepLabel n={3}>Amount</StepLabel>
                </legend>
                <Segmented
                  name="frequency"
                  value={frequency}
                  onChange={setFrequency}
                  options={[
                    { id: "once", label: "Give once" },
                    { id: "monthly", label: "Give monthly" },
                  ]}
                />
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {donation.presets.map((p) => {
                    const active = preset === p;
                    return (
                      <motion.button
                        key={p}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setPreset(p)}
                        aria-pressed={active}
                        className={`rounded-2xl px-3 py-4 font-display font-semibold ring-1 transition-colors duration-300 ${
                          active ? "bg-brand-600 text-white ring-brand-600" : "bg-cream text-ink ring-ink/5 hover:bg-white hover:ring-brand-200"
                        }`}
                      >
                        <span className="block text-[11px] font-medium opacity-70">PKR</span>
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
                    <span className="block text-[11px] font-medium opacity-70">Custom</span>
                    Other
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
                        <span className="sr-only">Custom amount in PKR</span>
                        <span className="pointer-events-none absolute left-4 top-1/2 mt-0.5 -translate-y-1/2 text-sm font-semibold text-muted">PKR</span>
                        <input
                          inputMode="numeric"
                          autoFocus
                          value={custom}
                          onChange={(e) => setCustom(e.target.value.replace(/[^\d,]/g, ""))}
                          placeholder="Enter amount"
                          className={`${inputClass} pl-14 font-display text-lg font-semibold`}
                        />
                      </label>
                    </motion.div>
                  )}
                </AnimatePresence>
                {errors.amount && <p className="text-sm text-rose-600">{errors.amount}</p>}
                <AnimatePresence mode="wait">
                  {impact[amount] && (
                    <motion.p
                      key={amount}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800"
                    >
                      <HandHeart size={17} className="shrink-0 text-brand-600" />
                      {pkr(amount)} {impact[amount]}.
                    </motion.p>
                  )}
                </AnimatePresence>
              </fieldset>

              {/* Donor */}
              <fieldset className="space-y-4">
                <legend className="contents">
                  <StepLabel n={4}>Your details</StepLabel>
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">Full name *</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputClass} placeholder="e.g. Ahmed Khan" />
                    {errors.name && <span className="mt-1 block text-sm text-rose-600">{errors.name}</span>}
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">Phone / WhatsApp *</span>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" className={inputClass} placeholder="0300 1234567" />
                    {errors.phone && <span className="mt-1 block text-sm text-rose-600">{errors.phone}</span>}
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">Email <span className="text-muted">(for receipt)</span></span>
                    <input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" className={inputClass} placeholder="you@example.com" />
                    {errors.email && <span className="mt-1 block text-sm text-rose-600">{errors.email}</span>}
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">City</span>
                    <input value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" className={inputClass} placeholder="e.g. Lahore" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-sm font-medium">On behalf of / in memory of <span className="text-muted">(optional)</span></span>
                    <input value={onBehalf} onChange={(e) => setOnBehalf(e.target.value)} className={inputClass} placeholder="e.g. my late father, Muhammad Aslam" />
                  </label>
                </div>
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="h-5 w-5 accent-brand-600" />
                  Keep my donation anonymous
                </label>
              </fieldset>

              <button
                type="submit"
                className="group flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-7 py-4 text-base font-semibold text-white shadow-xl shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-700"
              >
                Continue to payment · {pkr(amount)}
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </button>
            </motion.form>
          ) : (
            <motion.div
              key="payment"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.4, ease }}
              className="space-y-7"
            >
              <button
                type="button"
                onClick={() => setStage("details")}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
              >
                <ArrowLeft size={16} /> Edit donation
              </button>

              <div>
                <StepLabel n={5}>Choose how to pay</StepLabel>
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: "bank", label: "Bank transfer", sub: "IBAN / Raast", icon: Building2 },
                      { id: "jazzcash", label: "JazzCash", sub: "Mobile wallet", icon: Smartphone },
                      { id: "card", label: "Card", sub: "Coming soon", icon: CreditCard },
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
                      {method === "bank" ? "Transfer to our bank account" : "Send to our JazzCash account"}
                    </p>
                    <span className="shrink-0 rounded-full bg-white px-3 py-1 font-display text-sm font-bold text-brand-700 ring-1 ring-ink/5">
                      {pkr(amount)}
                    </span>
                  </div>
                  {method === "bank" ? (
                    <div>
                      <CopyRow label="Bank" value={donation.bank.bankName} />
                      <CopyRow label="Account title" value={donation.bank.accountTitle} />
                      <CopyRow label="Account number" value={donation.bank.accountNumber} />
                      <CopyRow label="IBAN (also works with Raast)" value={donation.bank.iban} />
                      <CopyRow label="Branch" value={donation.bank.branch} />
                      <CopyRow label="SWIFT (for overseas transfers)" value={donation.bank.swift} />
                    </div>
                  ) : (
                    <div>
                      <CopyRow label="Account title" value={donation.jazzcash.accountTitle} />
                      <CopyRow label="JazzCash number" value={donation.jazzcash.number} />
                      <p className="mt-3 text-sm text-muted">
                        Open the JazzCash app → <strong>Send Money</strong> → <strong>JazzCash Account</strong> → enter the number above. You can also send from any bank app using the &ldquo;Mobile Wallet&rdquo; option.
                      </p>
                    </div>
                  )}
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-gold-100 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-xs text-ink/70">Write this reference in the payment note</p>
                      <p className="font-mono text-lg font-bold tracking-wider text-ink">{reference}</p>
                    </div>
                    <CopyButton value={reference} />
                  </div>
                </motion.div>
              </AnimatePresence>

              <div>
                <StepLabel n={6}>Confirm your donation</StepLabel>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  After paying, send us the screenshot on WhatsApp. Your donation details are filled in
                  for you, and we&apos;ll reply with your receipt
                  {frequency === "monthly" ? " and a friendly reminder each month" : ""}.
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
                  I&apos;ve paid. Confirm on WhatsApp
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ───── Right: summary ───── */}
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-700 p-7 text-white">
          <svg aria-hidden viewBox="-320 -320 640 640" className="absolute -right-28 -top-28 h-72 w-72 animate-spin-slow text-white/10" fill="none" stroke="currentColor" strokeWidth="3">
            <rect x="-210" y="-210" width="420" height="420" />
            <rect x="-210" y="-210" width="420" height="420" transform="rotate(45)" />
            <circle r="297" />
          </svg>
          <p className="relative text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">Your gift</p>
          <motion.p
            key={amount}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="relative mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl"
          >
            {pkr(amount)}
          </motion.p>
          <p className="relative mt-1 text-sm text-white/70">{frequency === "monthly" ? "every month" : "one-time donation"}</p>

          <dl className="relative mt-6 space-y-3 border-t border-white/15 pt-5 text-sm">
            {[
              ["Fund", fund],
              ["Type", type],
              ["Payment", stage === "payment" ? methodLabel : "Bank transfer or JazzCash"],
              ...(onBehalf ? [["On behalf of", onBehalf]] : []),
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-white/65">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ul className="mt-4 space-y-2.5">
          {[
            { icon: ShieldCheck, text: "Every rupee is recorded and receipted" },
            { icon: Lock, text: "We never ask for your card or PIN" },
            { icon: HeartHandshake, text: "Photo and video updates from the project site" },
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
      aria-label="Copy reference"
      className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
        copied ? "bg-brand-600 text-white" : "bg-white text-brand-700 hover:bg-brand-50"
      }`}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
