import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/launch";

const paths = ["/", "/details", "/sample", "/support", "/about", "/privacy", "/terms", "/refund-policy", "/license"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return paths.map((p) => ({ url: `${base}${p === "/" ? "" : p}`, changeFrequency: "weekly", priority: p === "/" ? 1 : 0.6 }));
}
