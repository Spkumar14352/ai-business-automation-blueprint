// Generator scenarios, run against a temporary folder (never the real public/).
//   npm run test:assets
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import sharp from "sharp";

const GEN = resolve("scripts/generate-asset-registry.mjs");
const root = mkdtempSync(join(tmpdir(), "asset-registry-"));
const product = join(root, "public/product");
mkdirSync(join(product, "previews"), { recursive: true });
mkdirSync(join(root, "public/samples"), { recursive: true });
mkdirSync(join(root, "src/config"), { recursive: true });

const run = (env = {}) => spawnSync(process.execPath, [GEN], { env: { ...process.env, ASSET_ROOT: root, ...env }, encoding: "utf8" });
const registry = () => { const r = run(); assert.equal(r.status, 0, r.stderr); return JSON.parse(readFileSync(join(root, "src/config/asset-registry.json"), "utf8")); };
const report = () => readFileSync(join(root, ".asset-report/asset-validation.md"), "utf8");
/** Plain test fixture image (solid colour), never committed. */
const image = (path, width, height, format, color = "#ff800e") =>
  sharp({ create: { width, height, channels: 3, background: color } })[format]().toFile(path);

test("1. empty folders: every slot is null, nothing invalid", () => {
  const r = registry();
  assert.ok(Object.values(r.slots).every((v) => v === null));
  assert.deepEqual(r.previews, []);
  assert.equal(r.sample, null);
  assert.deepEqual(r.localPatterns, []);
  assert.match(report(), /0 available, 13 missing, 0 invalid/);
});

let firstSrc;
test("2. an added image fills its slot with real dimensions", async () => {
  await image(join(product, "excel-workbooks.png"), 1200, 800, "png");
  const s = registry().slots.excelWorkbooks;
  assert.equal(s.width, 1200); assert.equal(s.height, 800);
  assert.match(s.src, /^\/product\/excel-workbooks\.png\?v=[0-9a-f]{10}$/);
  assert.equal(s.illustrative, true);
  assert.match(s.alt, /Excel workbooks/);
  firstSrc = s.src;
});

test("3. a replaced image (same name) gets a new URL and new dimensions", async () => {
  await image(join(product, "excel-workbooks.png"), 900, 900, "png", "#151412");
  const s = registry().slots.excelWorkbooks;
  assert.notEqual(s.src, firstSrc);
  assert.equal(s.width, 900);
});

test("4. a removed image empties its slot", () => {
  rmSync(join(product, "excel-workbooks.png"));
  assert.equal(registry().slots.excelWorkbooks, null);
});

test("5. invalid files are reported and skipped; ASSET_STRICT fails the build", async () => {
  writeFileSync(join(product, "prompt-vault.webp"), "not an image");
  await image(join(product, "agent-templates.webp"), 1000, 700, "png"); // PNG bytes, .webp name
  await image(join(product, "workflow-library.webp"), 120, 80, "webp"); // too small
  const r = registry();
  assert.equal(r.slots.promptVault, null);
  assert.equal(r.slots.agentTemplates, null);
  assert.equal(r.slots.workflowLibrary, null);
  const md = report();
  assert.match(md, /prompt-vault\.webp \| not a readable image/);
  assert.match(md, /agent-templates\.webp \| extension \.webp but the file is png/);
  assert.match(md, /workflow-library\.webp \| too small/);
  assert.equal(run({ ASSET_STRICT: "1" }).status, 1);
  for (const f of ["prompt-vault.webp", "agent-templates.webp", "workflow-library.webp"]) rmSync(join(product, f));
});

test("6. a new preview appears in the gallery automatically", async () => {
  await image(join(product, "previews/Interior_Preview_01_Chapter_Opening.png"), 1191, 1684, "png");
  assert.equal(registry().previews.length, 1);
  await image(join(product, "previews/Interior_Preview_02_Tool_Comparison.webp"), 1191, 1684, "webp");
  const p = registry().previews;
  assert.equal(p.length, 2);
  assert.equal(p[1].alt, "Actual page from the eBook: Tool Comparison");
  assert.equal(p[0].tab, "ebook");
});

test("7. WebP wins over PNG for the same slot; the PNG is reported as ignored", async () => {
  await image(join(product, "hero-bundle.png"), 1600, 1200, "png");
  await image(join(product, "hero-bundle.webp"), 1600, 1200, "webp");
  assert.match(registry().slots.heroBundle.src, /hero-bundle\.webp\?v=/);
  assert.match(report(), /hero-bundle\.png \| hero-bundle\.webp is used instead/);
});

test("8. legacy names still work (cover.webp -> ebook cover)", async () => {
  await image(join(product, "cover.webp"), 800, 1130, "webp");
  assert.match(registry().slots.ebookCover.src, /\/product\/cover\.webp/);
  await image(join(product, "ebook-cover.webp"), 800, 1130, "webp");
  assert.match(registry().slots.ebookCover.src, /\/product\/ebook-cover\.webp/);
});

test("9. free sample PDF is found; a fake PDF is invalid", () => {
  writeFileSync(join(root, "public/samples/Free_Sample.pdf"), "%PDF-1.7\n" + "<< /Type /Page >>\n".repeat(7) + "%%EOF");
  const r = registry();
  assert.equal(r.sample.file, "/samples/Free_Sample.pdf");
  assert.equal(r.sample.pages, 7);
  writeFileSync(join(root, "public/samples/Free_Sample.pdf"), "hello");
  assert.equal(registry().sample, null);
  assert.match(report(), /Free_Sample\.pdf \| not a PDF file/);
});

test("10. localPatterns allow exactly the registered URLs", () => {
  const r = registry();
  const urls = [...Object.values(r.slots).filter(Boolean), ...r.previews].map((i) => i.src);
  assert.deepEqual(r.localPatterns.map((p) => p.pathname + p.search).sort(), urls.sort());
});

test("11. the importer's output folder layout is recognised", () => {
  // execFileSync throws on non-zero exit; generator must succeed with unknown extra files.
  writeFileSync(join(product, "notes-for-designer.txt"), "x");
  execFileSync(process.execPath, [GEN], { env: { ...process.env, ASSET_ROOT: root } });
  assert.match(report(), /notes-for-designer\.txt \| not a recognised slot name/);
  rmSync(root, { recursive: true, force: true });
});
