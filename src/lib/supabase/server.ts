import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/**
 * Service-role client for route handlers only. Returns null when Supabase is
 * not configured (local development, previews without secrets) so callers can
 * degrade gracefully instead of crashing.
 *
 * All tables used here have RLS enabled with no public policies, so only this
 * server-side client can read or write them.
 */
export function supabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  client ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

export const TABLES = {
  interest: "pxd_interest_registrations",
  orders: "pxd_orders",
  events: "pxd_payment_events",
  grants: "pxd_download_grants",
  downloads: "pxd_download_events",
  support: "pxd_support_requests",
} as const;

export const PRODUCT_BUCKET = process.env.SUPABASE_PRODUCT_BUCKET || "pxd-products";
