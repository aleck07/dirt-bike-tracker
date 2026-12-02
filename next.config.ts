import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Without this, pages opened on 127.0.0.1 never hydrate in dev
  allowedDevOrigins: ['127.0.0.1'],
  cacheComponents: true,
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
