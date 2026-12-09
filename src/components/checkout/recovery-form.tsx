"use client";

import { useState, type FormEvent } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { postJson } from "./session";

export function RecoveryForm() {
  const [state, setState] = useState<{ s: "idle" | "busy" | "done" | "error"; msg?: string }>({ s: "idle" });
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState({ s: "busy" });
    const r = await postJson("/api/order-recovery", { email: String(f.get("email") ?? ""), company: (f.get("company") as string) || undefined });
    if (r.status === 200) return setState({ s: "done" });
    setState({ s: "error", msg: r.status === 429 ? "Too many requests. Please wait 15 minutes and try again." : r.status === 503 ? "Order recovery isn't available yet." : r.status === 400 ? "Please enter a valid email address." : "Something went wrong. Please try again." });
  }
  if (state.s === "done") {
    return <p role="status" className="flex gap-2 rounded-card border border-success/40 bg-success/[0.07] p-4 text-sm"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" /> If that email has a paid order, a fresh download link is on its way. It replaces any earlier link. Check your spam folder too.</p>;
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <label htmlFor="rec-email" className="block text-sm font-medium">Email used at checkout</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id="rec-email" name="email" type="email" required autoComplete="email" placeholder="you@business.com" className="h-11 w-full min-w-0 rounded-[4px] border border-line-2 bg-ink px-4 focus:border-lime focus:outline-none sm:flex-1" />
        <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <Button type="submit" disabled={state.s === "busy"}>{state.s === "busy" && <Loader2 aria-hidden className="size-4 animate-spin" />} Send my link</Button>
      </div>
      {state.s === "error" && <p role="alert" className="text-sm text-error">{state.msg}</p>}
    </form>
  );
}
