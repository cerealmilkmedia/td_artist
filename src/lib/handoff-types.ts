// Types for case_studies.json (schema "case-studies-handoff/1").
// Written by hand. `python build_handoff.py check` compares the JSON key by key (a key not declared here, or a key declared without a `?` that is missing,
// fails it) and, when `tsc` is on the PATH, compiles the JSON against these types (`tsc --strict`, the data written as a `satisfies Handoff` literal).
// Every path in the file is relative to the project root, the folder that holds cliffhanger/, frozenmist/, balloon/ and lookdev911/.

export type Status = "measured" | "documented" | "sourced" | "estimate" | "choice";

export interface Handoff {
  schema: "case-studies-handoff/1";
  prepared: string; // ISO date
  root_note: string;
  how_to_use: string[];
  status_key: { status: Status; meaning: string }[];
  global_rules: GlobalRule[];
  media_spec: { topic: string; text: string }[];
  owner_decisions: { id: string; text: string }[]; // ids D1, D2, ...
  rights: RightsRow[];
  case_studies: CaseStudy[];
  totals: { lightest_bytes: number; everything_bytes: number; site_assets: number };
}

export interface GlobalRule {
  id: string; // G1, G2, ...
  rule: string;
  why: string;
  kind: "required" | "recommended";
}

export interface RightsRow {
  case: string;
  element: string;
  known: string;
  unknown: string;
  action: string;
}

export interface CaseStudy {
  slug: string; // use as the URL segment
  title: string;
  kind: string;
  status: string;
  owner_checks: string;
  seo_title: string; // 60 characters or fewer
  seo_description: string; // 160 characters or fewer
  dates: string;
  disclaimer: string; // word for word, next to every picture and clip
  pitch_short: string;
  pitch: string;
  made_with: string;
  folder: string;
  captions_file: string;
  main_doc: string | null;
  page_sections: PageSection[];
  assets: Asset[];
  site_files: SiteFile[];
  claims: Claim[];
  do_not_claim: { id: string; text: string }[]; // ids DNC-1, ...
  estimates_and_choices: string[];
  open_items: string[];
  how_made: string;
  sources: { path: string; what: string }[];
  captions_header: string;
  captions_tail: string | null;
  payload: Payload;
  film_web_commands: string[] | null;
}

export interface PageSection {
  id: string;
  title: string;
  purpose: string;
  points: string[]; // may carry claim tags in square brackets, e.g. [CH-01]
  refs: string[]; // the tags found in `points`, sorted
  assets: string[]; // asset ids, in the order to show them
}

export interface Asset {
  id: string;
  group: string; // an asset and its variants share a group
  role: "primary";
  path: string;
  kind: "video" | "image" | "file";
  bytes: number;
  title: string;
  caption: string | null;
  alt: string | null;
  note: string | null;
  for_site: boolean; // false: for the owner (contact sheets), not for the page
  variants: Variant[];
  files_lines: string[];
  proposed_text?: boolean; // the caption and alt were written for this handoff, the owner has not seen them
  asset_role?: string;
  payload_exclude?: boolean; // a film master that needs a web transcode; not counted in the page weight
  missing?: boolean;
  // images
  format?: string;
  // pictures and clips
  width?: number;
  height?: number;
  // clips
  fps?: number;
  frames?: number | null;
  duration_s?: number;
  codec?: string;
  pix_fmt?: string;
  color_space?: string | null;
  color_primaries?: string | null;
  color_transfer?: string | null;
  audio?: string | null; // audio codec, or null for no sound
}

export interface Variant {
  role: string; // webp, 720p, poster, poster_webp, before, after, dark, before_webp, after_webp, dark_webp, extra, other
  path: string;
  kind: "video" | "image" | "file";
  bytes: number;
  missing?: boolean;
  format?: string;
  width?: number;
  height?: number;
  fps?: number;
  frames?: number | null;
  duration_s?: number;
  codec?: string;
  pix_fmt?: string;
  color_space?: string | null;
  color_primaries?: string | null;
  color_transfer?: string | null;
  audio?: string | null;
}

// What a page loads: one picture (the WebP copy where there is one), or one clip (the lightest MP4) and its poster.
export interface SiteFile {
  asset: string;
  use: "picture" | "clip" | "poster";
  path: string;
  bytes: number;
}

export interface Claim {
  id: string; // CH-01, FM-01, BA-01 ...
  claim: string;
  value: string;
  status: Status;
  source: string;
  as_of: string | null;
  note: string | null;
}

export interface Payload {
  site_assets: number;
  lightest_bytes: number;
  everything_bytes: number;
  masters_not_counted_bytes: number;
  images: number;
  videos: number;
}
