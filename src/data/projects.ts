// Order, labels and the home-page one-liner of each project. Strongest first, the R&D study last (the research says: best first, a weak piece next to a strong one raises doubts).
// `published: false` hides a project from the home page, the sitemap and its own page until a rights question in the handoff (D2, D10) is settled.
export interface ProjectMeta {
  slug: string;
  published: boolean;
  tags: string[]; // the role it shows, plain words
  label?: string; // e.g. R&D
}

export const projects: ProjectMeta[] = [
  { slug: "cliff-hangers", published: true, tags: ["HDA toolset", "Rigging", "Karma"] },
  { slug: "frozen-mist", published: true, tags: ["Pyro and FLIP", "Camera rig", "Karma"] },
  { slug: "lookdev-911", published: true, tags: ["Lookdev", "Arnold", "Pipeline analysis"] },
  { slug: "hot-air-balloon", published: true, tags: ["Vellum rig", "Pilot controls"], label: "R&D" },
];
