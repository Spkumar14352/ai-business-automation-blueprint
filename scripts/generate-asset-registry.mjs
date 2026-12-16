#!/usr/bin/env node
// Builds the typed asset registry from the images the owner places in public/.
//
//   npm run assets            (also runs automatically before `dev` and `build`)
//   ASSET_STRICT=1 npm run assets   -> exit 1 if any file is invalid
//
// Reads (never modifies) the owner's files:
//   public/product/<slot>.{webp,png,jpg,jpeg}     fixed marketing image slots (see SLOTS)
//   public/product/previews/*.{webp,png,jpg,jpeg} actual interior page previews (any name)
//   public/samples/Free_Sample.pdf                 the approved free sample
//
// Writes:
//   src/config/asset-registry.json     read by src/config/asset-registry.ts and next.config.ts
//   .asset-report/asset-validation.md  available / missing / invalid report (also printed)
//
// Runs at build time only. Nothing scans the filesystem at runtime on Vercel.
// Each URL carries a short content hash (?v=...) so a replaced image with the same
// filename shows up after the next deployment instead of a cached old copy.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import sharp from "sharp";

const root = resolve(process.env.ASSET_ROOT ?? "."); // ASSET_ROOT lets tests point at a fixture copy
const pub = join(root, "public");
const productDir = join(pub, "product");
const previewDir = join(productDir, "previews");
const sampleDir = join(pub, "samples");
const EXT_ORDER = [".webp", ".png", ".jpg", ".jpeg"]; // deterministic: WebP wins
const FORMAT_FOR_EXT = { ".webp": "webp", ".png": "png", ".jpg": "jpeg", ".jpeg": "jpeg" };
const MIN_SIDE = 200;
const WARN_BYTES = 4 * 1024 * 1024;
const MAX_BYTES = 15 * 1024 * 1024;

/**
 * Fixed marketing image slots. `legacy` keeps older filenames working.
 * `illustrative: true` images are captioned as mockups on the page; actual page
 * previews live in previews/ and are shown separately.
 */
const SLOTS = [
  { key: "ebookCover", file: "ebook-cover", section: "Product introduction", illustrative: true, legacy: ["cover"],
    alt: "Marketing cover artwork for The AI Business Automation Blueprint by ProdX Digital",
    caption: "Marketing cover artwork · the eBook PDF keeps its own cover" },
  { key: "heroBundle", file: "hero-bundle", section: "Hero", illustrative: true, legacy: [],
    alt: "Illustrative bundle: the Blueprint cover beside two actual eBook pages, with 50 AI prompts, 20 workflow guides, 10 agent templates and 10 n8n JSON starters",
    caption: "Illustrative bundle · the page images are actual eBook pages" },
  { key: "completeBundle", file: "complete-bundle", section: "Bundle overview and pricing", illustrative: true, legacy: ["mockup"],
    alt: "The complete product bundle, package revision 1.1: the eBook and the ten bonus resources BR-001 to BR-010 listed by title",
    caption: "Illustrative bundle overview · package revision 1.1" },
  { key: "excelWorkbooks", file: "excel-workbooks", section: "Excel workbook showcase", illustrative: true, legacy: [],
    alt: "Illustrative mockup of the six Excel workbooks, with the Business Automation ROI Calculator open on a laptop",
    caption: "Illustrative mockup · not a screenshot of the actual Excel files", zoom: true },
  { key: "promptVault", file: "prompt-vault", section: "AI Prompt Vault", illustrative: true, legacy: [],
    alt: "Ten selected prompt titles from the 50-prompt AI Business Prompt Vault",
    caption: "Selected prompt titles from the vault", zoom: true },
  { key: "agentTemplates", file: "agent-templates", section: "AI Agent Templates", illustrative: true, legacy: [],
    alt: "The ten AI agent configuration template titles, AG-001 to AG-010",
    caption: "Configuration templates, not deployed agents", zoom: true },
  { key: "workflowLibrary", file: "workflow-library", section: "Automation workflows", illustrative: true, legacy: [],
    alt: "Ten selected titles from the 20 documented automation workflows",
    caption: "Selected workflow titles · documented guides, not installed integrations", zoom: true },
  { key: "n8nStarterPack", file: "n8n-starter-pack", section: "n8n Starter Automation Pack", illustrative: true, legacy: [],
    alt: "The ten n8n starter workflow JSON templates by title, and their flow: manual trigger, synthetic input, validate and process, human review",
    caption: "Schematic · n8n import and runtime testing pending", zoom: true },
  { key: "ebookInterior", file: "ebook-interior", section: "Inside the eBook", illustrative: true, legacy: [],
    alt: "Illustrative mockup of the eBook open at chapter 1, Understanding AI business automation",
    caption: "Illustrative mockup · actual pages are in the preview gallery" },
  { key: "freeSample", file: "free-sample", section: "Free sample", illustrative: false, legacy: [],
    alt: "Two actual pages from the free seven-page sample: its cover and the first page of chapter 1",
    caption: "Actual pages from the free sample" },
  { key: "heroBackground", file: "hero-background", section: "Hero and final CTA background", illustrative: false, decorative: true, legacy: [], alt: "", caption: null },
];
/** Gallery tabs: images directly in previews/ are eBook pages; subfolders pick another tab. */
const PREVIEW_TABS = ["workbooks", "prompts", "workflows", "agents", "implementation"];
const SAMPLE_NAMES = ["Free_Sample.pdf", "ai-business-automation-blueprint-sample.pdf"]; // first wins; second is the old name

