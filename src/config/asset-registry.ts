/**
 * Typed access to the image registry generated at build time by
 * scripts/generate-asset-registry.mjs from the files in public/product and public/samples.
 * Missing or invalid images are simply absent: callers render nothing in their place.
 */
import registry from "./asset-registry.json";

export type SlotKey =
  | "ebookCover"
  | "heroBundle"
  | "completeBundle"
  | "excelWorkbooks"
  | "promptVault"
  | "agentTemplates"
  | "workflowLibrary"
  | "n8nStarterPack"
  | "ebookInterior"
  | "freeSample"
  | "heroBackground";

export interface SlotImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Short caption under the image (what it is, and what it isn't). */
  caption: string | null;
  /** Marketing mockup or graphic rather than an actual page. */
  illustrative: boolean;
  /** Text-heavy graphic: show a "View full size" link. */
  zoom: boolean;
  /** Background only: rendered with empty alt text. */
  decorative: boolean;
  section: string;
}

export interface PreviewImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  tab: "ebook" | "workbooks" | "prompts" | "workflows" | "agents" | "implementation";
}

interface Registry {
  slots: Record<SlotKey, SlotImage | null>;
  previews: PreviewImage[];
  sample: { file: string; pages: number | null; bytes: number } | null;
  localPatterns: { pathname: string; search: string }[];
}

const data = registry as unknown as Registry;

/** The approved image for a slot, or null when the owner hasn't added it (or it failed validation). */
export function slotImage(key: SlotKey): SlotImage | null {
  return data.slots?.[key] ?? null;
}

export const previewImages: PreviewImage[] = data.previews ?? [];
export const sampleFile = data.sample;
export const imageLocalPatterns = data.localPatterns ?? [];
