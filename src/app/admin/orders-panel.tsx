import { connection } from "next/server";
import { getStore } from "@/lib/store";
import { orderRef } from "@/lib/delivery";
import { checkoutAvailability } from "@/lib/payments/availability";
import { productFileExists } from "@/lib/storage";

/** Runtime order overview for the owner (behind /admin basic auth). Read-only. */
export async function OrdersPanel() {
  await connection();
  const store = getStore();
  const availability = checkoutAvailability();
  const zip = await productFileExists().catch(() => false);
  const orders = store ? await store.listRecentOrders(50) : [];
  const flagged = orders.filter((o) => o.status === "duplicate" || o.status === "amount_mismatch" || o.duplicate_payment_ids.length > 0);
  return (
    <section className="mt-8 rounded-card border border-line bg-card p-6 text-sm">
      <h2 className="font-semibold">Checkout and orders (live data)</h2>
      <p className="mt-2 text-muted">
        Checkout: <strong className="text-paper">{availability.mode}</strong>{availability.mode === "closed" ? ` (${availability.reason})` : ""} · Store: {store?.driver ?? "not configured"} · Private ZIP present: {zip ? "yes" : "no"}
      </p>
      {flagged.length > 0 && (
        <p className="mt-3 rounded-[4px] border border-warning/40 bg-warning/[0.06] p-3 text-paper">
          {flagged.length} order(s) need attention (duplicate payment or amount mismatch). Refund duplicates in the Razorpay dashboard.
        </p>
      )}
      {orders.length === 0 ? (
        <p className="mt-4 text-faint">No orders yet.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left">
            <thead className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-faint">
              <tr><th className="py-2 pr-4">Ref</th><th className="pr-4">Created</th><th className="pr-4">Email</th><th className="pr-4">Status</th><th className="pr-4">Mode</th><th className="pr-4">Payment</th><th>Flags</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-2 pr-4 font-mono">{orderRef(o)}</td>
                  <td className="pr-4 text-muted">{o.created_at.slice(0, 16).replace("T", " ")}</td>
                  <td className="pr-4">{o.buyer_email}</td>
                  <td className="pr-4">{o.status}</td>
                  <td className="pr-4">{o.test_mode ? "test" : "live"}</td>
                  <td className="pr-4 font-mono text-xs">{o.provider_payment_id ?? "—"}</td>
                  <td className="text-warning">{o.duplicate_payment_ids.length ? `extra payments: ${o.duplicate_payment_ids.join(", ")}` : o.status === "duplicate" ? "duplicate order" : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
