// Fails if a paid product file or credential could be published.
//  - public/: no archives, spreadsheets, documents, JSON (e.g. paid n8n workflows),
//    Markdown/TXT or key files. The only PDF allowed is the approved free sample.
//  - public/product and public/samples: only images and the free sample.
//  - git: no tracked .zip, private/ or .test-data/ files.
import { execSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const walk = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)])) : []);
const norm = (f) => f.split("\\").join("/");
const SAMPLE_PDFS = new Set(["public/samples/Free_Sample.pdf", "public/samples/ai-business-automation-blueprint-sample.pdf"]);
const FORBIDDEN = /\.(zip|7z|rar|tar|gz|xlsx|xlsm|xls|csv|docx|doc|pptx|json|md|txt|env|pem|key|p12)$/i;
const IMAGE = /\.(webp|png|jpe?g)$/i;

const problems = [];
for (const f of walk("public").map(norm)) {
  const name = f.split("/").pop();
  if (name === ".gitkeep") continue;
  if (FORBIDDEN.test(f)) problems.push(`public file not allowed: ${f}`);
  else if (/\.pdf$/i.test(f) && !SAMPLE_PDFS.has(f)) problems.push(`public PDF not allowed (only samples/Free_Sample.pdf): ${f}`);
  else if (/^public\/(product|samples)\//.test(f) && !IMAGE.test(f) && !SAMPLE_PDFS.has(f)) problems.push(`only images and the free sample belong in ${f.split("/").slice(0, 2).join("/")}/: ${f}`);
}
let files = [];
try { files = execSync("git ls-files", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n"); } catch { /* no git metadata (e.g. Vercel build): public/ checks still run */ }
const tracked = files.filter((f) => /\.zip$/i.test(f) || f.startsWith("private/") || f.startsWith(".test-data/"));
problems.push(...tracked.map((f) => `tracked in git: ${f}`));
if (problems.length) {
  console.error("Paid product files and credentials must stay in private storage:\n" + problems.join("\n"));
  process.exit(1);
}
console.log("OK: public/ holds only approved images and the free sample; no paid archives in git.");
