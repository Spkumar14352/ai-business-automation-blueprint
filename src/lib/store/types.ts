export type OrderStatus =
  | "created"
  | "authorized"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded"
  | "partially_refunded"
  | "amount_mismatch"
  | "duplicate";

export interface Order {
  id: string;
  product_slug: string;
  region: "in" | "intl";
  provider: "razorpay" | "gumroad";
  currency: string;
  amount_minor: number;
  buyer_email: string;
  buyer_name: string | null;
  status: OrderStatus;
  test_mode: boolean;
  provider_order_id: string | null;
  provider_payment_id: string | null;
  duplicate_payment_ids: string[];
  amount_refunded_minor: number;
  checkout_token_hash: string | null;
  terms_accepted_at: string | null;
  failure_reason: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export type NewOrder = Pick<
  Order,
  "product_slug" | "region" | "provider" | "currency" | "amount_minor" | "buyer_email" | "buyer_name" | "test_mode" | "checkout_token_hash" | "terms_accepted_at"
>;

export type OrderPatch = Partial<Omit<Order, "id" | "created_at" | "updated_at">>;

export interface Grant {
  id: string;
  order_id: string;
  token_hash: string;
  expires_at: string;
  max_downloads: number;
  download_count: number;
  recovery_count: number;
  revoked_at: string | null;
  email_sent_at: string | null;
  last_downloaded_at: string | null;
  created_at: string;
}

export type ClaimResult = "ok" | "not_found" | "revoked" | "expired" | "limit";

export type EventState = "new" | "unprocessed" | "processed";

/**
 * Persistence for orders and delivery. Conditional updates must be atomic:
 * `updateOrder` with `fromStatuses` only changes a row that is still in one of
 * those statuses, and returns null otherwise. That is what makes payment
 * fulfilment idempotent under concurrent webhook + callback delivery.
 */
export interface Store {
  readonly driver: "supabase" | "file";
  insertOrder(o: NewOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | null>;
  findOrderByProviderOrderId(providerOrderId: string): Promise<Order | null>;
  findPaidOrder(email: string, slug: string, testMode: boolean): Promise<Order | null>;
  findOpenOrder(email: string, slug: string, testMode: boolean, createdAfter: string): Promise<Order | null>;
  /** Returns the updated row, null if the status guard didn't match, or "conflict" on the one-paid-order unique index. */
  updateOrder(id: string, patch: OrderPatch, fromStatuses?: OrderStatus[]): Promise<Order | null | "conflict">;
  /** Record a webhook event once. */
  recordEvent(provider: string, eventId: string, type: string, payload: unknown): Promise<EventState>;
  markEventProcessed(provider: string, eventId: string): Promise<void>;
  insertGrant(g: Pick<Grant, "order_id" | "token_hash" | "expires_at" | "max_downloads">): Promise<Grant | "exists">;
  getGrantByOrder(orderId: string): Promise<Grant | null>;
  updateGrant(id: string, patch: Partial<Omit<Grant, "id" | "order_id" | "created_at">>): Promise<void>;
  listRecentOrders(limit: number): Promise<Order[]>;
  claimDownload(tokenHash: string, ip: string | null, userAgent: string | null): Promise<{ result: ClaimResult; orderId: string | null }>;
}
