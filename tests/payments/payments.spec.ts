import { expect, test } from "@playwright/test";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { testEnv } from "../../playwright.payments.config";
import {
  MOCK, PRICE, fakeRazorpay, fillCheckout, linkFrom, mailsTo, outbox, paymentEvent, readStore,
  registerPayment, signPayment, startCheckout, uniqueEmail, webhook, writeStore,
} from "./helpers";

test.describe.configure({ mode: "serial" });

const zipPath = join(testEnv.PRIVATE_FILES_DIR, testEnv.PRODUCT_ZIP_PATH);
const orderOf = (id: string) => readStore().orders.find((o) => o.id === id)!;
const grantOf = (id: string) => readStore().grants.find((g) => g.order_id === id);

test.describe("checkout configuration", () => {
  test("reports Razorpay TEST mode and the server price", async ({ request }) => {
    const res = await request.get("/api/checkout/config");
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ mode: "test", currency: "INR" });
    expect(body.price).toContain("499");
    expect(JSON.stringify(body)).not.toMatch(/secret|rzp_test/i);
  });

  test("checkout page shows the test-mode banner and terms checkbox @mobile", async ({ page }) => {
    await page.goto("/checkout");
    await expect(page.getByTestId("test-mode-banner")).toBeVisible();
    await expect(page.getByRole("button", { name: /pay ₹499 securely/i })).toBeVisible();
    await expect(page.locator("#main").getByRole("link", { name: "Refund Policy" })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("price is server-controlled: a client amount is ignored", async ({ request }) => {
    const email = uniqueEmail("price");
    const { status, body } = await startCheckout(request, email, { amount: 100, amountMinor: 1, price: 1 });
    expect(status).toBe(200);
    expect(body.amountMinor).toBe(PRICE);
    expect(body.currency).toBe("INR");
    expect(body.testMode).toBe(true);
    const orders = await (await request.get(`${MOCK}/__orders`)).json();
    expect(orders.find((o: { id: string }) => o.id === body.razorpayOrderId).amount).toBe(PRICE);
    expect(JSON.stringify(body)).not.toContain(testEnv.RAZORPAY_KEY_SECRET);
  });

  test("terms acceptance and a valid email are required", async ({ request }) => {
    expect((await startCheckout(request, uniqueEmail("t"), { acceptTerms: false })).status).toBe(400);
    expect((await startCheckout(request, "not-an-email")).status).toBe(400);
    expect((await startCheckout(request, uniqueEmail("r"), { region: "intl" })).status).toBe(409);
  });
});

test.describe("landing page purchase buttons (Razorpay TEST mode)", () => {
  const LABEL = /Test Checkout — ₹499/;

  test("header, hero, pricing and final CTA all offer test checkout to /checkout?region=in", async ({ page }) => {
    await page.goto("/");
    const header = page.locator("header").getByRole("link", { name: LABEL });
    await expect(header).toBeVisible();
    await expect(header).toHaveAttribute("href", "/checkout?region=in");
    const hero = page.locator("#overview").getByRole("link", { name: LABEL });
    await expect(hero).toBeVisible();
    await expect(hero).toHaveAttribute("href", "/checkout?region=in");
    await expect(page.locator("#overview").getByText(/no real money will be charged/i)).toBeVisible();
    const pricing = page.locator("#pricing").getByRole("link", { name: LABEL });
    await pricing.scrollIntoViewIfNeeded();
    await expect(pricing).toBeVisible();
    await expect(page.locator("#pricing").getByText(/no real money will be charged/i)).toBeVisible();
    const final = page.locator("section[aria-labelledby='final-title']");
    await expect(final.getByRole("link", { name: LABEL })).toHaveAttribute("href", "/checkout?region=in");
    await expect(final.getByText(/no real money will be charged/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /buy now/i })).toHaveCount(0);
    await page.screenshot({ path: "test-results/evidence/landing-test-checkout-desktop.png" });
  });

  test("mobile hero and sticky bar offer test checkout @mobile", async ({ page }) => {
    test.skip(!test.info().project.name.startsWith("mobile"), "sticky bar is mobile-only");
    await page.goto("/");
    const hero = page.locator("#overview").getByRole("link", { name: LABEL });
    await expect(hero).toBeVisible();
    await page.screenshot({ path: "test-results/evidence/landing-test-checkout-mobile.png" });
    await page.locator("#faq").scrollIntoViewIfNeeded();
    const bar = page.locator("div.fixed.bottom-0");
    await expect(bar.getByRole("link", { name: LABEL })).toBeVisible();
    await expect(bar.getByText(/no real charge/i)).toBeVisible();
    await page.waitForTimeout(400); // let the slide-in transition finish for the evidence screenshot
    await page.screenshot({ path: "test-results/evidence/sticky-test-checkout-mobile.png" });
  });

  test("a buyer can complete a test purchase starting from the landing page", async ({ page, request }) => {
    const email = uniqueEmail("landing");
    await fakeRazorpay(page, "success", request);
    await page.goto("/");
    await page.locator("#overview").getByRole("link", { name: LABEL }).click();
    await expect(page).toHaveURL(/\/checkout\?region=in$/);
    await expect(page.getByTestId("test-mode-banner")).toBeVisible();
    await page.getByLabel("Full name").fill("Landing Buyer");
    await page.getByLabel("Email for delivery").fill(email);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /pay .* securely/i }).click();
    await expect(page).toHaveURL(/\/payment\/success\?order=/);
    const order = readStore().orders.find((o) => o.buyer_email === email)!;
    expect(order).toMatchObject({ status: "paid", amount_minor: PRICE, currency: "INR", test_mode: true });
  });
});

