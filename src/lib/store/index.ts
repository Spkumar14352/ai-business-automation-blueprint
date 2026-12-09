import "server-only";
import { supabaseAdmin } from "@/lib/supabase/server";
import { fileStore } from "./file";
import { supabaseStore } from "./supabase";
import type { Store } from "./types";

export type { Store, Order, Grant, OrderStatus } from "./types";

/** True on any Vercel deployment (preview or production). */
export function onVercel(): boolean {
  return Boolean(process.env.VERCEL_ENV);
}

let cached: Store | null | undefined;

/**
 * The order store.
 *  - Supabase (service role) when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set.
 *  - A local JSON file when STORE_DRIVER=file and STORE_FILE are set, for tests
 *    and local development. Never allowed on Vercel.
 *  - null otherwise: checkout reports "not configured" instead of failing.
 */
export function getStore(): Store | null {
  if (cached !== undefined) return cached;
  if (process.env.STORE_DRIVER === "file") {
    cached = !onVercel() && process.env.STORE_FILE ? fileStore(process.env.STORE_FILE) : null;
    return cached;
  }
  const db = supabaseAdmin();
  cached = db ? supabaseStore(db) : null;
  return cached;
}
