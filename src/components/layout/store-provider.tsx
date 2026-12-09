"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { regions, formatPrice, isRegionKey, type RegionKey, type RegionPricing } from "@/config/pricing";
import type { LaunchMode } from "@/lib/launch-types";

interface StoreState {
  mode: LaunchMode;
  /** Whether launch-list sign-up is connected and switched on. */
  launchListOpen: boolean;
  region: RegionKey;
  pricing: RegionPricing;
  price: string;
  /** True when the region came from a browser hint rather than a manual choice. */
  suggested: boolean;
  setRegion: (r: RegionKey) => void;
}

const StoreContext = createContext<StoreState | null>(null);
const STORAGE_KEY = "pxd-region";

/**
 * A non-invasive region hint from the browser's own locale and time zone.
 * Only a suggestion for display: it is never treated as the billing country.
 */
function suggestRegion(): RegionKey {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return "in";
    if (navigator.languages?.some((l) => /-IN$/i.test(l))) return "in";
  } catch {}
  return "intl";
}

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
}
/** Snapshot string: "<region>:manual" or "<region>:suggested". */
function getSnapshot(): string {
  const saved = localStorage.getItem(STORAGE_KEY);
  return isRegionKey(saved) ? `${saved}:manual` : `${suggestRegion()}:suggested`;
}
const getServerSnapshot = () => "in:suggested";

export function StoreProvider({ mode, launchListOpen, children }: { mode: LaunchMode; launchListOpen: boolean; children: ReactNode }) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [regionPart, source] = snap.split(":");
  const region: RegionKey = isRegionKey(regionPart) ? regionPart : "in";
  const suggested = source === "suggested";

  const setRegion = useCallback((r: RegionKey) => {
    localStorage.setItem(STORAGE_KEY, r);
    listeners.forEach((l) => l());
  }, []);

  const value = useMemo<StoreState>(() => {
    const pricing = regions[region];
    return { mode, launchListOpen, region, pricing, price: formatPrice(pricing), suggested, setRegion };
  }, [mode, launchListOpen, region, suggested, setRegion]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreState {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
