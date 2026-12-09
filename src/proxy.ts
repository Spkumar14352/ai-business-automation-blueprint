import { NextResponse, type NextRequest } from "next/server";

/**
 * 1. Every non-production response gets X-Robots-Tag: noindex, so preview and
 *    development deployments never appear in search engines.
 * 0. /checkout redirects to the central ProdXStore checkout (pay.prodxstore.com).
 * 2. /admin is protected with HTTP Basic auth from ADMIN_USER / ADMIN_PASSWORD.
 *    If those are not set, /admin is closed entirely. (Phase 5 replaces this
 *    with Supabase Auth and server-side role checks.)
 */
const CENTRAL_CHECKOUT = "https://pay.prodxstore.com/checkout/ai-business-automation-blueprint";

export function proxy(req: NextRequest) {
  // Payments live on the central ProdXStore checkout. The old local checkout page redirects there
  // (kept only for the local payment test suite: LOCAL_CHECKOUT=yes, never on Vercel).
  const localCheckout = process.env.LOCAL_CHECKOUT === "yes" && process.env.VERCEL_ENV === undefined;
  if (!localCheckout && req.nextUrl.pathname === "/checkout") return NextResponse.redirect(CENTRAL_CHECKOUT, 307);
  if (req.nextUrl.pathname.startsWith("/admin")) {
    const user = process.env.ADMIN_USER;
    const pass = process.env.ADMIN_PASSWORD;
    if (!user || !pass || pass.length < 12) return new NextResponse("Not found", { status: 404 });
    const header = req.headers.get("authorization") ?? "";
    const [scheme, encoded] = header.split(" ");
    const decoded = scheme === "Basic" && encoded ? atob(encoded) : "";
    const sep = decoded.indexOf(":");
    const u = sep >= 0 ? decoded.slice(0, sep) : "";
    const p = sep >= 0 ? decoded.slice(sep + 1) : "";
    if (!timingSafeEqual(u, user) || !timingSafeEqual(p, pass)) {
      return new NextResponse("Authentication required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Blueprint admin"' } });
    }
  }
  const res = NextResponse.next();
  const indexable = process.env.VERCEL_ENV === "production" && process.env.ALLOW_INDEXING === "yes";
  if (!indexable || req.nextUrl.pathname.startsWith("/admin")) res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

function timingSafeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
