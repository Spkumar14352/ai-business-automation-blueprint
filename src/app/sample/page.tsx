import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { product } from "@/config/product";
import { PageHeader } from "@/components/ui/page-header";
import { ButtonLink } from "@/components/ui/button";
import { InterestForm } from "@/components/landing/interest-form";

export const metadata: Metadata = { title: "Free sample", description: `Read a free sample of ${product.name}.`, alternates: { canonical: "/sample" } };

export default function SamplePage() {
  const file = product.sample.file;
  return (
    <>
      <PageHeader eyebrow="Free sample" title={<>Experience the Blueprint <em className="text-lime">before you buy.</em></>} intro="The sample is free to read and download. It contains selected pages only, never the paid files." />
      <div className="container-x py-14">
        {file ? (
          <>
            <div className="mb-6 flex flex-wrap gap-3"><ButtonLink href={file} download>Download PDF</ButtonLink></div>
            <iframe src={`${file}#view=FitH`} title={`${product.name} free sample`} className="h-[80vh] w-full rounded-card border border-line bg-card" />
          </>
        ) : (
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="grid min-h-80 place-items-center rounded-card border border-dashed border-line-2 bg-ink-2 p-10 text-center">
              <div>
                <FileText aria-hidden className="mx-auto size-7 text-faint" />
                <p className="mt-4 font-semibold">Sample PDF in final review</p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-muted">The approved sample will be viewable here in your browser and downloadable as a PDF.</p>
              </div>
            </div>
            <div className="rounded-card border border-line bg-card p-8">
              <h2 className="font-display text-3xl">Get notified when it&apos;s ready</h2>
              <div className="mt-6"><InterestForm source="sample" cta="Notify me" /></div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
