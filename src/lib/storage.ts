import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { existsSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
import { supabaseAdmin, PRODUCT_BUCKET } from "@/lib/supabase/server";
import { onVercel } from "@/lib/store";
import { siteUrl } from "@/lib/launch";

/**
 * Private storage for the paid customer ZIP.
 *
 * The ZIP is NEVER in /public or in git. Two drivers:
 *  - supabase (default): a private bucket (no public policies). Downloads use a
 *    60-second signed URL created with the service role.
 *  - local: PRIVATE_FILES_DIR on the server's disk, for tests and local
 *    development only (refused on Vercel). Downloads use a 60-second HMAC-signed
 *    URL to /api/download/file, which streams the file.
 *
 * PRODUCT_ZIP_PATH is the object path inside the bucket (or the directory),
 * e.g. "ai-business-automation-blueprint/v1.0/AI-Business-Automation-Blueprint-v1.0.zip".
 */

const SIGNED_URL_SECONDS = 60;

export function productZipPath(): string | null {
  const p = process.env.PRODUCT_ZIP_PATH?.trim();
  if (!p || p.includes("..") || p.startsWith("/")) return null;
  return p;
}

export function downloadFileName(): string {
  const p = productZipPath();
  return p ? p.split("/").pop()! : "download.zip";
}

type Driver = "supabase" | "local";
function driver(): Driver | null {
  if (process.env.STORAGE_DRIVER === "local") return !onVercel() && process.env.PRIVATE_FILES_DIR ? "local" : null;
  return supabaseAdmin() ? "supabase" : null;
}

export function storageConfigured(): boolean {
  return driver() !== null && productZipPath() !== null;
}

/** Checks the ZIP actually exists in private storage (used by readiness checks). */
export async function productFileExists(): Promise<boolean> {
  const path = productZipPath();
  const d = driver();
  if (!path || !d) return false;
  if (d === "local") {
    const full = localPath(path);
    return Boolean(full && existsSync(full) && statSync(full).isFile());
  }
  const db = supabaseAdmin()!;
  const dir = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
  const { data } = await db.storage.from(PRODUCT_BUCKET).list(dir, { search: path.split("/").pop() });
  return Boolean(data?.some((o) => `${dir ? dir + "/" : ""}${o.name}` === path));
}

/** A short-lived URL to the private ZIP. Call only after a successful claim. */
export async function signedDownloadUrl(): Promise<string | null> {
  const path = productZipPath();
  const d = driver();
  if (!path || !d) return null;
  if (d === "supabase") {
    const { data, error } = await supabaseAdmin()!
      .storage.from(PRODUCT_BUCKET)
      .createSignedUrl(path, SIGNED_URL_SECONDS, { download: downloadFileName() });
    return error || !data ? null : data.signedUrl;
  }
  const exp = Math.floor(Date.now() / 1000) + SIGNED_URL_SECONDS;
  return `${siteUrl()}/api/download/file?e=${exp}&s=${localSignature(path, exp)}`;
}

function secret(): string {
  return process.env.DOWNLOAD_TOKEN_SECRET ?? "";
}

function localSignature(path: string, exp: number): string {
  return createHmac("sha256", secret()).update(`file:${path}:${exp}`).digest("base64url");
}

function localPath(path: string): string | null {
  // turbopackIgnore: the private directory must never be traced into a deployment bundle.
  const root = resolve(/*turbopackIgnore: true*/ process.env.PRIVATE_FILES_DIR ?? "");
  const full = resolve(/*turbopackIgnore: true*/ root, path);
  return full.startsWith(root + sep) ? full : null;
}

/** Validates a local signed URL and returns the file path to stream, or null. */
export function verifyLocalSignedUrl(exp: string | null, sig: string | null): string | null {
  if (driver() !== "local" || !exp || !sig || secret().length < 32) return null;
  const e = Number(exp);
  if (!Number.isInteger(e) || e < Date.now() / 1000) return null;
  const path = productZipPath();
  if (!path) return null;
  const want = Buffer.from(localSignature(path, e));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  return localPath(path);
}
