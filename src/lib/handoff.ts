import raw from "@/data/handoff.json";
import type { Asset, CaseStudy, Claim, PageSection, SiteFile } from "@/lib/handoff-types";

// The JSON is written by scripts/sync.mjs from the handoff; the types are the handoff's own.
type Site = Pick<CaseStudy, "slug" | "title" | "kind" | "status" | "seo_title" | "seo_description" | "dates" | "disclaimer" | "pitch_short" | "pitch" | "made_with" | "page_sections" | "assets" | "site_files">;
const data = raw as unknown as { prepared: string; case_studies: Site[] };

export type { Asset, Claim, PageSection, SiteFile };
export const allCaseStudies = data.case_studies;

export function getCaseStudy(slug: string): Site {
  const c = data.case_studies.find((x) => x.slug === slug);
  if (!c) throw new Error(`no case study ${slug}`);
  return c;
}

/** public URL of a file the handoff lists (sync.mjs puts it under /work/<same path>) */
export const workUrl = (p: string) => `/work/${p}`;

/** web copies made for this site (public/web/), for films whose handoff files are masters too heavy for a page */
const WEB_COPIES: Record<string, { clip: string; poster?: string }> = {
  "cliff-hangers/01_final_film": { clip: "/web/01_final_film_720p.mp4" },
  "cliff-hangers/05_builder_at_work": { clip: "/web/05_builder_at_work_720p.mp4" },
  "cliff-hangers/05b_builder_window": { clip: "/web/05b_builder_window.mp4", poster: "/web/05b_builder_window_poster.webp" },
  "cliff-hangers/09_car_rig_in_action": { clip: "/web/09_car_rig_in_action_720p.mp4" },
  "cliff-hangers/09b_car_rig_window": { clip: "/web/09b_car_rig_window.mp4", poster: "/web/09b_car_rig_window_poster.webp" },
  "hot-air-balloon/01_balloon_trip": { clip: "/web/01_balloon_trip.mp4" },
  "frozen-mist/07_houdini_playback": { clip: "/web/07_houdini_playback_1080p.mp4" },
  "frozen-mist/film_720x1280": { clip: "/web/frozen_mist_web.mp4", poster: "/web/frozen_mist_poster.webp" },
  "lookdev-911/01_lookdev_911_final": { clip: "/web/lookdev_01_lookdev_911_final.mp4", poster: "/work/lookdev911/case_study/01_lookdev_911_final_poster.webp" },
  "lookdev-911/03_breakdown_layers": { clip: "/web/lookdev_03_breakdown_layers.mp4", poster: "/work/lookdev911/case_study/03_breakdown_layers_poster.webp" },
};

export interface Media {
  asset: Pick<Asset, "id" | "title" | "alt" | "caption" | "audio">; // nothing else of the handoff's notes is sent to the page
  picture?: string; // a picture, the WebP copy where there is one
  clip?: string; // the lightest MP4
  poster?: string;
  width?: number;
  height?: number;
}

/** what the page loads for an asset: one picture, or one clip with its poster (nothing for a master without a web copy) */
export function mediaFor(c: Site, id: string): Media | null {
  const full = c.assets.find((a) => a.id === id);
  if (!full) return null;
  const asset = { id: full.id, title: full.title, alt: full.alt, caption: full.caption, audio: full.audio };
  const { width, height } = full;
  const f = c.site_files.filter((s) => s.asset === id);
  const pick = (use: SiteFile["use"]) => f.find((s) => s.use === use)?.path;
  const picture = pick("picture");
  const clip = pick("clip");
  const poster = pick("poster");
  const web = WEB_COPIES[`${c.slug}/${id}`];
  if (web) return { asset, clip: web.clip, poster: web.poster ? web.poster : poster && workUrl(poster), width, height };
  return { asset, picture: picture && workUrl(picture), clip: clip && workUrl(clip), poster: poster && workUrl(poster), width, height };
}

/** claims a visitor may read as fact: estimates and choices are shown labelled, never as measurements */
export const statusLabel: Record<Claim["status"], string> = {
  measured: "Measured",
  documented: "Documented",
  sourced: "Sourced",
  estimate: "Estimate",
  choice: "Design choice",
};

/** first sentence of a text, for cards */
export function firstSentence(t: string): string {
  const m = t.match(/^.*?[.!?](?=\s|$)/);
  return m ? m[0] : t;
}