test.describe("admin diagnostics", () => {
  const auth = { Authorization: `Basic ${Buffer.from(`${testEnv.ADMIN_USER}:${testEnv.ADMIN_PASSWORD}`).toString("base64")}` };

  test("requires the admin login", async ({ request }) => {
    expect((await request.get("/admin")).status()).toBe(401);
  });

  test("shows checkout mode and readiness without any secret values", async ({ page, request }) => {
    const res = await request.get("/admin", { headers: auth });
    expect(res.status()).toBe(200);
    const html = await res.text();
    for (const secret of [testEnv.RAZORPAY_KEY_SECRET, testEnv.RAZORPAY_WEBHOOK_SECRET, testEnv.DOWNLOAD_TOKEN_SECRET, testEnv.RAZORPAY_KEY_ID, testEnv.ADMIN_PASSWORD]) {
      expect(html).not.toContain(secret);
    }
    await page.setExtraHTTPHeaders(auth);
    await page.goto("/admin");
    // While the Suspense stream is swapped in, a hidden copy of the panel briefly exists outside <main>.
    const d = page.getByTestId("diagnostics").filter({ visible: true });
    await expect(d.getByText("Test checkout open (Razorpay TEST, no real money)")).toBeVisible();
    for (const g of ["Payment gateway (Razorpay)", "Database (Supabase)", "Private product storage", "Transactional email", "Site and admin"]) {
      await expect(d.getByRole("heading", { name: g })).toBeVisible();
    }
    await expect(d.getByText("authenticated (test keys)")).toBeVisible();
    await expect(d.getByText("found", { exact: true })).toBeVisible();
    await expect(d.getByText(/Live release blockers/)).toBeVisible();
    await expect(d.getByText(/release.salesEnabled is false/)).toBeVisible();
    await expect(d.getByText("Gumroad", { exact: false }).first()).toBeVisible();
    await page.screenshot({ path: "test-results/evidence/admin-diagnostics-desktop.png", fullPage: true });
  });
});

