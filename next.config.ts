import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev only: hosts besides localhost that may load dev resources. Without this,
  // pages opened on that host never hydrate, so buttons and forms do nothing.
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
