import { policies, support } from "./site";
import { regions } from "./pricing";

const pending = "This policy is being finalised and will be published before launch.";

/** FAQ answers. Policy-dependent answers read from owner-approved settings in site.ts. */
export function faqItems() {
  return [
    { q: "What is The AI Business Automation Blueprint?", a: "A practical guide and implementation toolkit. It combines an 87-page, 14-chapter premium eBook with 50 copy-ready AI prompts, 10 AI agent configuration templates, 20 automation workflow specifications and 10 bonus resources (including 6 Excel workbooks and an n8n Starter Automation Pack), so you can apply AI to everyday business tasks." },
    { q: "Is coding knowledge required?", a: "No. The Blueprint is written for non-technical business owners and uses tools you operate through ordinary interfaces." },
    { q: "Is this suitable for beginners?", a: "Yes. It starts from the basics and explains each step in plain language." },
    { q: "Which AI tools will I need?", a: "The Blueprint helps you choose tools that suit your tasks. Many common AI assistants offer free tiers that you can start with. The final product lists the specific tools its workflows refer to." },
    { q: "Are paid AI subscriptions mandatory?", a: "Third-party subscriptions are not included in the price. Some workflows may work better with paid plans of third-party tools, which you would buy separately if you choose to." },
    { q: "What files are included?", a: "One ZIP download (package revision 1.1) containing the 87-page PDF eBook, the 50 AI prompts, 10 agent configuration templates, 20 automation workflow specifications and 10 bonus resources, including 6 Excel workbooks and an n8n Starter Automation Pack, plus a Start Here guide and the customer usage licence. Files are PDF, XLSX, Markdown, TXT and JSON." },
    { q: "What is the n8n Starter Automation Pack?", a: "Ten n8n-format starter workflows with setup guides, sample inputs and expected outputs. They use manual triggers and synthetic sample data for local processing and draft preparation. They don't include live connections or preconfigured AI API calls. Their logic has passed local checks; testing inside n8n itself is still pending." },
    { q: "What isn't included?", a: "Software subscriptions, deployed agents, live integrations and implementation services are not included. The agent configurations and workflow specifications are templates you set up yourself. Examples are illustrative; results and costs are not guaranteed." },
    { q: "What software do I need for the Excel workbooks?", a: "Microsoft Excel, or a compatible spreadsheet app that can open .xlsx files. Compatibility details will be confirmed with the final files." },
    { q: "Can I use the resources outside India?", a: `Yes. The product is in English and designed for businesses worldwide. International customers pay ${regions.intl.currency} through ${regions.intl.providerLabel}.` },
    { q: "How do I receive the product?", a: `It's a digital download. Indian purchases via ${regions.in.providerLabel} are delivered by email as a private download link that expires after a set time and can be re-sent from the order recovery page; international purchases via ${regions.intl.providerLabel} are delivered by ${regions.intl.providerLabel}. The product isn't on sale yet.` },
    { q: "Can I use these resources for my business?", a: policies.licenceSummary ?? `Licence terms are being finalised. ${pending}` },
    { q: "Can I redistribute or resell these files?", a: policies.licenceSummary ? `See the Product Licence. ${policies.licenceSummary}` : `Licence terms, including redistribution, are being finalised. ${pending}` },
    { q: "Are future updates included?", a: policies.updatesSummary ?? "The update policy hasn't been confirmed yet. It will be stated clearly before launch." },
    { q: "How can I contact support?", a: support.email ? `Email ${support.email} or use the contact form on the Support page.` : "Use the contact form on the Support page. A support email address will be published before launch." },
    { q: "What is the refund policy?", a: policies.refundSummary ?? `The refund policy for this product is being finalised. ${pending}` },
  ];
}
