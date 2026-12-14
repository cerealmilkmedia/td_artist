import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return ["", "/about", ...projects.filter((p) => p.published).map((p) => `/work/${p.slug}`)].map((u) => ({ url: base + u }));
}