const rel = (p) => p.slice(pub.length).split("\\").join("/"); // "/product/x.webp"
const list = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name).sort() : []);
const hash = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 10);

const report = { available: [], missing: [], invalid: [], ignored: [] };

/** Validates one image and returns its registry entry, or null (reported as invalid). */
async function readImage(path) {
  const name = rel(path);
  const ext = extname(path).toLowerCase();
  const bytes = statSync(path).size;
  if (bytes === 0) return (report.invalid.push({ file: name, reason: "empty file" }), null);
  if (bytes > MAX_BYTES) return (report.invalid.push({ file: name, reason: `too large (${(bytes / 1048576).toFixed(1)} MB, limit ${MAX_BYTES / 1048576} MB)` }), null);
  const buf = readFileSync(path);
  let meta;
  try { meta = await sharp(buf).metadata(); } catch (e) { return (report.invalid.push({ file: name, reason: `not a readable image (${String(e.message).split("\n")[0]})` }), null); }
  if (!meta.width || !meta.height) return (report.invalid.push({ file: name, reason: "no image dimensions" }), null);
  if (meta.format !== FORMAT_FOR_EXT[ext]) return (report.invalid.push({ file: name, reason: `extension ${ext} but the file is ${meta.format}` }), null);
  if (Math.min(meta.width, meta.height) < MIN_SIDE) return (report.invalid.push({ file: name, reason: `too small (${meta.width}x${meta.height}, minimum ${MIN_SIDE}px per side)` }), null);
  const notes = bytes > WARN_BYTES ? [`large file (${(bytes / 1048576).toFixed(1)} MB); a WebP export would load faster`] : [];
  if (ext !== ".webp") notes.push("served as optimized WebP/AVIF by Next.js; a .webp source is preferred");
  return { src: `${name}?v=${hash(buf)}`, path: name, width: meta.width, height: meta.height, bytes, notes };
}

/** Picks one file per base name: WebP first, then PNG, JPG, JPEG. Others are reported as ignored. */
function pick(files, base) {
  const found = EXT_ORDER.map((e) => files.find((f) => f.toLowerCase() === base.toLowerCase() + e)).filter(Boolean);
  found.slice(1).forEach((f) => report.ignored.push({ file: f, reason: `${found[0]} is used instead (WebP > PNG > JPG > JPEG)` }));
  return found[0] ?? null;
}

