# ProdXStore Website Images — V1.1

## Installation
Extract this archive at the root of the `ai-business-automation-blueprint` repository. Merge the `public` folder; do not remove unrelated files. Use the fixed filenames below. Commit the public assets and redeploy Vercel after the automatic asset registry/section mapping is implemented. If that change is not yet merged, ask Claude to wire the exact paths; copying the files alone will not change old hardcoded component mappings.

## Image placement
| File (under public/product/) | Section | Note |
|---|---|---|
| `ebook-cover.webp` | Product introduction | Alternative marketing cover; paid PDF cover remains unchanged. |
| `hero-bundle.webp` | Hero | Illustrative digital bundle with actual page previews. |
| `complete-bundle.webp` | What’s included / pricing | Ten bonus resource titles from manifest v1.1. |
| `excel-workbooks.webp` | Workbook showcase | Illustrative mockup, not actual native Excel screen. |
| `prompt-vault.webp` | Prompt showcase | Selected exact prompt titles. |
| `agent-templates.webp` | Agent showcase | Exact agent configuration titles; no deployed agents. |
| `workflow-library.webp` | Workflow showcase | Selected exact workflow titles; documented guides. |
| `n8n-starter-pack.webp` | New n8n bonus after workflow library | Ten actual starter names; schematic, runtime UAT pending. |
| `ebook-interior.webp` | Book preview | Illustrative mockup; separate actual preview gallery. |
| `free-sample.webp` | Free sample | Actual sample PDF page images. |
| `hero-background.webp` | Hero and final CTA background | Decorative text-free backdrop. |

Actual page gallery: `previews/chapter-opening.webp`, `previews/tool-comparison.webp`, `previews/workflow-map.webp`. These are losslessly encoded from the original preview files. Download link: `/samples/Free_Sample.pdf` (actual original seven-page PDF).

## Content and release constraints
- Package V1.1: 87-page ebook, 14 chapters, 50 prompts, 10 agent configurations, 20 documented workflows, 6 Excel workbooks, 10 total bonus resources including 10 n8n-format JSON starter workflows. Launch price INR 499.
- The previous cover, Excel illustration, and ebook interior illustration are reused. The hero, bundle inventory, prompt/agent/workflow graphics, n8n, free sample and backdrop are newly composed static marketing assets from verified titles and existing artwork. Illustrative mockups must be labelled; they do not depict actual shipped software interfaces.
- The alternative marketing cover is not the actual paid PDF cover. Original ebook and original sample are unchanged; the sample/actual preview pages may retain the original nine-companion-resource wording, which predates the added tenth bonus. Identify this accurately in the storefront copy.
- n8n runtime/import UAT pending; no connected production workflow or API integration is supplied. Do not advertise guaranteed savings or deployed agents.
- No paid PDF, paid ZIP, XLSX, private workflow JSON or credentials in this archive. `ASSET-MANIFEST.json` and this guide belong at repository root (not public).
- Owner visual/rights approval, actual deployment, payment/delivery testing and release checks remain pending. Do not enable live payments based on this ZIP.
