import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // a stray package-lock.json in the home directory made Next guess the wrong root
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
