/**
 * Regional pricing and payment provider selection.
 *
 * Amounts are integers in the currency's smallest unit (paise / cents) so the
 * server can pass them straight to the provider. The browser never sends an
 * amount: checkout routes look the price up here by region.
 *
 * Amounts can be overridden per environment with PRICE_IN_MINOR and
 * PRICE_INTL_MINOR without a code change.
 */

export type RegionKey = "in" | "intl";
export type ProviderKey = "razorpay" | "gumroad";

export interface RegionPricing {
  key: RegionKey;
  label: string;
  currency: "INR" | "USD";
  amountMinor: number;
  provider: ProviderKey;
  providerLabel: string;
}

function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export const regions: Record<RegionKey, RegionPricing> = {
  in: {
    key: "in",
    label: "India",
    currency: "INR",
    amountMinor: envInt("NEXT_PUBLIC_PRICE_IN_MINOR", 49900),
    provider: (process.env.NEXT_PUBLIC_PROVIDER_IN as ProviderKey) || "razorpay",
    providerLabel: "Razorpay",
  },
  intl: {
    key: "intl",
    label: "International",
    currency: "USD",
    amountMinor: envInt("NEXT_PUBLIC_PRICE_INTL_MINOR", 999),
    provider: (process.env.NEXT_PUBLIC_PROVIDER_INTL as ProviderKey) || "gumroad",
    providerLabel: "Gumroad",
  },
};

export function formatPrice(region: RegionPricing): string {
  const major = region.amountMinor / 100;
  return new Intl.NumberFormat(region.currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency: region.currency,
    minimumFractionDigits: Number.isInteger(major) ? 0 : 2,
  }).format(major);
}

export function isRegionKey(v: unknown): v is RegionKey {
  return v === "in" || v === "intl";
}