const productFiles = list(productDir);
const slots = {};
for (const s of SLOTS) {
  let file = pick(productFiles, s.file), legacy = false;
  for (const l of s.legacy) if (!file) { file = pick(productFiles, l); legacy = Boolean(file); }
  if (!file) { report.missing.push({ file: `/product/${s.file}.webp`, section: s.section }); slots[s.key] = null; continue; }
  const img = await readImage(join(productDir, file));
  if (!img) { slots[s.key] = null; continue; }
  slots[s.key] = { src: img.src, width: img.width, height: img.height, alt: s.alt, caption: s.caption ?? null, illustrative: s.illustrative, decorative: Boolean(s.decorative), zoom: Boolean(s.zoom), section: s.section };
  report.available.push({ file: img.path, section: s.section + (legacy ? " (legacy filename)" : ""), size: `${img.width}x${img.height}`, notes: img.notes });
}
const known = new Set(SLOTS.flatMap((s) => [s.file, ...s.legacy]).flatMap((b) => EXT_ORDER.map((e) => b + e)));
for (const f of productFiles) {
  if (f.startsWith(".")) continue;
  if (!known.has(f.toLowerCase())) report.ignored.push({ file: `/product/${f}`, reason: "not a recognised slot name (see docs/ASSET-PLACEMENT.md)" });
}

// Actual page previews: every supported image in previews/ (eBook pages), plus
// previews/<tab>/ subfolders for other gallery tabs. Sorted by file name.
const previews = [];
async function scanPreviews(dir, tab, prefix) {
  const files = list(dir);
  const bases = [...new Set(files.filter((f) => EXT_ORDER.includes(extname(f).toLowerCase())).map((f) => f.slice(0, -extname(f).length)))];
  for (const base of bases) {
    const img = await readImage(join(dir, pick(files, base)));
    if (!img) continue;
    const raw = base.replace(/^Interior_Preview_/i, "").replace(/^\d+[-_ ]*/, "").replace(/[-_]+/g, " ").trim() || base;
    const label = raw.charAt(0).toUpperCase() + raw.slice(1);
    previews.push({ src: img.src, width: img.width, height: img.height, alt: `Actual page from the eBook: ${label}`, tab });
    report.available.push({ file: img.path, section: `Preview gallery (${tab})`, size: `${img.width}x${img.height}`, notes: img.notes });
  }
  for (const f of files) if (!f.startsWith(".") && !EXT_ORDER.includes(extname(f).toLowerCase())) report.ignored.push({ file: `${prefix}/${f}`, reason: "not a PNG, JPG, JPEG or WebP image" });
}
await scanPreviews(previewDir, "ebook", "/product/previews");
for (const t of PREVIEW_TABS) await scanPreviews(join(previewDir, t), t, `/product/previews/${t}`);
if (!previews.length) report.missing.push({ file: "/product/previews/*.webp", section: "Preview gallery" });

// Free sample PDF.
let sample = null;
const sampleFiles = list(sampleDir);
const sampleName = SAMPLE_NAMES.find((n) => sampleFiles.includes(n));
if (!sampleName) report.missing.push({ file: "/samples/Free_Sample.pdf", section: "Free sample" });
else {
  const path = join(sampleDir, sampleName);
  const buf = readFileSync(path);
  if (buf.subarray(0, 5).toString("latin1") !== "%PDF-") report.invalid.push({ file: rel(path), reason: "not a PDF file" });
  else {
    const pages = (buf.toString("latin1").match(/\/Type\s*\/Page(?!s)/g) || []).length || null;
    sample = { file: rel(path), pages, bytes: buf.length };
    report.available.push({ file: rel(path), section: "Free sample", size: `${pages ?? "?"} pages, ${Math.round(buf.length / 1024)} KB`, notes: pages && pages !== 7 ? [`expected 7 pages, found ${pages}`] : [] });
  }
}