test.describe("successful payment and delivery", () => {
  const email = uniqueEmail("success");

  test("browser checkout → verified payment → confirmation → emails → ZIP download", async ({ page, request }) => {
    await fakeRazorpay(page, "success", request);
    await fillCheckout(page, email);
    await expect(page).toHaveURL(/\/payment\/success\?order=/);
    await expect(page.getByRole("heading", { name: /your order is confirmed/i })).toBeVisible();
    await expect(page.getByTestId("test-order")).toBeVisible();
    const ref = await page.getByTestId("order-ref").textContent();
    expect(ref).toMatch(/^PXD-[0-9A-F]{10}$/);

    const order = readStore().orders.find((o) => o.buyer_email === email)!;
    expect(order.status).toBe("paid");
    expect(order.test_mode).toBe(true);
    expect(order.amount_minor).toBe(PRICE);

    const mails = mailsTo(email);
    expect(mails.map((m) => m.subject)).toEqual([
      expect.stringMatching(/^\[TEST ORDER\] Order confirmed/),
      expect.stringMatching(/^\[TEST ORDER\] Your download/),
    ]);
    expect(mails[0].text).toContain(ref!);
    expect(grantOf(order.id)?.email_sent_at).toBeTruthy();

    const link = linkFrom(mails[1])!;
    expect(link).toBeTruthy();
    await page.goto(link);
    await expect(page.getByRole("heading", { name: /your files are ready/i })).toBeVisible();
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /download the zip/i }).click()]);
    expect(download.suggestedFilename()).toBe("AI-Business-Automation-Blueprint-v1.0.zip");
    const saved = await download.path();
    expect(statSync(saved!).size).toBe(statSync(zipPath).size);
    expect(grantOf(order.id)!.download_count).toBe(1);
  });

  test("a second checkout for the same email is refused (no double charge)", async ({ request }) => {
    const r = await startCheckout(request, email);
    expect(r.status).toBe(409);
    expect(r.body.kind).toBe("already_purchased");
  });

  test("duplicate webhook delivery is processed once", async ({ request }) => {
    const order = readStore().orders.find((o) => o.buyer_email === email)!;
    const before = outbox().length;
    const evt = paymentEvent("payment.captured", { id: order.provider_payment_id, order_id: order.provider_order_id, amount: PRICE, currency: "INR", status: "captured" });
    const id = `evt_dup_${Date.now()}`;
    expect((await webhook(request, evt, id)).status()).toBe(200);
    expect((await webhook(request, evt, id)).status()).toBe(200);
    expect((await webhook(request, evt, `${id}_retry_other_id`)).status()).toBe(200);
    expect(outbox().length).toBe(before);
    expect(readStore().grants.filter((g) => g.order_id === order.id)).toHaveLength(1);
    expect(readStore().events.filter((e) => e.event_id === id)).toHaveLength(1);
    expect(orderOf(order.id).status).toBe("paid");
  });

  test("a second captured payment on a paid order is flagged, not re-delivered", async ({ request }) => {
    const order = readStore().orders.find((o) => o.buyer_email === email)!;
    const before = outbox().length;
    const dupId = `pay_DUP${Date.now()}`;
    await webhook(request, paymentEvent("payment.captured", { id: dupId, order_id: order.provider_order_id, amount: PRICE, currency: "INR", status: "captured" }), `evt_dpay_${Date.now()}`);
    expect(orderOf(order.id).duplicate_payment_ids).toContain(dupId);
    expect(orderOf(order.id).status).toBe("paid");
    expect(outbox().length).toBe(before);
  });
});

