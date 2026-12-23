import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/layout/store-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PrelaunchBar } from "@/components/layout/prelaunch-bar";
import { Tracking } from "@/components/analytics/tracking";
import { getLaunchMode, isIndexable, isLaunchListOpen, siteUrl } from "@/lib/launch";
import { brand } from "@/config/site";
import { product } from "@/config/product";

const seoDescription =
  process.env.NEXT_PUBLIC_SEO_DESCRIPTION ||
  "Discover practical AI business automation with a step-by-step implementation guide, reusable prompts, workflows and editable business resources published by ProdX Digital.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: process.env.NEXT_PUBLIC_SEO_TITLE || `${product.name} | ${brand.publisher}`,
    template: `%s | ${brand.siteName}`,
  },
  description: seoDescription,
  applicationName: brand.siteName,
  openGraph: {
    type: "website",
    siteName: brand.siteName,
    title: product.name,
    description: seoDescription,
  },
  twitter: { card: "summary_large_image", title: product.name, description: seoDescription },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
  robots: isIndexable() ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  themeColor: "#151412",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const mode = getLaunchMode();
  return (
    <html lang="en" className="h-full">
      <head>
        {/* Preload the two fonts used above the fold so hero text renders in its final face sooner. */}
        <link rel="preload" href="/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="flex min-h-full flex-col">
        <StoreProvider mode={mode} launchListOpen={isLaunchListOpen()}>
          {mode === "prelaunch" && <PrelaunchBar />}
          <Header />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
        </StoreProvider>
        <Tracking />
      </body>
    </html>
  );
}
