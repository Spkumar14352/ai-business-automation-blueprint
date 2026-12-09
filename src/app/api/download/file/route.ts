import { createReadStream, statSync } from "node:fs";
import { Readable } from "node:stream";
import type { NextRequest } from "next/server";
import { downloadFileName, verifyLocalSignedUrl } from "@/lib/storage";

/**
 * Streams the private ZIP for the LOCAL storage driver only (tests and local
 * development). Requires a valid, unexpired HMAC signature issued after a
 * successful claim. With Supabase storage this route always returns 404.
 */
export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const path = verifyLocalSignedUrl(q.get("e"), q.get("s"));
  if (!path) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const size = statSync(path).size;
  return new Response(Readable.toWeb(createReadStream(path)) as ReadableStream, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Length": String(size),
      "Content-Disposition": `attachment; filename="${downloadFileName().replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
