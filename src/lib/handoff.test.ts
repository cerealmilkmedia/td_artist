import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { allCaseStudies, mediaFor } from "@/lib/handoff";
import { cleanPoint } from "@/lib/copy";
import { projects } from "@/data/projects";

const pub = (u: string) => path.join(import.meta.dirname, "..", "..", "public", u);

describe("handoff data on the site", () => {
  it("every project in projects.ts has a case study and vice versa", () => {
    expect(projects.map((p) => p.slug).sort()).toEqual(allCaseStudies.map((c) => c.slug).sort());
  });
  it("every file a page loads exists in public/", () => {
    for (const c of allCaseStudies) for (const sec of c.page_sections) for (const id of sec.assets) {
      const m = mediaFor(c, id);
      for (const u of [m?.picture, m?.clip, m?.poster]) if (u) expect(existsSync(pub(u.replace(/^\//, ""))), `${c.slug}/${id}: ${u}`).toBe(true);
    }
  });
  it("every picture and clip the pages show has alt text and a disclaimer", () => {
    for (const c of allCaseStudies) {
      expect(c.disclaimer.length).toBeGreaterThan(20);
      for (const s of c.page_sections) for (const id of s.assets) {
        const m = mediaFor(c, id);
        if (m && (m.picture || m.clip)) expect(m.asset.alt, `${c.slug}/${id}`).toBeTruthy();
      }
    }
  });
  it("internal references and claim tags never reach a visitor", () => {
    expect(cleanPoint("State the disclaimer next to it (G1).")).toBeNull();
    expect(cleanPoint("The film loops [LD-03].")).toBe("The film loops.");
    for (const c of allCaseStudies) for (const s of c.page_sections) for (const p of s.points) {
      const t = cleanPoint(p);
      if (t) expect(t).not.toMatch(/\b(G\d+|D\d+|DNC-\d+|[A-Z]{2}-\d{2})\b/);
    }
  });
});

describe("what a visitor never sees", () => {
  it("no section about cost, failures or tests, and no render-time or test wording in any shown point", async () => {
    const { cleanPoints, HIDDEN_SECTIONS } = await import("@/lib/copy");
    for (const c of allCaseStudies) for (const s of c.page_sections) {
      if (HIDDEN_SECTIONS.has(s.id)) continue;
      for (const p of cleanPoints(s.points)) expect(p, `${c.slug}/${s.id}`).not.toMatch(/\b(\d+(\.\d+)? ?(h|hours?|min)\b.*render|tests?|estimated?|stalled|failed|rejected)\b/i);
    }
  });
  it("pictures with render hours or test counts drawn in are not shown, and captions keep decimals whole", async () => {
    const { HIDDEN_ASSETS, cleanCaption } = await import("@/lib/copy");
    expect(HIDDEN_ASSETS.has("lookdev-911/08_pipeline")).toBe(true);
    expect(cleanCaption("A comp value of 0.18 is 46 of 255. It was fast.")).toBe("A comp value of 0.18 is 46 of 255. It was fast.");
  });
});
