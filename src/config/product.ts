/**
 * Central product manifest for The AI Business Automation Blueprint.
 *
 * Every quantity, chapter, resource and preview asset shown on the site is read
 * from here. Nothing in the components should hardcode these values.
 *
 * `approved: false` means the value is a planned specification still under final
 * quality assurance. In live mode, unapproved values are hidden (see
 * `visibleCount`). In pre-launch mode they are shown, labelled as planned.
 */

import importedAssets from "./assets.json";
import { previewImages, sampleFile, slotImage } from "./asset-registry";

/** Shape of src/config/assets.json, written by scripts/import-assets.mjs from the owner's files. */
interface ImportedImage { src: string; width: number; height: number; alt: string }
interface ImportedAssets {
  cover: ImportedImage | null;
  mockup: ImportedImage | null;
  sample: { file: string; pages: number } | null;
  previews: (ImportedImage & { tab: string })[];
  chapters: { number: number; title: string; description?: string | null; page?: number | null }[];
  bonuses: { id?: string | null; title: string; description: string | null; format?: string | null }[];
  packageRevision?: string;
}
const assets = importedAssets as unknown as ImportedAssets;

export type ResourceKey =
  | "ebook"
  | "prompts"
  | "workflows"
  | "agents"
  | "workbooks"
  | "bonuses";

/**
 * Release gates. Turned on 22 Dec 2026 with explicit owner approval for the India (₹499)
 * launch. To stop sales, set both to false (and pxs_products.sales_enabled=false).
 *  - published: the product may be shown as available / indexed as for sale.
 *  - salesEnabled: live (real-money) checkout may open.
 * Razorpay TEST mode on non-production deployments is independent of these
 * (see src/lib/payments/availability.ts) and never takes real money.
 */
/**
 * Centralized ProdXStore checkout (pay.prodxstore.com). The only payment processor for this
 * product: price (₹499), Razorpay keys, orders, delivery and the private ZIP are all decided
 * server-side there. This site only links to it. The publishable key is public by design.
 */
export const centralCheckout = {
  url: "https://pay.prodxstore.com/checkout/ai-business-automation-blueprint",
  productApi: "https://xjqbhktzhhivbpgnqwgm.supabase.co/rest/v1/pxs_products?slug=eq.ai-business-automation-blueprint&select=sales_enabled,price_paise,is_active",
  publishableKey: "sb_publishable_rTmxuh-mF0wnGzqOV2VEQA_3zYCZMc_",
  offersApi: "https://xjqbhktzhhivbpgnqwgm.supabase.co/functions/v1/pxs-checkout",
} as const;

export const release = {
  published: true,
  salesEnabled: true,
} as const;

export interface CountSpec {
  value: number;
  unit: string;
  /** Set to true only after the product owner verifies the final manifest. */
  approved: boolean;
}

export interface Resource {
  key: ResourceKey;
  title: string;
  description: string;
  benefit: string;
  count?: CountSpec;
  /** Preview tab that shows this resource, if any. */
  previewTab?: PreviewTabKey;
}

export interface Chapter {
  number: number;
  /** null until the owner supplies the approved table of contents. */
  title: string | null;
  description: string | null;
  /** Starting page in the eBook, from the manifest table of contents. */
  page: number | null;
  outcomes: string[];
  relatedResources: ResourceKey[];
}

export type PreviewTabKey =
  | "ebook"
  | "workbooks"
  | "prompts"
  | "workflows"
  | "agents"
  | "implementation";

export interface PreviewAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface PreviewTab {
  key: PreviewTabKey;
  label: string;
  /** Empty until approved product assets exist. Empty tabs render a disabled state. */
  assets: PreviewAsset[];
}

export const product = {
  slug: "ai-business-automation-blueprint",
  name: "The AI Business Automation Blueprint",
  shortName: "The Blueprint",
  publisher: "ProdX Digital",
  version: "1.0" as string | null, // Edition 1.0 (owner-confirmed, Dec 2026)
  subtitle: "Automate Your Business. Build Your AI Workforce. Work Smarter.",
  edition: "Edition 1.0",
  /** Package revision from the manifest (1.1 adds the n8n Starter Automation Pack). */
  packageRevision: (assets.packageRevision ?? "1.1") as string,
  formats: "PDF, XLSX, Markdown, TXT and JSON",
  /** From the v1.1 manifest description. Shown wherever the contents are listed. */
  notIncluded:
    "Software subscriptions, deployed agents, live integrations and implementation services are not included. Examples are illustrative; results and costs are not guaranteed.",
  pageCount: 87,
  /** BR-010: n8n-format starter workflows (manifest n8n_starter_workflows). */
  n8nStarterWorkflows: 10,
  tagline: "Practical AI implementation toolkit",
  headline: "Automate repetitive work. Save time. Build a smarter business with AI.",
  /** Shorter hero copy for small screens (< 640px). Desktop keeps the full versions. */
  mobileHeadline: "Build a smarter business with AI.",
  mobileSummary:
    "Practical AI workflows, reusable prompts and editable business resources for entrepreneurs and small businesses.",
  summary:
    "A practical step-by-step guide and implementation toolkit for entrepreneurs, small business owners and independent professionals who want to put AI to work in their everyday business operations.",
  heroBenefits: [
    "Beginner-friendly guidance",
    "Practical implementation workflows",
    "Copy-ready AI prompts",
    "Editable business resources",
    "One-time purchase",
  ],

  /**
   * Product counts from Product_Manifest v1.1 (package revision 1.1, 10 Dec 2026):
   * 87-page eBook, 14 chapters, 50 prompts, 10 agent configuration templates,
   * 20 automation workflow specifications, 10 bonus resources: nine original companion
   * resources (incl. 6 Excel workbooks) plus the n8n Starter Automation Pack.
   */
  counts: {
    chapters: { value: 14, unit: "Chapters", approved: true },
    prompts: { value: 50, unit: "AI prompts", approved: true },
    workflows: { value: 20, unit: "Automation workflows", approved: true },
    agents: { value: 10, unit: "Agent configurations", approved: true },
    bonuses: { value: 10, unit: "Bonus resources", approved: true },
    workbooks: { value: 6, unit: "Excel workbooks", approved: true },
  } satisfies Record<string, CountSpec>,

  /**
   * Free sample (public, safe to serve from /public). The 7-page sample is
   * owner-confirmed; `file` stays null until the approved PDF is added at
   * public/samples/ai-business-automation-blueprint-sample.pdf.
   */
  sample: {
    file: (sampleFile?.file ?? null) as string | null,
    pages: (sampleFile?.pages ?? 7) as number | null,
  },

  /**
   * Approved cover art (path under /public, portrait ~2:3, e.g. "/product/cover.webp").
   * Leave null to keep the typographic placeholder cover in the bundle mockup.
   */
  coverImage: (slotImage("ebookCover")?.src ?? null) as string | null,
  /**
   * Approved full bundle render. When set, it replaces the CSS mockup entirely
   * and the "illustrative" caption is removed.
   */
  bundleImage: slotImage("heroBundle"),
} as const;

