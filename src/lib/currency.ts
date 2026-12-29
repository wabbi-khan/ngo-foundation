import { cacheLife, cacheTag } from "next/cache";
import { fallbackRates, type Rates } from "./currency-shared";

// Free, no API key, updated once a day. Its terms ask for the attribution link
// shown next to converted amounts (see CurrencyNote).
const RATES_URL = "https://open.er-api.com/v6/latest/PKR";

const sane = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0 && n < 1;

/** Today's PKR → USD / EUR rates, cached for hours. Never throws: falls back to fixed rates. */
export async function getRates(): Promise<Rates> {
  "use cache";
  cacheTag("rates");
  cacheLife("hours");
  try {
    const res = await fetch(RATES_URL, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!res.ok) return fallbackRates;
    const data = (await res.json()) as { result?: string; time_last_update_unix?: number; rates?: Record<string, unknown> };
    const usd = data.rates?.USD;
    const eur = data.rates?.EUR;
    if (data.result !== "success" || !sane(usd) || !sane(eur)) return fallbackRates;
    const updated = data.time_last_update_unix ? new Date(data.time_last_update_unix * 1000).toISOString() : null;
    return { USD: usd, EUR: eur, updated };
  } catch {
    return fallbackRates;
  }
}
