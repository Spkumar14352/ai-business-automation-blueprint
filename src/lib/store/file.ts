import "server-only";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import type { ClaimResult, Grant, Order, Store } from "./types";

/**
 * Local JSON-file store for automated tests and local development only.
 * Refused on any Vercel deployment (see store/index.ts). Every operation reads,
 * changes and writes the file synchronously, so within one Node process each
 * call is atomic, mirroring the conditional updates of the Supabase driver.
 */
interface Data {
  orders: Order[];
  events: { provider: string; event_id: string; event_type: string; payload: unknown; received_at: string; processed_at: string | null }[];
  grants: Grant[];
  downloads: { grant_id: string; ip: string | null; user_agent: string | null; created_at: string }[];
}

export function fileStore(path: string): Store {
  const load = (): Data =>
    existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as Data) : { orders: [], events: [], grants: [], downloads: [] };
  const save = (d: Data) => {
    writeFileSync(`${path}.tmp`, JSON.stringify(d, null, 2));
    renameSync(`${path}.tmp`, path);
  };
  const now = () => new Date().toISOString();

  return {
    driver: "file",

    async insertOrder(o) {
      const d = load();
      const row: Order = {
        ...o,
        id: randomUUID(),
        status: "created",
        provider_order_id: null,
        provider_payment_id: null,
        duplicate_payment_ids: [],
        amount_refunded_minor: 0,
        failure_reason: null,
        paid_at: null,
        created_at: now(),
        updated_at: now(),
      };
      d.orders.push(row);
      save(d);
      return row;
    },

    async getOrder(id) {
      return load().orders.find((o) => o.id === id) ?? null;
    },

    async findOrderByProviderOrderId(pid) {
      return load().orders.find((o) => o.provider_order_id === pid) ?? null;
    },

    async findPaidOrder(email, slug, testMode) {
      return load().orders.find((o) => o.buyer_email === email && o.product_slug === slug && o.test_mode === testMode && o.status === "paid") ?? null;
    },

    async findOpenOrder(email, slug, testMode, after) {
      return (
        load()
          .orders.filter((o) => o.buyer_email === email && o.product_slug === slug && o.test_mode === testMode && o.status === "created" && o.created_at > after)
          .sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null
      );
    },

    async updateOrder(id, patch, from) {
      const d = load();
      const o = d.orders.find((x) => x.id === id);
      if (!o || (from && !from.includes(o.status))) return null;
      const next = { ...o, ...patch, updated_at: now() };
      if (next.status === "paid" && o.status !== "paid") {
        // Same rule as the partial unique index pxd_orders_one_paid_per_buyer.
        const clash = d.orders.some((x) => x.id !== id && x.status === "paid" && x.buyer_email === next.buyer_email && x.product_slug === next.product_slug && x.test_mode === next.test_mode);
        if (clash) return "conflict";
      }
      Object.assign(o, next);
      save(d);
      return o;
    },

    async recordEvent(provider, eventId, type, payload) {
      const d = load();
      const e = d.events.find((x) => x.provider === provider && x.event_id === eventId);
      if (e) return e.processed_at ? "processed" : "unprocessed";
      d.events.push({ provider, event_id: eventId, event_type: type, payload, received_at: now(), processed_at: null });
      save(d);
      return "new";
    },

    async markEventProcessed(provider, eventId) {
      const d = load();
      const e = d.events.find((x) => x.provider === provider && x.event_id === eventId);
      if (e) e.processed_at = now();
      save(d);
    },

    async insertGrant(g) {
      const d = load();
      if (d.grants.some((x) => x.order_id === g.order_id || x.token_hash === g.token_hash)) return "exists";
      const row: Grant = { ...g, id: randomUUID(), download_count: 0, recovery_count: 0, revoked_at: null, email_sent_at: null, last_downloaded_at: null, created_at: now() };
      d.grants.push(row);
      save(d);
      return row;
    },

    async getGrantByOrder(orderId) {
      return load().grants.find((g) => g.order_id === orderId) ?? null;
    },

    async updateGrant(id, patch) {
      const d = load();
      const g = d.grants.find((x) => x.id === id);
      if (g) Object.assign(g, patch);
      save(d);
    },

    async listRecentOrders(limit) {
      return [...load().orders].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, limit);
    },

    async claimDownload(tokenHash, ip, userAgent) {
      const d = load();
      const g = d.grants.find((x) => x.token_hash === tokenHash);
      if (!g) return { result: "not_found" as ClaimResult, orderId: null };
      const o = d.orders.find((x) => x.id === g.order_id);
      let result: ClaimResult = "ok";
      if (g.revoked_at || !o || !["paid", "partially_refunded"].includes(o.status)) result = "revoked";
      else if (g.expires_at < now()) result = "expired";
      else if (g.download_count >= g.max_downloads) result = "limit";
      if (result === "ok") {
        g.download_count += 1;
        g.last_downloaded_at = now();
        d.downloads.push({ grant_id: g.id, ip, user_agent: userAgent, created_at: now() });
        save(d);
      }
      return { result, orderId: g.order_id };
    },
  };
}