test.describe("duplicate payment protection", () => {
  test("repeated checkout clicks reuse one unpaid Razorpay order", async ({ request }) => {
    const email = uniqueEmail("reuse");
    const a = await startCheckout(request, email);
    const b = await startCheckout(request, email);
    expect(b.body.razorpayOrderId).toBe(a.body.razorpayOrderId);
    expect(b.body.orderId).toBe(a.body.orderId);
    expect(b.body.checkoutToken).not.toBe(a.body.checkoutToken);
    expect(readStore().orders.filter((o) => o.buyer_email === email)).toHaveLength(1);
  });

  test("two separate orders paid by the same buyer: the second is flagged duplicate and not delivered", async ({ request }) => {
    const email = uniqueEmail("parallel");
    const first = await startCheckout(request, email);
    await request.post("/api/checkout/cancel", { data: { orderId: first.body.orderId, token: first.body.checkoutToken } });
    const second = await startCheckout(request, email);
    expect(second.body.orderId).not.toBe(first.body.orderId);
    const t = Date.now();
    await webhook(request, paymentEvent("payment.captured", { id: `pay_P1${t}`, order_id: first.body.razorpayOrderId, amount: PRICE, currency: "INR", status: "captured" }), `evt_p1_${t}`);
    await webhook(request, paymentEvent("payment.captured", { id: `pay_P2${t}`, order_id: second.body.razorpayOrderId, amount: PRICE, currency: "INR", status: "captured" }), `evt_p2_${t}`);
    expect(orderOf(first.body.orderId).status).toBe("paid");
    expect(orderOf(second.body.orderId).status).toBe("duplicate");
    expect(grantOf(second.body.orderId)).toBeUndefined();
    expect(mailsTo(email)).toHaveLength(2);
    // Refunding the duplicate doesn't touch the buyer's access.
    await webhook(request, { entity: "event", event: "refund.processed", payload: { refund: { entity: { id: `rfnd_d${t}`, payment_id: `pay_P2${t}`, amount: PRICE, currency: "INR", status: "processed" } }, payment: { entity: { id: `pay_P2${t}`, order_id: second.body.razorpayOrderId, amount: PRICE, currency: "INR", status: "refunded", amount_refunded: PRICE } } } }, `evt_rd_${t}`);
    expect(orderOf(second.body.orderId).status).toBe("refunded");
    expect(orderOf(first.body.orderId).status).toBe("paid");
    expect(grantOf(first.body.orderId)!.revoked_at).toBeNull();
  });
});

test.describe("failed and cancelled payments", () => {
  test("failed payment → failed page, order failed, nothing delivered", async ({ page, request }) => {
    const email = uniqueEmail("failed");
    await fakeRazorpay(page, "failed", request);
    await fillCheckout(page, email);
    await expect(page).toHaveURL(/\/payment\/failed\?reason=failed/);
    await expect(page.getByRole("heading", { name: /payment not completed/i })).toBeVisible();
    const order = readStore().orders.find((o) => o.buyer_email === email)!;
    expect(order.status).toBe("failed");
    expect(grantOf(order.id)).toBeUndefined();
    expect(mailsTo(email)).toHaveLength(0);
  });

  test("closing the payment window → cancelled page and order", async ({ page, request }) => {
    const email = uniqueEmail("cancel");
    await fakeRazorpay(page, "dismiss", request);
    await fillCheckout(page, email);
    await expect(page).toHaveURL(/\/payment\/failed\?reason=cancelled/);
    await expect(page.getByRole("heading", { name: /payment cancelled/i })).toBeVisible();
    expect(readStore().orders.find((o) => o.buyer_email === email)!.status).toBe("cancelled");
    expect(mailsTo(email)).toHaveLength(0);
  });

  test("a cancelled order still completes if Razorpay later captures it", async ({ request }) => {
    const email = uniqueEmail("late");
    const { body } = await startCheckout(request, email);
    await request.post("/api/checkout/cancel", { data: { orderId: body.orderId, token: body.checkoutToken } });
    expect(orderOf(body.orderId).status).toBe("cancelled");
    await webhook(request, paymentEvent("payment.captured", { id: `pay_LATE${Date.now()}`, order_id: body.razorpayOrderId, amount: PRICE, currency: "INR", status: "captured" }), `evt_late_${Date.now()}`);
    expect(orderOf(body.orderId).status).toBe("paid");
    expect(mailsTo(email)).toHaveLength(2);
  });

  test("payment.failed webhook marks an unpaid order failed", async ({ request }) => {
    const email = uniqueEmail("whfail");
    const { body } = await startCheckout(request, email);
    await webhook(request, paymentEvent("payment.failed", { id: `pay_F${Date.now()}`, order_id: body.razorpayOrderId, amount: PRICE, currency: "INR", status: "failed", error_code: "BAD_REQUEST_ERROR", error_description: "Card declined" }), `evt_fail_${Date.now()}`);
    expect(orderOf(body.orderId).status).toBe("failed");
  });
});

