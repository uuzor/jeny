import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output for lean self-hosted/E2B runs (server.js + minimal deps).
  // Vercel ignores this and builds normally.
  output: "standalone",
  // pg must stay a plain require("pg") — Turbopack's hashed async external
  // breaks in standalone output (ERR_MODULE_NOT_FOUND at runtime).
  serverExternalPackages: ["pg"],
  experimental: {
    agentFeedback: true,
  },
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
