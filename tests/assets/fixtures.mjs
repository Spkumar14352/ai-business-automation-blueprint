// Writes clearly labelled TEST FIXTURE images into every slot (and two previews and a
// 7-page sample PDF) so the full layout can be checked, then removes them with --clean.
// These files are never committed: --clean deletes exactly what was written.
//   node tests/assets/fixtures.mjs          write fixtures
//   node tests/assets/fixtures.mjs --clean  remove them
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const LOG = ".asset-report/fixtures.json";
if (process.argv.includes("--clean")) {
  const files = existsSync(LOG) ? JSON.parse(readFileSync(LOG, "utf8")) : [];
  for (const f of files) rmSync(f, { force: true });
  rmSync(LOG, { force: true });
  console.log(`Removed ${files.length} fixture files.`);
  process.exit(0);
}

const SIZES = {
  "ebook-cover": [1191, 1684], "hero-bundle": [1600, 1250], "complete-bundle": [1800, 1400],
  "excel-workbooks": [1600, 1100], "prompt-vault": [1600, 1100], "agent-templates": [1600, 1100],
  "workflow-library": [1600, 1100], "n8n-starter-pack": [1600, 1100], "ebook-interior": [1600, 1200],
  "free-sample": [1400, 1100], "hero-background": [2400, 1350],
};
const svg = (w, h, label, bg) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <rect width="100%" height="100%" fill="${bg}"/>
  <rect x="12" y="12" width="${w - 24}" height="${h - 24}" fill="none" stroke="#ff800e" stroke-width="6" stroke-dasharray="24 16"/>
  <text x="50%" y="46%" fill="#f5f5f4" font-family="monospace" font-size="${Math.round(w / 22)}" text-anchor="middle">TEST FIXTURE</text>
  <text x="50%" y="56%" fill="#ff9a3d" font-family="monospace" font-size="${Math.round(w / 34)}" text-anchor="middle">${label} · ${w}x${h}</text>
</svg>`);
const written = [];
for (const [name, [w, h]] of Object.entries(SIZES)) {
  const f = `public/product/${name}.webp`;
  await sharp(svg(w, h, `${name}.webp`, name === "hero-background" ? "#2a2724" : "#201e1b")).webp({ quality: 80 }).toFile(f);
  written.push(f);
}
for (const n of ["Interior_Preview_01_Chapter_Opening", "Interior_Preview_02_Tool_Comparison"]) {
  const f = `public/product/previews/${n}.png`;
  const page = svg(1191, 1684, n, "#ecede4").toString().replace(/fill="#f5f5f4" font/g, 'fill="#151412" font');
  await sharp(Buffer.from(page)).png().toFile(f);
  written.push(f);
}
execFileSync("python3", ["-c", `
from reportlab.pdfgen import canvas
c = canvas.Canvas("public/samples/Free_Sample.pdf")
for i in range(7):
    c.drawString(72, 760, "TEST FIXTURE: free sample page %d of 7" % (i + 1)); c.showPage()
c.save()`]);
written.push("public/samples/Free_Sample.pdf");
writeFileSync(LOG, JSON.stringify(written));
console.log(`Wrote ${written.length} fixture files. Remove with: node tests/assets/fixtures.mjs --clean`);
