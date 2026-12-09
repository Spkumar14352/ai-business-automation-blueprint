"use client";

import { useState, type FormEvent } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const field = "w-full rounded-[4px] border border-line-2 bg-ink px-4 text-paper placeholder:text-faint focus:border-lime focus:outline-none";

export function SupportForm() {
  const [state, setState] = useState<{ s: "idle" | "sending" | "done" | "error"; msg?: string }>({ s: "idle" });

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState({ s: "sending" });
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(["name", "email", "topic", "message", "orderRef", "company"].map((k) => [k, (f.get(k) as string) || undefined]))),
    }).catch(() => null);
    if (res?.ok) {
      const data = await res.json();
      return setState({ s: "done", msg: data.reference });
    }
    setState({ s: "error", msg: res?.status === 503 ? "The contact form isn't connected yet. It will be available before launch." : res?.status === 400 ? "Please fill in every required field. Messages need at least 10 characters." : "Something went wrong. Please try again." });
  }

  if (state.s === "done") return <p role="status" className="flex items-center gap-2 rounded-card border border-success/40 bg-success/[0.07] p-4"><Check aria-hidden className="size-4 text-success" /> Message received. Your reference is {state.msg}.</p>;

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">Name<input name="name" required maxLength={120} autoComplete="name" className={`${field} mt-2 h-11`} /></label>
        <label className="block text-sm font-medium">Email<input name="email" type="email" required autoComplete="email" className={`${field} mt-2 h-11`} /></label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">Topic
          <select name="topic" required defaultValue="product" className={`${field} mt-2 h-11`}>
            <option value="product">Question about the product</option>
            <option value="order">An order</option>
            <option value="download">A download</option>
            <option value="refund">A refund</option>
            <option value="other">Something else</option>
          </select>
        </label>
        <label className="block text-sm font-medium">Order reference <span className="font-normal text-faint">(optional)</span><input name="orderRef" maxLength={64} className={`${field} mt-2 h-11`} /></label>
      </div>
      <label className="block text-sm font-medium">Message<textarea name="message" required minLength={10} maxLength={4000} rows={6} className={`${field} mt-2 py-3`} /></label>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {state.s === "error" && <p role="alert" className="text-sm text-error">{state.msg}</p>}
      <Button type="submit" disabled={state.s === "sending"}>{state.s === "sending" && <Loader2 aria-hidden className="size-4 animate-spin" />} Send message</Button>
    </form>
  );
}
