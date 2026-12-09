// Fails if a paid product archive or customer file could be published:
// any .zip under public/, or any tracked .zip / private/ file in git.
import { execSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const publicZips = walk("public").filter((f) => /\.(zip|xlsx)$/i.test(f));
const tracked = execSync("git ls-files", { encoding: "utf8" }).split("\n").filter((f) => /\.zip$/i.test(f) || f.startsWith("private/") || f.startsWith(".test-data/"));
const problems = [...publicZips.map((f) => `public file: ${f}`), ...tracked.map((f) => `tracked in git: ${f}`)];
if (problems.length) {
  console.error("Paid product files must stay in private storage:\n" + problems.join("\n"));
  process.exit(1);
}
console.log("OK: no paid archives in public/ or git.");
