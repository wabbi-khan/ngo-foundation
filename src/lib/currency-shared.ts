// Shared by server and client. All amounts are stored and paid in PKR;
// USD and EUR are only shown as approximate equivalents.

export const currencies = ["PKR", "USD", "EUR"] as const;
export type Currency = (typeof currencies)[number];

export const isCurrency = (v: unknown): v is Currency => currencies.includes(v as Currency);

/** How many units of each currency one rupee buys, plus when the rates were published. */
export type Rates = { USD: number; EUR: number; updated: string | null };

/** Used only if the rates service can't be reached. Roughly right; marked as not live. */
export const fallbackRates: Rates = { USD: 0.0036, EUR: 0.0034, updated: null };

export const currencySymbol: Record<Currency, string> = { PKR: "Rs", USD: "$", EUR: "€" };

/** Amount buttons on the donate form when a foreign currency is picked (in that currency). */
export const foreignPresets = [10, 25, 50, 100];

/** Formats an amount that is already in USD or EUR, e.g. 25 → "$25", 9.5 → "$9.50". */
export function formatCurrency(value: number, currency: Exclude<Currency, "PKR">) {
  const whole = value >= 100 || Number.isInteger(value);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    // Whole numbers for normal amounts; cents only for small, uneven ones.
    maximumFractionDigits: whole ? 0 : 2,
    minimumFractionDigits: whole ? 0 : 2,
  }).format(whole ? Math.round(value) : value);
}

/** Converts a rupee amount and formats it, e.g. 185000 → "$669" or "€626". */
export function formatForeign(pkrAmount: number, currency: Exclude<Currency, "PKR">, rates: Rates) {
  return formatCurrency(pkrAmount * rates[currency], currency);
}
