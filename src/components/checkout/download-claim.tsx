"use client";

import { useState, useSyncExternalStore } from "react";
import { Download, Loader2, Lock, TimerOff, Ban, CircleX } from "lucide-react";
import { StatusPage } from "@/components/ui/status-page";
import { Button, ButtonLink } from "@/components/ui/button";
import { postJson } from "./session";

function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
const readToken = () => new URLSearchParams(window.location.hash.slice(1)).get("token");

type Claim = { ok: true; url: string } | { ok: false; reason: string };

/**
 * The token arrives in the URL fragment (#token=…), which browsers never send
 * to the server or in Referer headers. Each click claims one download.
 */
export function DownloadClaim() {
  const token = useSyncExternalStore(subscribeHash, readToken, () => undefined);
  const [state, setState] = useState<{ s: "idle" | "busy" } | { s: "done"; claim: Claim }>({ s: "idle" });

  async function claim() {
    if (!token) return;
    setState({ s: "busy" });
    const r = await postJson<Claim>("/api/download", { token });
    const c = r.data ?? { ok: false, reason: "unavailable" };
    setState({ s: "done", claim: c });
    if (c.ok) window.location.assign(c.url);
  }

  const help = <><ButtonLink href="/order-recovery">Get a fresh link</ButtonLink><ButtonLink href="/support" variant="secondary">Contact support</ButtonLink></>;

  if (token === undefined) return <StatusPage icon={Lock} eyebrow="Secure download" title="Preparing your download…">One moment.</StatusPage>;
  if (!token) {
    return (
      <StatusPage icon={Lock} eyebrow="Secure download" title="Open the link from your email" actions={help}>
        Downloads need the private link from your order email. If you can&apos;t find it, request a fresh link with the email you bought with.
      </StatusPage>
    );
  }
  if (state.s === "done" && !state.claim.ok) {
    const reason = state.claim.reason;
    const map: Record<string, [typeof Lock, string, string]> = {
      expired: [TimerOff, "This link has expired", "For your security, download links expire. Request a fresh link with the email you bought with."],
      limit: [Ban, "Download limit reached", "This link has been used the maximum number of times. Contact support if you need another copy."],
      revoked: [CircleX, "This link is no longer active", "Access for this order has ended, for example after a refund. Contact support if you think this is a mistake."],
      not_found: [CircleX, "This link isn't valid", "The link may be incomplete, or a newer link has replaced it. Request a fresh link with the email you bought with."],
      rate_limited: [TimerOff, "Too many attempts", "Please wait a few minutes and try again."],
    };
    const [Icon, title, body] = map[reason] ?? [CircleX, "Download unavailable right now", "Please try again in a few minutes, or contact support."];
    return <StatusPage icon={Icon} tone="error" eyebrow="Secure download" title={title} actions={help}><span data-testid="download-reason" data-reason={reason}>{body}</span></StatusPage>;
  }
  return (
    <StatusPage icon={Download} tone="success" eyebrow="Secure download" title="Your files are ready" actions={
      <Button size="lg" onClick={claim} disabled={state.s === "busy"}>
        {state.s === "busy" ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Download aria-hidden className="size-4" />} Download the ZIP
      </Button>
    }>
      One ZIP file with the eBook and all resources. Each click counts as one download. Please don&apos;t share this link.
    </StatusPage>
  );
}
