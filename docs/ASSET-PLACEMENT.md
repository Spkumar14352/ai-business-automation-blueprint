# Asset placement: landing page images

Put an approved image in the right folder with the exact name below, commit it, and push.
The next deployment shows it in its section. You don't need to change any code or config.

## Marketing images: `public/product/`

| File name | Where it appears | Suggested shape | Captioned as mockup |
|---|---|---|---|
| `ebook-cover.webp` | Product introduction ("Why the Blueprint exists"), and on the cover inside the drawn bundle in the hero when `hero-bundle` is absent | Portrait, about 1:1.41 (e.g. 1191x1684) | No (the actual cover) |
| `hero-bundle.webp` | Hero, right-hand side. Replaces the drawn bundle | Landscape, about 4:3 (e.g. 1600x1250) | Yes |
| `complete-bundle.webp` | Pricing ("One package. One payment.") | Landscape, about 4:3 (e.g. 1800x1400) | Yes |
| `excel-workbooks.webp` | "The resources, up close": six Excel workbooks | Landscape, about 3:2 | Yes |
| `prompt-vault.webp` | "The resources, up close": AI Business Prompt Vault | Landscape, about 3:2 | Yes |
| `agent-templates.webp` | "The resources, up close": AI Agent Configuration Pack | Landscape, about 3:2 | Yes |
| `workflow-library.webp` | "The resources, up close": Business Automation Workflow Library | Landscape, about 3:2 | Yes |
| `n8n-starter-pack.webp` | "The resources, up close": n8n Starter Automation Pack | Landscape, about 3:2 | Yes |
| `ebook-interior.webp` | "Inside the book" (chapters), under the heading | Landscape, about 4:3 | Yes |
| `free-sample.webp` | Free sample section | Landscape, about 4:3 | Yes |
| `hero-background.webp` | Faded background behind the hero and the final call to action | Wide, at least 2400px across (e.g. 2400x1350) | No (decorative) |

- **Formats:** `.webp` (preferred), `.png`, `.jpg` or `.jpeg`. If two formats share a name (say `prompt-vault.webp` and `prompt-vault.png`), the order is WebP, then PNG, then JPG, then JPEG. The other file is ignored and listed in the report.
- **Size:** at least 200px on each side, at most 15 MB. Files over 4 MB are flagged as slow to load. Next.js converts every image to WebP or AVIF at the right width for each screen, so one high-quality source is enough. Your file is never changed.
- **Text in images:** images are scaled down to fit, never cropped, so text near the edges stays visible. Showcase images are shown up to 360px tall on desktop and 260px on phones. Keep important text large.
- **Missing images:** if a file isn't there, its section shows text only, with no empty frame or broken image. Every slot is optional.
- **Mockup labels:** "Captioned as mockup" images get a small "Illustrative mockup" caption. Real document pages belong in `previews/` (below), not in these slots.
- **Older names still work:** `cover.webp` is used as `ebook-cover`, and `mockup.webp` as `complete-bundle`, when the new name isn't present.

## Actual page previews: `public/product/previews/`

Every PNG, JPG, JPEG or WebP image in this folder appears in the "Look inside" gallery, which has a full-screen viewer with zoom and keyboard controls. Images are sorted by file name, so number them:

```
Interior_Preview_01_Chapter_Opening.png
Interior_Preview_02_Tool_Comparison.png
Interior_Preview_03_Workflow_Map.png
```

The alt text comes from the name, e.g. "Actual page from the eBook: Tool Comparison". Names containing `workflow`, `prompt`, `agent` or `workbook`/`excel`/`sheet` go to their own gallery tab; everything else goes to "eBook pages". Use these only for real pages, not mockups.

## Free sample: `public/samples/Free_Sample.pdf`

The approved 7-page sample. It powers the "Download the free sample" button and the `/sample` page. The build checks that it's a real PDF and warns if it doesn't have 7 pages. The older name `ai-business-automation-blueprint-sample.pdf` still works.

## Never put these in `public/`

Everything in `public/` can be downloaded by anyone. Paid files belong only in the private Supabase bucket used by pay.prodxstore.com. The build stops (`npm run check:private`) if `public/` contains:

- ZIP or other archives
- Excel (`.xlsx`, `.xlsm`, `.xls`) or CSV files
- Word or PowerPoint files
- any PDF other than the free sample
- JSON files (for example the paid n8n workflows), Markdown or TXT files
- key or credential files

It also stops if `public/product/` or `public/samples/` contains anything other than images and the free sample.

## How it works

`scripts/generate-asset-registry.mjs` runs automatically before `npm run dev` and `npm run build`, which includes every Vercel deployment. You can also run it yourself with `npm run assets`. It:

1. Finds the files above, reads their real width and height, and checks that each one opens as the format its extension claims.
2. Writes `src/config/asset-registry.json`. Pages read this file; nothing scans folders on the live site.
3. Adds a short content hash to each image address (`?v=...`). A replaced file with the same name therefore shows the new picture after the next deployment, not a cached old one. Only those exact addresses can be resized by the image optimizer.
4. Prints a report in the build log and saves it to `.asset-report/asset-validation.md`, with **available**, **missing**, **invalid** and **ignored** files.

An invalid file (unreadable, wrong format for its extension, too small, too large) is listed in the report and left off the page. The deployment still succeeds. To make invalid files fail the build instead, set `ASSET_STRICT=1`.

## Quick steps

1. Export the image (WebP preferred) and name it exactly as in the table.
2. Put it in `public/product/`, `public/product/previews/` or `public/samples/`.
3. Optionally run `npm run assets` and read the report.
4. Commit and push. Vercel builds a preview; check it, then merge.

To replace an image, overwrite the file with the same name. To remove one, delete the file. The section falls back to text automatically.

## Bulk import from the owner's original files

`npm run import:assets -- <folder>` still accepts the original deliverable names (`Ebook_Cover_High_Resolution.png`, `Product_Cover_Mockup.png`, `Free_Sample.pdf`, `Interior_Preview_NN_*.png`, `Product_Manifest*.json`). It converts copies into the slots above (your originals are untouched), imports the manifest's chapter titles and bonus resources, and then rebuilds the registry.
