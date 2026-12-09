"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FlaskConical, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { product } from "@/config/product";
import { postJson, saveCheckout } from "./session";

type Config = { mode: "live" | "test" } | { mode: "closed"; reason: string };
interface ConfigResponse { mode: string; reason?: string; price: string; currency: string }
interface StartOk {
  kind: "razorpay"; keyId: string; razorpayOrderId: string; amountMinor: number; currency: string;
  orderId: string; checkoutToken: string; testMode: boolean; prefill: { name: string; email: string }; description: string;
}

interface RazorpayHandlerResponse { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }
interface RazorpayFailure { error?: { code?: string; description?: string } }
interface RazorpayInstance { open(): void; on(event: "payment.failed", cb: (r: RazorpayFailure) => void): void }
declare global { interface Window { Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance } }

const field = "mt-2 h-11 w-full rounded-[4px] border border-line-2 bg-ink px-4 text-paper placeholder:text-faint focus:border-lime focus:outline-none";
const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

function loadScript(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => resolve(Boolean(window.Razorpay));
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function CheckoutForm() {
  const router = useRouter();
  const [config, setConfig] = useState<(Config & { price?: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [already, setAlready] = useState(false);

  useEffect(() => {
    fetch("/api/checkout/config", { cache: "no-store" })
      .then((r) => r.json() as Promise<ConfigResponse>)
      .then((c) => setConfig(c.mode === "closed" ? { mode: "closed", reason: c.reason ?? "unknown", price: c.price } : { mode: c.mode as "live" | "test", price: c.price }))
      .catch(() => setConfig({ mode: "closed", reason: "network" }));
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setAlready(false);
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const start = await postJson<StartOk | { kind: "already_purchased" | "unavailable"; reason?: string }>("/api/checkout", {
      region: "in",
      name: String(f.get("name") ?? ""),
      email: String(f.get("email") ?? ""),
      acceptTerms: f.get("accept") === "on",
    });
    if (start.data?.kind === "already_purchased") { setBusy(false); setAlready(true); return; }
    if (start.status !== 200 || start.data?.kind !== "razorpay") {
      setBusy(false);
      setError(start.status === 400 ? "Please enter your name and a valid email, and accept the terms." : start.status === 429 ? "Too many attempts. Please wait a few minutes and try again." : "Checkout couldn't start. No payment was taken. Please try again shortly.");
      return;
    }
    const o = start.data as StartOk;
    saveCheckout(o.orderId, o.checkoutToken);
    if (!(await loadScript())) {
      setBusy(false);
      setError("The secure payment window couldn't load. Check your connection or disable content blockers, then try again.");
      return;
    }
    let failed = false;
    const rzp = new window.Razorpay!({
      key: o.keyId,
      amount: o.amountMinor,
      currency: o.currency,
      order_id: o.razorpayOrderId,
      name: "ProdX Digital",
      description: o.description,
      prefill: { name: o.prefill.name, email: o.prefill.email },
      notes: { internal_order_id: o.orderId },
      theme: { color: "#C9E64A" },
      handler: async (r: RazorpayHandlerResponse) => {
        await postJson("/api/checkout/verify", { orderId: o.orderId, token: o.checkoutToken, ...r });
        // The success page confirms the order from the server; it never trusts this redirect alone.
        router.push(`/payment/success?order=${o.orderId}`);
      },
      modal: {
        ondismiss: async () => {
          if (failed) return;
          await postJson("/api/checkout/cancel", { orderId: o.orderId, token: o.checkoutToken });
          setBusy(false);
          router.push(`/payment/failed?reason=cancelled&order=${o.orderId}`);
        },
      },
    });
    rzp.on("payment.failed", async (r) => {
      failed = true;
      await postJson("/api/checkout/failed", { orderId: o.orderId, token: o.checkoutToken, code: r.error?.code, description: r.error?.description });
      router.push(`/payment/failed?reason=failed&order=${o.orderId}`);
    });
    rzp.open();
  }

  if (!config) return <p className="flex items-center gap-2 text-muted" role="status"><Loader2 aria-hidden className="size-4 animate-spin" /> Checking checkout availability…</p>;

  if (config.mode === "closed") {
    return (
      <div className="space-y-6">
        <Notice tone="warning">
          <strong className="text-paper">Not on sale yet.</strong> {product.name} is in final release checks. No payments are being taken.
        </Notice>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/#pricing">See pricing</ButtonLink>
          <ButtonLink href="/#sample" variant="secondary">Read the free sample</ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {config.mode === "test" && (
        <div role="note" data-testid="test-mode-banner" className="flex gap-3 rounded-card border border-warning/50 bg-warning/[0.08] p-4 text-sm">
          <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
          <p><strong className="text-paper">Razorpay TEST MODE.</strong> <span className="text-muted">No real money is charged. Use Razorpay&apos;s published test cards or test UPI IDs. Test orders are kept separate from live orders.</span></p>
        </div>
      )}
      <form onSubmit={submit} className="space-y-5" aria-describedby="checkout-note">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-medium">Full name<input name="name" required maxLength={120} autoComplete="name" className={field} /></label>
          <label className="block text-sm font-medium">Email for delivery<input name="email" type="email" required autoComplete="email" className={field} /></label>
        </div>
        <p id="checkout-note" className="text-sm text-muted">Your download link is sent to this email. Check it carefully.</p>
        <label className="flex items-start gap-3 text-sm">
          <input name="accept" type="checkbox" required className="mt-1 size-4 accent-[var(--color-lime)]" />
          <span className="text-muted">I agree to the <Link href="/terms" className="text-paper underline underline-offset-4">Terms</Link>, <Link href="/refund-policy" className="text-paper underline underline-offset-4">Refund Policy</Link> and <Link href="/license" className="text-paper underline underline-offset-4">Product Licence</Link>, and understand this is a digital download.</span>
        </label>
        {error && <p role="alert" className="text-sm text-error">{error}</p>}
        {already && (
          <p role="alert" className="rounded-card border border-line-2 bg-card p-4 text-sm text-muted">
            This email already has a paid order for the Blueprint, so we haven&apos;t taken another payment. <Link href="/order-recovery" className="text-paper underline underline-offset-4">Get a fresh download link</Link>.
          </p>
        )}
        <Button type="submit" size="lg" disabled={busy} className="w-full sm:w-auto">
          {busy ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Lock aria-hidden className="size-4" />} Pay {config.price} securely
        </Button>
        <p className="flex items-center gap-2 text-xs text-faint"><ShieldCheck aria-hidden className="size-3.5" /> Payment is processed by Razorpay. We never see or store your card or UPI details.</p>
      </form>
    </div>
  );
}
