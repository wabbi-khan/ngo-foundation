"use client";

import { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { useI18n } from "@/i18n/client";
import { fmt, pkr, type Locale } from "@/i18n/config";
import { currencies, currencySymbol, formatForeign, isCurrency, type Currency, type Rates } from "@/lib/currency-shared";

/* ─────────── the visitor's choice, remembered in this browser ─────────── */

const KEY = "currency";
const EVENT = "currency-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function readChoice(): Currency {
  try {
    const v = localStorage.getItem(KEY);
    return isCurrency(v) ? v : "PKR";
  } catch {
    return "PKR";
  }
}

const RatesContext = createContext<Rates | null>(null);

/** Gives client components today's rates (fetched on the server). */
export function CurrencyProvider({ rates, children }: { rates: Rates; children: React.ReactNode }) {
  return <RatesContext.Provider value={rates}>{children}</RatesContext.Provider>;
}

export function useCurrency() {
  const rates = useContext(RatesContext);
  if (!rates) throw new Error("useCurrency must be used inside <CurrencyProvider>");
  // The server and first paint always use PKR, then the saved choice takes over: no hydration mismatch.
  const currency = useSyncExternalStore(subscribe, readChoice, () => "PKR" as Currency);
  const setCurrency = useCallback((c: Currency) => {
    try {
      localStorage.setItem(KEY, c);
    } catch {
      /* private mode: the choice just isn't remembered */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  /** A rupee amount in the picked currency ("$669"), or null while PKR is picked. */
  const convert = useCallback(
    (pkrAmount: number) => (currency === "PKR" ? null : formatForeign(pkrAmount, currency, rates)),
    [currency, rates],
  );
  /** A rupee amount formatted in whatever currency is picked: "PKR 185,000" or "$669". */
  const money = useCallback((pkrAmount: number, lang: Locale) => convert(pkrAmount) ?? pkr(pkrAmount, lang), [convert]);
  return { currency, setCurrency, rates, convert, money };
}

/* ─────────── UI ─────────── */

/** Small PKR | $ | € switch. */
export function CurrencySwitcher({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const { t } = useI18n();
  const { currency, setCurrency } = useCurrency();
  const ring = tone === "dark" ? "ring-white/20" : "ring-brand-200";
  return (
    <div role="group" aria-label={t.currency.label} title={t.currency.label} dir="ltr" className={`inline-flex rounded-full p-0.5 ring-1 ${ring} ${className}`}>
      {currencies.map((c) => {
        const active = c === currency;
        return (
          <button
            key={c}
            type="button"
            onClick={() => setCurrency(c)}
            aria-pressed={active}
            aria-label={c}
            className={`min-w-9 flex-1 rounded-full px-2.5 py-1.5 text-sm font-semibold transition-colors ${
              active
                ? "bg-brand-600 text-white"
                : tone === "dark"
                  ? "text-white/80 hover:bg-white/10"
                  : "text-brand-700 hover:bg-brand-50"
            }`}
          >
            {currencySymbol[c]}
          </button>
        );
      })}
    </div>
  );
}

/** A rupee amount in the visitor's currency: "PKR 185,000", "$669" or "€626". */
export function Price({ amount, suffix, className = "" }: { amount: number; suffix?: React.ReactNode; className?: string }) {
  const { lang } = useI18n();
  const { money } = useCurrency();
  return (
    <span className={className}>
      <bdi>{money(amount, lang)}</bdi>
      {suffix}
    </span>
  );
}

/** "Converted at today's rate. Donations are received in PKR." Shown only when a foreign currency is picked. */
export function CurrencyNote({ className = "" }: { className?: string }) {
  const { t, lang } = useI18n();
  const { currency, rates } = useCurrency();
  if (currency === "PKR") return null;
  const date = rates.updated
    ? new Date(rates.updated).toLocaleDateString(lang === "ar" ? "ar" : "en-GB", { day: "numeric", month: "short", year: "numeric" })
    : null;
  return (
    <p className={`text-xs text-muted ${className}`}>
      {date ? fmt(t.currency.note, { date }) : t.currency.noteOffline}{" "}
      <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-brand-700">
        {t.currency.ratesBy}
      </a>
    </p>
  );
}
