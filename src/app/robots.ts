import type { MetadataRoute } from "next";
import { isIndexable, siteUrl } from "@/lib/launch";

export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/checkout", "/payment/", "/download", "/order-recovery"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
