import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the films and pictures only change when the site is redeployed: let browsers keep them for a week instead of re-checking every visit
  async headers() {
    const cache = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }];
    return [{ source: "/work/:path*", headers: cache }, { source: "/web/:path*", headers: cache }, { source: "/Darrell_Robinson_Resume.pdf", headers: [{ key: "Cache-Control", value: "public, max-age=3600" }] }];
  },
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