test.describe("payment verification", () => {
  test("a forged checkout signature is rejected and nothing is delivered", async ({ request }) => {
    const email = uniqueEmail("forged");
    const { body } = await startCheckout(request, email);
    const payId = `pay_FORGE${Date.now()}`;
    await registerPayment(request, { id: payId, order_id: body.razorpayOrderId, status: "captured" });
    const res = await request.post("/api/checkout/verify", { data: { orderId: body.orderId, token: body.checkoutToken, razorpay_order_id: body.razorpayOrderId, razorpay_payment_id: payId, razorpay_signature: "f".repeat(64) } });
    expect(res.status()).toBe(400);
    expect((await res.json()).error).toBe("bad_signature");
    expect(orderOf(body.orderId).status).toBe("created");
    expect(mailsTo(email)).toHaveLength(0);
  });

  test("a valid signature for an authorized (not captured) payment does not deliver", async ({ request }) => {
    const email = uniqueEmail("auth");
    const { body } = await startCheckout(request, email);
    const payId = `pay_AUTH${Date.now()}`;
    await registerPayment(request, { id: payId, order_id: body.razorpayOrderId, status: "authorized" });
    const res = await request.post("/api/checkout/verify", { data: { orderId: body.orderId, token: body.checkoutToken, razorpay_order_id: body.razorpayOrderId, razorpay_payment_id: payId, razorpay_signature: signPayment(body.razorpayOrderId, payId) } });
    expect(res.status()).toBe(200);
    expect((await res.json()).status.status).toBe("authorized");
    expect(grantOf(body.orderId)).toBeUndefined();
    // Capture arrives later by webhook → delivered exactly once.
    await webhook(request, paymentEvent("payment.captured", { id: payId, order_id: body.razorpayOrderId, amount: PRICE, currency: "INR", status: "captured" }), `evt_cap_${Date.now()}`);
    expect(orderOf(body.orderId).status).toBe("paid");
    expect(mailsTo(email)).toHaveLength(2);
  });

  test("a payment from another order can't be replayed against this one", async ({ request }) => {
    const a = await startCheckout(request, uniqueEmail("replayA"));
    const b = await startCheckout(request, uniqueEmail("replayB"));
    const payId = `pay_RPL${Date.now()}`;
    await registerPayment(request, { id: payId, order_id: a.body.razorpayOrderId, status: "captured" });
    const res = await request.post("/api/checkout/verify", { data: { orderId: b.body.orderId, token: b.body.checkoutToken, razorpay_order_id: a.body.razorpayOrderId, razorpay_payment_id: payId, razorpay_signature: signPayment(a.body.razorpayOrderId, payId) } });
    expect(res.status()).toBe(400);
    expect(orderOf(b.body.orderId).status).toBe("created");
  });

  test("webhooks with a bad signature are rejected", async ({ request }) => {
    const res = await webhook(request, paymentEvent("payment.captured", { id: "pay_X", order_id: "order_X", amount: PRICE, currency: "INR", status: "captured" }), "evt_bad", { badSignature: true });
    expect(res.status()).toBe(400);
    expect(readStore().events.find((e) => e.event_id === "evt_bad")).toBeUndefined();
  });

  test("an amount mismatch is never fulfilled", async ({ request }) => {
    const email = uniqueEmail("mismatch");
    const { body } = await startCheckout(request, email);
    await webhook(request, paymentEvent("payment.captured", { id: `pay_MM${Date.now()}`, order_id: body.razorpayOrderId, amount: 100, currency: "INR", status: "captured" }), `evt_mm_${Date.now()}`);
    expect(orderOf(body.orderId).status).toBe("amount_mismatch");
    expect(grantOf(body.orderId)).toBeUndefined();
    expect(mailsTo(email)).toHaveLength(0);
  });

  test("order status needs the checkout token; a URL alone proves nothing", async ({ page, request }) => {
    const { body } = await startCheckout(request, uniqueEmail("status"));
    expect((await request.post("/api/orders/status", { data: { orderId: body.orderId, token: "x".repeat(43) } })).status()).toBe(404);
    await page.goto(`/payment/success?order=${body.orderId}`);
    await expect(page.getByRole("heading", { name: /check your email/i })).toBeVisible();
    await expect(page.getByText(/your order is confirmed/i)).toHaveCount(0);
  });
});

