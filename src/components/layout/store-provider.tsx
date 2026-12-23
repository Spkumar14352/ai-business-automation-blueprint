"use client";

import { initialCheckoutState, resolveCheckoutState, type CheckoutState } from "@/lib/checkout-state";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { regions, formatPrice, type RegionPricing } from "@/config/pricing";
import type { LaunchMode } from "@/lib/launch-types";
import { centralCheckout } from "@/config/product";

const CENTRAL_URL = centralCheckout.url;

/**
 * India checkout state, read from /api/checkout/config. The rules for what shows
 * before it answers, or when it can't, are in lib/checkout-state.ts.
 */
export type { CheckoutState };

interface StoreState {
  mode: LaunchMode;
  checkout: CheckoutState;
  /** Where purchase buttons go: the central ProdXStore checkout (or the local test checkout). */
  checkoutUrl: string;
  /** India price (₹499). The Blueprint is sold in India only, in INR. */
  indiaPrice: string;
  /** Whether launch-list sign-up is connected and switched on. */
  launchListOpen: boolean;
  /** Always India: international (USD) checkout is not offered for this product. */
  region: "in";
  pricing: RegionPricing;
  price: string;
}

const StoreContext = createContext<StoreState | null>(null);

export function StoreProvider({ mode, launchListOpen, children }: { mode: LaunchMode; launchListOpen: boolean; children: ReactNode }) {
  const [checkout, setCheckout] = useState<CheckoutState>(() => initialCheckoutState(mode));
  const [checkoutUrl, setCheckoutUrl] = useState<string>(CENTRAL_URL);
  useEffect(() => {
    let alive = true;
    fetch("/api/checkout/config", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<{ mode?: string; url?: string }>) : { mode: undefined, url: undefined }))
      .then((c) => {
        if (!alive) return;
        setCheckout(resolveCheckoutState(mode, c.mode));
        if (c.url) setCheckoutUrl(c.url);
      })
      .catch(() => alive && setCheckout(resolveCheckoutState(mode, undefined)));
    return () => { alive = false; };
  }, [mode]);

  const value = useMemo<StoreState>(() => {
    const pricing = regions.in;
    const price = formatPrice(pricing);
    return { mode, checkout, checkoutUrl, indiaPrice: price, launchListOpen, region: "in", pricing, price };
  }, [mode, checkout, checkoutUrl, launchListOpen]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreState {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