export const resources: Resource[] = [
  {
    key: "ebook",
    title: "Complete premium eBook",
    description:
      "The core 87-page guide. Plain-language chapters that move from understanding AI to applying it in day-to-day operations.",
    benefit: "Learn the method without technical jargon.",
    count: product.counts.chapters,
    previewTab: "ebook",
  },
  {
    key: "prompts",
    title: "AI prompt library",
    description:
      "Copy-ready prompts organised by business task, written to be adapted to your own products, customers and tone.",
    benefit: "Stop starting from a blank chat window.",
    count: product.counts.prompts,
    previewTab: "prompts",
  },
  {
    key: "workflows",
    title: "Automation workflow specifications",
    description:
      "Step-by-step workflows that show which task happens where, what the AI does and where a person reviews the output.",
    benefit: "See the whole process before you pick a tool.",
    count: product.counts.workflows,
    previewTab: "workflows",
  },
  {
    key: "agents",
    title: "AI agent configuration templates",
    description:
      "Reusable instructions and setup notes for assistants that handle a defined, repeatable job.",
    benefit: "Give an assistant a clear role and clear limits.",
    count: product.counts.agents,
    previewTab: "agents",
  },
  {
    key: "workbooks",
    title: "Excel business workbooks",
    description:
      "Editable spreadsheets for organising the information your workflows depend on.",
    benefit: "Keep business data in one structured place.",
    count: product.counts.workbooks,
    previewTab: "workbooks",
  },
  {
    key: "bonuses",
    title: "Bonus resources",
    description:
      "Ten bonus resources: nine original companion resources, including the six Excel workbooks above, plus an n8n Starter Automation Pack of 10 manual-trigger starter workflows. Each one is listed below.",
    benefit: "Extra tools to put the method into practice.",
    count: product.counts.bonuses,
    previewTab: "implementation",
  },
];

/**
 * Chapters. Titles, descriptions and outcomes stay null/empty until the owner
 * supplies the approved table of contents. Do not invent them.
 */
export const chapters: Chapter[] = Array.from({ length: product.counts.chapters.value }, (_, i) => ({
  number: i + 1,
  title: assets.chapters.find((c) => c.number === i + 1)?.title ?? null,
  description: assets.chapters.find((c) => c.number === i + 1)?.description ?? null,
  page: assets.chapters.find((c) => c.number === i + 1)?.page ?? null,
  outcomes: [],
  relatedResources: [],
}));

/** Actual interior previews, discovered at build time from public/product/previews/. */
const previewsFor = (tab: PreviewTabKey): PreviewAsset[] =>
  previewImages.filter((p) => p.tab === tab).map(({ src, alt, width, height }) => ({ src, alt, width, height }));

/** Tabs without approved assets are hidden once any real preview exists (no empty tabs). */
export const previewTabs: PreviewTab[] = (
  [
    { key: "ebook", label: "eBook pages", assets: previewsFor("ebook") },
    { key: "workflows", label: "Workflow maps", assets: previewsFor("workflows") },
    { key: "workbooks", label: "Excel workbooks", assets: previewsFor("workbooks") },
    { key: "prompts", label: "AI prompts", assets: previewsFor("prompts") },
    { key: "agents", label: "Agent configurations", assets: previewsFor("agents") },
    { key: "implementation", label: "Implementation resources", assets: previewsFor("implementation") },
  ] satisfies PreviewTab[]
).filter((t, _, all) => t.assets.length > 0 || all.every((x) => x.assets.length === 0));

/** The ten bonus resources, from the approved manifest (v1.1). Empty until imported. */
export const bonusItems: { id?: string | null; title: string; description: string | null; format?: string | null }[] = assets.bonuses;

/** One bonus resource by its manifest id (e.g. "BR-010"), or null if the manifest lacks it. */
export const bonusById = (id: string) => bonusItems.find((b) => b.id === id) ?? null;