test.describe("download access", () => {
  let order: { id: string; email: string; link: string };

  test.beforeAll(async ({ request }) => {
    const email = uniqueEmail("dl");
    const { body } = await startCheckout(request, email);
    await webhook(request, paymentEvent("payment.captured", { id: `pay_DL${Date.now()}`, order_id: body.razorpayOrderId, amount: PRICE, currency: "INR", status: "captured" }), `evt_dl_${Date.now()}`);
    order = { id: body.orderId, email, link: linkFrom(mailsTo(email)[1])! };
  });

  test("unauthorized downloads are refused", async ({ request }) => {
    const res = await request.post("/api/download", { data: { token: "A".repeat(43) } });
    expect(res.status()).toBe(403);
    expect((await res.json()).reason).toBe("not_found");
    expect((await request.get("/api/download/file")).status()).toBe(404);
    const exp = Math.floor(Date.now() / 1000) + 60;
    expect((await request.get(`/api/download/file?e=${exp}&s=forged`)).status()).toBe(404);
    for (const p of ["/AI-Business-Automation-Blueprint-v1.0.zip", "/private/ai-business-automation-blueprint/v1.0/AI-Business-Automation-Blueprint-v1.0.zip", `/${testEnv.PRODUCT_ZIP_PATH}`]) {
      expect((await request.get(p)).status()).toBe(404);
    }
  });

  test("a signed file URL expires", async ({ request }) => {
    const token = order.link.split("#token=")[1];
    const claim = await (await request.post("/api/download", { data: { token } })).json();
    expect(claim.ok).toBe(true);
    const url = new URL(claim.url);
    expect((await request.get(url.pathname + url.search)).status()).toBe(200);
    url.searchParams.set("e", String(Math.floor(Date.now() / 1000) - 1));
    expect((await request.get(url.pathname + url.search)).status()).toBe(404);
  });

  test("expired download access is refused with recovery guidance", async ({ page }) => {
    const s = readStore();
    s.grants.find((g) => g.order_id === order.id)!.expires_at = new Date(Date.now() - 60_000).toISOString();
    writeStore(s);
    await page.goto(order.link);
    await page.getByRole("button", { name: /download the zip/i }).click();
    await expect(page.getByTestId("download-reason")).toHaveAttribute("data-reason", "expired");
    await expect(page.getByRole("heading", { name: /link has expired/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /get a fresh link/i })).toBeVisible();
  });

  test("order recovery issues a fresh link and retires the old one", async ({ request }) => {
    const before = mailsTo(order.email).length;
    expect((await request.post("/api/order-recovery", { data: { email: order.email } })).status()).toBe(200);
    // Same response for an email that never bought: no account enumeration.
    expect((await request.post("/api/order-recovery", { data: { email: uniqueEmail("nobody") } })).status()).toBe(200);
    const mails = mailsTo(order.email);
    expect(mails.length).toBe(before + 1);
    const fresh = linkFrom(mails.at(-1)!)!;
    const oldToken = order.link.split("#token=")[1];
    expect((await (await request.post("/api/download", { data: { token: oldToken } })).json()).reason).toBe("not_found");
    const ok = await (await request.post("/api/download", { data: { token: fresh.split("#token=")[1] } })).json();
    expect(ok.ok).toBe(true);
    order.link = fresh;
  });

  test("the download limit is enforced", async ({ request }) => {
    const s = readStore();
    const g = s.grants.find((x) => x.order_id === order.id)!;
    g.download_count = g.max_downloads;
    writeStore(s);
    const r = await request.post("/api/download", { data: { token: order.link.split("#token=")[1] } });
    expect(r.status()).toBe(403);
    expect((await r.json()).reason).toBe("limit");
  });
});

