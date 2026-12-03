import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents / partialPrefetching (enabled by the scaffold) are off on purpose.
  // See docs/DECISIONS.md: we use route-level ISR (`revalidate`) per the spec.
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