// Optional: compare files with the owner's ASSET-MANIFEST.json (repository root).
const manifestPath = join(root, "ASSET-MANIFEST.json");
if (existsSync(manifestPath)) {
  const m = JSON.parse(readFileSync(manifestPath, "utf8"));
  const entries = [...(m.assets ?? []), ...(m.sample ? [{ filename: m.sample.path, sha256: m.sample.sha256 }] : [])];
  report.manifest = entries.map((e) => {
    const p = join(root, e.filename);
    if (!existsSync(p)) return { file: e.filename, status: "listed in ASSET-MANIFEST.json but missing" };
    const same = createHash("sha256").update(readFileSync(p)).digest("hex") === e.sha256;
    return { file: e.filename, status: same ? "matches ASSET-MANIFEST.json" : "CHANGED since ASSET-MANIFEST.json (sha256 differs)" };
  });
}

// Only the exact URLs below may be optimized (Next.js images.localPatterns).
const localPatterns = [...Object.values(slots).filter(Boolean), ...previews].map((i) => {
  const [pathname, q] = i.src.split("?");
  return { pathname, search: `?${q}` };
});

const registry = { _note: "Generated by scripts/generate-asset-registry.mjs before dev and build. Do not edit.", slots, previews, sample, localPatterns };
writeFileSync(join(root, "src/config/asset-registry.json"), JSON.stringify(registry, null, 2) + "\n");

// Report.
const row = (cells) => `| ${cells.join(" | ")} |`;
const md = [
  "# Asset validation report", "",
  `${report.available.length} available, ${report.missing.length} missing, ${report.invalid.length} invalid, ${report.ignored.length} ignored.`, "",
  "## Available", "", row(["File", "Section", "Size", "Notes"]), row(["---", "---", "---", "---"]),
  ...report.available.map((a) => row([a.file, a.section, a.size, a.notes.join("; ") || ""])), "",
  "## Missing (optional: the section shows text only)", "", row(["Expected file", "Section"]), row(["---", "---"]),
  ...report.missing.map((m) => row([m.file, m.section])), "",
  "## Invalid (not used)", "", row(["File", "Reason"]), row(["---", "---"]),
  ...report.invalid.map((i) => row([i.file, i.reason])), "",
  "## Ignored", "", row(["File", "Reason"]), row(["---", "---"]),
  ...report.ignored.map((i) => row([i.file, i.reason])), "",
  ...(report.manifest ? ["## ASSET-MANIFEST.json check", "", row(["File", "Status"]), row(["---", "---"]), ...report.manifest.map((x) => row([x.file, x.status])), ""] : []),
].join("\n");
mkdirSync(join(root, ".asset-report"), { recursive: true });
writeFileSync(join(root, ".asset-report/asset-validation.md"), md);

console.log(`Assets: ${report.available.length} available, ${report.missing.length} missing, ${report.invalid.length} invalid, ${report.ignored.length} ignored`);
for (const a of report.available) console.log(`  ok       ${a.file} -> ${a.section} (${a.size})${a.notes.length ? ` [${a.notes.join("; ")}]` : ""}`);
for (const m of report.missing) console.log(`  missing  ${m.file} (${m.section})`);
for (const i of report.invalid) console.warn(`  INVALID  ${i.file}: ${i.reason}`);
for (const i of report.ignored) console.log(`  ignored  ${i.file}: ${i.reason}`);
if (report.manifest) {
  const off = report.manifest.filter((x) => !x.status.startsWith("matches"));
  console.log(`  ASSET-MANIFEST.json: ${report.manifest.length - off.length}/${report.manifest.length} files match`);
  for (const x of off) console.warn(`  WARNING  ${x.file}: ${x.status}`);
}
console.log("Report: .asset-report/asset-validation.md");
if (report.invalid.length && process.env.ASSET_STRICT === "1") { console.error("ASSET_STRICT=1: invalid files found."); process.exit(1); }
