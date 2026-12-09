import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { TABLES } from "@/lib/supabase/server";
import type { ClaimResult, EventState, Grant, NewOrder, Order, OrderPatch, OrderStatus, Store } from "./types";

/** Production store: Supabase Postgres via the service-role client (server only). */
export function supabaseStore(db: SupabaseClient): Store {
  return {
    driver: "supabase",

    async insertOrder(o: NewOrder) {
      const { data, error } = await db.from(TABLES.orders).insert(o).select("*").single();
      if (error || !data) throw new Error(`order_insert_failed: ${error?.message}`);
      return data as Order;
    },

    async getOrder(id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
      const { data } = await db.from(TABLES.orders).select("*").eq("id", id).maybeSingle();
      return (data as Order) ?? null;
    },

    async findOrderByProviderOrderId(providerOrderId) {
      const { data } = await db.from(TABLES.orders).select("*").eq("provider_order_id", providerOrderId).maybeSingle();
      return (data as Order) ?? null;
    },

    async findPaidOrder(email, slug, testMode) {
      const { data } = await db
        .from(TABLES.orders)
        .select("*")
        .eq("buyer_email", email)
        .eq("product_slug", slug)
        .eq("test_mode", testMode)
        .eq("status", "paid")
        .limit(1)
        .maybeSingle();
      return (data as Order) ?? null;
    },

    async findOpenOrder(email, slug, testMode, createdAfter) {
      const { data } = await db
        .from(TABLES.orders)
        .select("*")
        .eq("buyer_email", email)
        .eq("product_slug", slug)
        .eq("test_mode", testMode)
        .eq("status", "created")
        .gt("created_at", createdAfter)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      return (data as Order) ?? null;
    },

    async updateOrder(id, patch: OrderPatch, fromStatuses?: OrderStatus[]) {
      let q = db.from(TABLES.orders).update(patch).eq("id", id);
      if (fromStatuses) q = q.in("status", fromStatuses);
      const { data, error } = await q.select("*");
      if (error) {
        if (error.code === "23505") return "conflict";
        throw new Error(`order_update_failed: ${error.message}`);
      }
      return (data?.[0] as Order) ?? null;
    },

    async recordEvent(provider, eventId, type, payload): Promise<EventState> {
      const { error } = await db.from(TABLES.events).insert({ provider, event_id: eventId, event_type: type, payload });
      if (!error) return "new";
      if (error.code !== "23505") throw new Error(`event_insert_failed: ${error.message}`);
      const { data } = await db.from(TABLES.events).select("processed_at").eq("provider", provider).eq("event_id", eventId).maybeSingle();
      return data?.processed_at ? "processed" : "unprocessed";
    },

    async markEventProcessed(provider, eventId) {
      await db.from(TABLES.events).update({ processed_at: new Date().toISOString() }).eq("provider", provider).eq("event_id", eventId);
    },

    async insertGrant(g) {
      const { data, error } = await db.from(TABLES.grants).insert(g).select("*").single();
      if (error) {
        if (error.code === "23505") return "exists";
        throw new Error(`grant_insert_failed: ${error.message}`);
      }
      return data as Grant;
    },

    async getGrantByOrder(orderId) {
      const { data } = await db.from(TABLES.grants).select("*").eq("order_id", orderId).maybeSingle();
      return (data as Grant) ?? null;
    },

    async updateGrant(id, patch) {
      const { error } = await db.from(TABLES.grants).update(patch).eq("id", id);
      if (error) throw new Error(`grant_update_failed: ${error.message}`);
    },

    async listRecentOrders(limit) {
      const { data } = await db.from(TABLES.orders).select("*").order("created_at", { ascending: false }).limit(limit);
      return (data as Order[]) ?? [];
    },

    async claimDownload(tokenHash, ip, userAgent) {
      const { data, error } = await db.rpc("pxd_claim_download", { p_token_hash: tokenHash, p_ip: ip, p_user_agent: userAgent });
      if (error) throw new Error(`claim_failed: ${error.message}`);
      const row = Array.isArray(data) ? data[0] : data;
      return { result: (row?.result ?? "not_found") as ClaimResult, orderId: row?.order_id ?? null };
    },
  };
}
