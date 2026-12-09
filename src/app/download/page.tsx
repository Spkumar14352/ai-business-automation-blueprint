import type { Metadata } from "next";
import { DownloadClaim } from "@/components/checkout/download-claim";

export const metadata: Metadata = { title: "Download", robots: { index: false }, referrer: "no-referrer" };

export default function DownloadPage() {
  return <DownloadClaim />;
}
