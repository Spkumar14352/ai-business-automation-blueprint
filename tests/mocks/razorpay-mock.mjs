// Local stand-in for the Razorpay REST API used by payment tests.
// Implements only POST /v1/orders, GET /v1/orders (key check) and GET /v1/payments/:id, with Basic auth
// checked against the test key. Tests register payments via POST /__payments.
import { createServer } from "node:http";

const port = Number(process.env.MOCK_PORT || 3299);
const auth = "Basic " + Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
const orders = new Map();
const payments = new Map();
let seq = 0;

const read = (req) => new Promise((r) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => r(b ? JSON.parse(b) : {})); });
const send = (res, code, body) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(body)); };

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (url.pathname === "/health") return send(res, 200, { ok: true });
  if (url.pathname === "/__payments" && req.method === "POST") {
    const p = await read(req);
    payments.set(p.id, p);
    return send(res, 200, p);
  }
  if (url.pathname === "/__orders" && req.method === "GET") return send(res, 200, [...orders.values()]);
  if (req.headers.authorization !== auth) return send(res, 401, { error: { code: "BAD_REQUEST_ERROR", description: "Authentication failed" } });
  if (url.pathname === "/v1/orders" && req.method === "POST") {
    const b = await read(req);
    const order = { id: `order_TEST${Date.now()}${++seq}`, entity: "order", amount: b.amount, currency: b.currency, receipt: b.receipt, notes: b.notes, status: "created" };
    orders.set(order.id, order);
    return send(res, 200, order);
  }
  if (url.pathname === "/v1/orders" && req.method === "GET") return send(res, 200, { entity: "collection", count: Math.min(orders.size, 1), items: [...orders.values()].slice(-1) });
  const m = url.pathname.match(/^\/v1\/payments\/(pay_[A-Za-z0-9]+)$/);
  if (m && req.method === "GET") {
    const p = payments.get(m[1]);
    return p ? send(res, 200, { entity: "payment", ...p }) : send(res, 400, { error: { code: "BAD_REQUEST_ERROR", description: "The id provided does not exist" } });
  }
  send(res, 404, { error: "not_found" });
}).listen(port, () => console.log(`razorpay mock on ${port}`));
