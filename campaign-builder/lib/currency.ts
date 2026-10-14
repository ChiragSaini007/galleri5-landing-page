import type { Currency } from "./types";

export const CURRENCIES: Record<Currency, { symbol: string; locale: string; label: string }> = {
  INR: { symbol: "₹", locale: "en-IN", label: "INR (₹)" },
  USD: { symbol: "$", locale: "en-US", label: "USD ($)" },
  EUR: { symbol: "€", locale: "en-IE", label: "EUR (€)" },
  GBP: { symbol: "£", locale: "en-GB", label: "GBP (£)" },
  AED: { symbol: "AED", locale: "en-AE", label: "AED" },
};

export const currencySymbol = (c: Currency) => CURRENCIES[c].symbol;

/** Locale-correct money, e.g. INR 1200000 -> ₹12,00,000 (lakh grouping). */
export function formatMoney(amount: number, currency: Currency): string {
  return new Intl.NumberFormat(CURRENCIES[currency].locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
