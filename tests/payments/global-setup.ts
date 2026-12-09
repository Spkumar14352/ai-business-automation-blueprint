import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { randomBytes } from "node:crypto";
import { testEnv } from "../../playwright.payments.config";

/** Fresh store, outbox and a fixture ZIP in PRIVATE storage (outside /public and git). */
export default function globalSetup() {
  for (const f of [testEnv.STORE_FILE, testEnv.EMAIL_OUTBOX_FILE]) rmSync(f, { force: true });
  const zip = join(testEnv.PRIVATE_FILES_DIR, testEnv.PRODUCT_ZIP_PATH);
  mkdirSync(dirname(zip), { recursive: true });
  // Not the real product: a deterministic fixture standing in for the customer ZIP.
  const header = Buffer.from("PK\u0005\u0006", "binary");
  writeFileSync(zip, Buffer.concat([header, Buffer.alloc(18), randomBytes(4096)]));
}
