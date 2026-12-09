"use client";

import { useId, useState, type FormEvent } from "react";
import { Check, Clock, Loader2 } from "lucide-react";
import { useStore } from "@/components/layout/store-provider";
import { Button } from "@/components/ui/button";

type Status = "idle" | "sending" | "done" | "error";

/**
 * Launch-list / product-update registration.
 * Marketing consent is a separate, unticked checkbox and is never required.
 */
export function InterestForm({ source, cta = "Notify me at launch", compact = false }: { source: "prelaunch" | "sample" | "final-cta"; cta?: string; compact?: boolean }) {
  const id = useId();
  const { region, launchListOpen } = useStore();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    const res = await fetch("/api/interest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        marketingConsent: form.get("consent") === "on",
        region,
        source,
        company: form.get("company") || undefined,
      }),
    }).catch(() => null);
    if (res?.ok) return setStatus("done");
    setStatus("error");
    setError(
      res?.status === 503
        ? "Launch list sign-up isn't open yet. Please check back soon."
        : res?.status === 429
          ? "Too many attempts. Please try again in a few minutes."
          : "Something went wrong. Please check your email address and try again.",
    );
  }

  if (!launchListOpen) return <LaunchListClosed />;

  if (status === "done") {
    return (
      <p role="status" className="flex items-center gap-2 rounded-card border border-success/40 bg-success/[0.07] p-4 text-sm">
        <Check aria-hidden className="size-4 text-success" /> You&apos;re on the list. We&apos;ll email you when it&apos;s available.
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate={false} className="space-y-3">
      <div className={`flex gap-2 ${compact ? "flex-col sm:flex-row" : "flex-col sm:flex-row"}`}>
        <label htmlFor={`${id}-email`} className="sr-only">Email address</label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@business.com"
          className="h-11 w-full min-w-0 sm:flex-1 rounded-[4px] border border-line-2 bg-ink px-4 text-paper placeholder:text-faint focus:border-lime focus:outline-none"
          aria-describedby={error ? `${id}-err` : undefined}
        />
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" && <Loader2 aria-hidden className="size-4 animate-spin" />} {cta}
        </Button>
      </div>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <label className="flex items-start gap-2.5 text-sm text-muted">
        <input type="checkbox" name="consent" className="mt-0.5 size-4 accent-[#c9e64a]" />
        <span>Also send me occasional product updates from ProdX Digital. Optional; unsubscribe any time.</span>
      </label>
      <p className="text-xs text-faint">We&apos;ll use your email to tell you when the product launches. See our <a href="/privacy" className="underline underline-offset-2 hover:text-paper">Privacy Policy</a>.</p>
      {error && <p id={`${id}-err`} role="alert" className="text-sm text-error">{error}</p>}
    </form>
  );
}

/** Shown instead of the form while sign-up isn't connected, so nobody types an email that goes nowhere. */
export function LaunchListClosed() {
  return (
    <div role="status" className="flex gap-3 rounded-card border border-line-2 bg-ink-2 p-4 text-sm leading-relaxed">
      <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
      <p>
        <span className="font-semibold text-paper">Launch-list sign-up opens soon.</span>{" "}
        <span className="text-muted">It isn&apos;t accepting emails yet. Launch details will be announced on this page.</span>
      </p>
    </div>
  );
}
