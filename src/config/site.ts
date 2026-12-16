/**
 * Brand, author, support and policy configuration.
 *
 * Fields set to null are not shown on the site. Fill them only with
 * owner-supplied, verifiable information. Never invent contact details,
 * credentials or social profiles.
 */

export const brand = {
  /** Name of this dedicated single-product site (titles, Open Graph, policies). */
  siteName: "AI Business Automation Blueprint",
  /** Parent storefront brand (prodxstore.com, reserved for the future multi-product store). */
  store: "ProdXStore",
  publisher: "ProdX Digital",
  statement: "Built in India. Designed for businesses worldwide.",
  positioning: "Practical AI implementation resources for modern businesses.",
  about:
    "ProdX Digital creates practical and accessible digital resources that help entrepreneurs and businesses adopt technology with confidence.",
  productFocus:
    "The AI Business Automation Blueprint focuses on actionable implementation rather than AI theory alone.",
} as const;

export const author = {
  name: null as string | null,
  photo: null as string | null, // path under /public
  bio: null as string | null,
  experience: null as string | null,
  linkedin: null as string | null,
};

/** Public support address. Read from env so it can differ per environment. */
export const support = {
  email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || null,
};

/**
 * Where buyers get help with an order: the configured support address, else the address the
 * central ProdXStore checkout publishes and puts in every order email (it can resend links).
 */
export const orderHelpEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "prodxstoresupport@gmail.com";

/** Social links. Add only real profiles owned by ProdX Digital. */
export const social: { label: string; href: string }[] = [];

/**
 * Owner-approved commercial policies. While a value is null, the related FAQ
 * answer and policy page say the policy is being finalised.
 */
export const policies = {
  /** Short refund summary, e.g. "7-day refund on request". */
  refundSummary: null as string | null,
  /** What future updates the purchase includes. */
  updatesSummary: null as string | null,
  /** Licence summary, e.g. "Use in your own business; no redistribution." */
  licenceSummary: null as string | null,
  /** Set true for each policy page after legal review. */
  approved: {
    privacy: false,
    terms: false,
    refund: false,
    licence: false,
  },
  lastUpdated: null as string | null,
};

/**
 * Configurable values for the DRAFT refund policy. null renders as a visible
 * "[to be confirmed]" marker. Nothing here is a commitment until
 * policies.approved.refund is true.
 */
export const refundDraft = {
  /** Days after purchase within which issues should be reported. */
  reportWindowDays: null as number | null,
  /** Business days to resolve a delivery problem before a refund is offered. */
  resolveWithinBusinessDays: null as number | null,
  /** Typical days for a refund to reach the original payment method (provider-dependent). */
  refundProcessingDays: null as number | null,
  /** Jurisdiction governing consumer rights statements. */
  jurisdiction: "India" as string | null,
};
