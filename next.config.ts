import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Single-product site: the old catalogue URLs from the shared storefront point here.
  async redirects() {
    return [
      { source: "/products", destination: "/", permanent: true },
      { source: "/products/ai-business-automation-blueprint", destination: "/details", permanent: true },
    ];
  },
  cacheComponents: true,
  // 90 keeps small text in interior page previews readable.
  images: { qualities: [75, 90] },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