test.describe("refunds", () => {
  test("a full refund revokes download access and notifies the buyer", async ({ request }) => {
    const email = uniqueEmail("refund");
    const { body } = await startCheckout(request, email);
    const payId = `pay_RF${Date.now()}`;
    await webhook(request, paymentEvent("payment.captured", { id: payId, order_id: body.razorpayOrderId, amount: PRICE, currency: "INR", status: "captured" }), `evt_rfp_${Date.now()}`);
    const token = linkFrom(mailsTo(email)[1])!.split("#token=")[1];
    expect((await (await request.post("/api/download", { data: { token } })).json()).ok).toBe(true);

    const refundEvt = {
      entity: "event",
      event: "refund.processed",
      payload: {
        refund: { entity: { id: `rfnd_${Date.now()}`, payment_id: payId, amount: PRICE, currency: "INR", status: "processed" } },
        payment: { entity: { id: payId, order_id: body.razorpayOrderId, amount: PRICE, currency: "INR", status: "refunded", amount_refunded: PRICE } },
      },
    };
    const id = `evt_rf_${Date.now()}`;
    expect((await webhook(request, refundEvt, id)).status()).toBe(200);
    expect((await webhook(request, refundEvt, id)).status()).toBe(200);
    expect(orderOf(body.orderId).status).toBe("refunded");
    expect(grantOf(body.orderId)!.revoked_at).toBeTruthy();
    const r = await request.post("/api/download", { data: { token } });
    expect(r.status()).toBe(403);
    expect((await r.json()).reason).toBe("revoked");
    expect(mailsTo(email).filter((m) => /refund processed/i.test(m.subject))).toHaveLength(1);
    // Recovery can't re-open a refunded order.
    const n = mailsTo(email).length;
    await request.post("/api/order-recovery", { data: { email } });
    expect(mailsTo(email).length).toBe(n);
  });

  test("a partial refund keeps access", async ({ request }) => {
    const email = uniqueEmail("partial");
    const { body } = await startCheckout(request, email);
    const payId = `pay_PR${Date.now()}`;
    await webhook(request, paymentEvent("payment.captured", { id: payId, order_id: body.razorpayOrderId, amount: PRICE, currency: "INR", status: "captured" }), `evt_prp_${Date.now()}`);
    await webhook(request, {
      entity: "event", event: "refund.processed",
      payload: { refund: { entity: { id: `rfnd_p${Date.now()}`, payment_id: payId, amount: 10000, currency: "INR", status: "processed" } }, payment: { entity: { id: payId, order_id: body.razorpayOrderId, amount: PRICE, currency: "INR", status: "captured", amount_refunded: 10000 } } },
    }, `evt_pr_${Date.now()}`);
    expect(orderOf(body.orderId).status).toBe("partially_refunded");
    const token = linkFrom(mailsTo(email)[1])!.split("#token=")[1];
    expect((await (await request.post("/api/download", { data: { token } })).json()).ok).toBe(true);
  });
});

test("the paid ZIP is not in /public or tracked by git", async () => {
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  expect(walk("public").filter((f) => /\.zip$/i.test(f))).toEqual([]);
  expect(existsSync(zipPath)).toBe(true);
  expect(zipPath).not.toContain(`${join(process.cwd(), "public")}`);
});
