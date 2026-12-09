import { product } from "@/config/product";
import { brand, support } from "@/config/site";

/**
 * Branded transactional templates. Each returns subject, plain text and HTML.
 * The HTML is deliberately simple (table-free, inline styles) for broad client support.
 */

function escape(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function layout(title: string, paragraphs: string[], cta?: { label: string; href: string }): string {
  const body = paragraphs.map((p) => `<p style="margin:0 0 16px;line-height:1.6">${escape(p)}</p>`).join("");
  const button = cta
    ? `<p style="margin:24px 0"><a href="${escape(cta.href)}" style="background:#ff800e;color:#151412;padding:12px 20px;text-decoration:none;font-weight:600;display:inline-block">${escape(cta.label)}</a></p>`
    : "";
  const help = support.email ? `<p style="color:#6b7065;font-size:13px">Questions? Reply to this email or write to ${escape(support.email)}.</p>` : "";
  return `<!doctype html><html><body style="margin:0;background:#f5f5f4;font-family:Arial,sans-serif;color:#151412"><div style="max-width:560px;margin:0 auto;padding:32px 24px"><p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#6b7065">${escape(brand.publisher)}</p><h1 style="font-family:Georgia,serif;font-weight:400;font-size:26px;margin:8px 0 24px">${escape(title)}</h1>${body}${button}${help}</div></body></html>`;
}

function text(title: string, paragraphs: string[], cta?: { label: string; href: string }): string {
  return [title, "", ...paragraphs, ...(cta ? ["", `${cta.label}: ${cta.href}`] : [])].join("\n");
}

function make(subject: string, title: string, paragraphs: string[], cta?: { label: string; href: string }) {
  return { subject, text: text(title, paragraphs, cta), html: layout(title, paragraphs, cta) };
}

export const interestConfirmationEmail = () =>
  make(`You're on the list: ${product.name}`, "Thanks for registering your interest", [
    `We'll email you when ${product.name} is available to buy.`,
    "This is a one-time confirmation. You will only receive product updates if you opted in to them.",
  ]);

const testTag = (test: boolean) => (test ? "[TEST ORDER] " : "");
const testLine = (test: boolean) => (test ? ["This is a Razorpay TEST MODE order. No real money was charged."] : []);

export const purchaseConfirmationEmail = (o: { orderRef: string; amount: string; paymentId: string; test: boolean }) =>
  make(`${testTag(o.test)}Order confirmed: ${product.name}`, "Your order is confirmed", [
    ...testLine(o.test),
    `Thank you for buying ${product.name} (${product.edition}).`,
    `Order reference: ${o.orderRef}`,
    `Amount paid: ${o.amount}`,
    `Payment ID: ${o.paymentId}`,
    "Your private download link follows in a separate email.",
  ]);

export const paymentFailedEmail = (retryUrl: string) =>
  make(`Payment not completed: ${product.name}`, "Your payment didn't go through", [
    "No money was taken for this attempt, or any amount held will be returned by your bank according to its usual timelines.",
    "You can try again whenever you're ready.",
  ], { label: "Try again", href: retryUrl });

export const downloadInstructionsEmail = (o: { link: string; expires: Date; limit: number; test?: boolean }) =>
  make(`${testTag(Boolean(o.test))}Your download: ${product.name}`, "Your files are ready", [
    ...testLine(Boolean(o.test)),
    `Your download is one ZIP file with the eBook and all resources. The private link works ${o.limit} times and expires on ${o.expires.toUTCString()}.`,
    "Please don't share this link. If it expires, use order recovery on our website with the email you bought with.",
  ], { label: "Download your files", href: o.link });

export const orderRecoveryEmail = (o: { link: string; expires: Date; remaining: number }) =>
  make(`Your download link: ${product.name}`, "Here's a fresh download link", [
    "You asked us to resend your download link. Any earlier link for this order no longer works.",
    `This link expires on ${o.expires.toUTCString()} and has ${o.remaining} download${o.remaining === 1 ? "" : "s"} left.`,
    "If you didn't request this, you can ignore this email.",
  ], { label: "Download your files", href: o.link });

export const refundProcessedEmail = (o: { orderRef: string; amount: string; full: boolean }) =>
  make(`Refund processed: ${product.name}`, "Your refund has been processed", [
    `Order reference: ${o.orderRef}`,
    `Refunded amount: ${o.amount}`,
    o.full ? "Because the order was fully refunded, the download link for this order no longer works." : "Your download access for this order is unchanged.",
    "Refunds usually reach the original payment method within the time your bank or payment provider takes.",
  ]);

export const supportAcknowledgementEmail = (ref: string) =>
  make(`We received your message (${ref})`, "We've received your message", [
    `Reference: ${ref}`,
    "We'll reply to this email address.",
  ]);
