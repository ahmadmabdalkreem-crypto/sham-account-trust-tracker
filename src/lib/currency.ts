import { useEffect, useState } from "react";
import { getUsdRate, getEurPerUsd, FALLBACK_RATE, FALLBACK_EUR_PER_USD } from "@/lib/exchange-rate.functions";

export type CurrencyCode = "SYP" | "USD" | "EUR";

export const CURRENCIES: { code: CurrencyCode; name: string; symbol: string }[] = [
  { code: "SYP", name: "ليرة سورية", symbol: "ل.س" },
  { code: "USD", name: "دولار أمريكي", symbol: "$" },
  { code: "EUR", name: "يورو", symbol: "€" },
];

/** رصيد توضيحي بالليرة السورية الجديدة. */
export const DEMO_BALANCE_SYP = 1254;

export type Rates = { usd: number; eur: number };

/** أسعار الصرف الحية (ليرة لكل دولار / يورو) مع قيم احتياطية. */
export function useRates(): Rates {
  const [rates, setRates] = useState<Rates>({ usd: FALLBACK_RATE, eur: FALLBACK_RATE / FALLBACK_EUR_PER_USD });
  useEffect(() => {
    let alive = true;
    Promise.all([getUsdRate(), getEurPerUsd()])
      .then(([u, e]) => { if (alive) setRates({ usd: u.rate, eur: u.rate / e.eurPerUsd }); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return rates;
}

/** يحوّل مبلغاً بالليرة السورية إلى العملة المختارة. */
export function fromSyp(amountSyp: number, code: CurrencyCode, rates: Rates): number {
  if (code === "USD") return amountSyp / rates.usd;
  if (code === "EUR") return amountSyp / rates.eur;
  return amountSyp;
}

export function formatMoney(value: number, code: CurrencyCode): string {
  const c = CURRENCIES.find((x) => x.code === code)!;
  const n = value.toLocaleString("en-US", code === "SYP"
    ? { maximumFractionDigits: 0 }
    : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return code === "SYP" ? `SYP ${n}` : `${c.symbol} ${n}`;
}
