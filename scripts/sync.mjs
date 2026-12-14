// Copies the case-study data and the site files out of the handoff into this project.
//   src/data/handoff.json   the handoff JSON, trimmed to what the site shows
//   public/work/<path>      every file the handoff lists in `site_files` (same path as in the handoff)
// Files over MAX_MB are not copied (a master that needs a web transcode first); they are listed in src/data/skipped.json
// so the pages can show a poster and say the film is not on the web yet.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

// HOUDINI_ROOT: the folder that holds case_studies_handoff/ and the case-study folders. Not set (a host, a fresh clone): the committed copy is used.
const ROOT = process.env.HOUDINI_ROOT ?? "";
const HANDOFF = path.join(ROOT, "case_studies_handoff", "case_studies.json");
const MAX_MB = Number(process.env.MAX_MB ?? 25);
const here = path.resolve(import.meta.dirname, "..");

// On a host (Vercel) the handoff folder does not exist: the committed copy in src/data and public/work is used as it is.
if (!ROOT || !fs.existsSync(HANDOFF)) { console.log("sync: handoff not found, using the committed copy"); process.exit(0); }
const data = JSON.parse(fs.readFileSync(HANDOFF, "utf8"));
const { cleanPoints, cleanCaption, HIDDEN_SECTIONS, HIDDEN_ASSETS } = await import("../src/lib/copy.ts");
fs.rmSync(path.join(here, "public", "work"), { recursive: true, force: true }); // start clean: nothing stale stays in the repo
const WEB_COPY_CLIPS = new Set(["lookdev911/case_study/01_lookdev_911_final.mp4", "lookdev911/case_study/03_breakdown_layers.mp4", "cliffhanger/case_study/01_final_film_720p.mp4", "cliffhanger/case_study/05_builder_at_work_720p.mp4", "cliffhanger/case_study/05b_builder_window.mp4", "cliffhanger/case_study/09_car_rig_in_action_720p.mp4", "cliffhanger/case_study/09b_car_rig_window.mp4", "balloon/case_study/01_balloon_trip.mp4", "frozenmist/case_study/07_houdini_playback_1080p.mp4"]);
const MAX_W = 1400;
function shrink(from, to) {
  const head = fs.readFileSync(from).subarray(0, 40);
  const w = head.toString("latin1", 12, 16) === "VP8X" ? 1 + head.readUIntLE(24, 3) : head.toString("latin1", 12, 16) === "VP8L" ? 1 + (head.readUInt32LE(21) & 0x3fff) : head.readUInt16LE(26) & 0x3fff;
  if (w <= MAX_W) { fs.copyFileSync(from, to); return; }
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", from, "-vf", `scale=${MAX_W}:-2:flags=lanczos`, "-c:v", "libwebp", "-quality", "80", to]);
}
const skipped = [];
let copied = 0;
let bytes = 0;
for (const c of data.case_studies) {
  for (const f of c.site_files) {
    if (HIDDEN_ASSETS.has(`${c.slug}/${f.asset}`) || WEB_COPY_CLIPS.has(f.path)) continue; // heavy clips are replaced by lighter copies in public/web
    const from = path.join(ROOT, f.path);
    const to = path.join(here, "public", "work", f.path);
    if (!fs.existsSync(from)) throw new Error(`site file missing: ${f.path}`);
    const size = fs.statSync(from).size;
    if (size > MAX_MB * 1024 * 1024) { skipped.push({ path: f.path, bytes: size }); continue; }
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (f.path.endsWith(".webp")) { shrink(from, to); } // pictures wider than MAX_W are scaled down; the originals stay where they are
    else if (!fs.existsSync(to) || fs.statSync(to).size !== size) { fs.copyFileSync(from, to); }
    copied++; bytes += size;
  }
}
// The repo gets only what the pages show: no claims register, rights notes, estimates, working notes or file paths of the work folders.
const keep = (c) => ({
  slug: c.slug, title: c.title, seo_title: c.seo_title, seo_description: c.seo_description,
  dates: c.dates, disclaimer: c.disclaimer, pitch_short: c.pitch_short, made_with: c.made_with,
  page_sections: c.page_sections.filter((s) => !HIDDEN_SECTIONS.has(s.id)).map((s) => ({ id: s.id, title: s.title, points: cleanPoints(s.points), assets: s.assets.filter((id) => !HIDDEN_ASSETS.has(`${c.slug}/${id}`)) })),
  assets: c.assets.filter((a) => a.for_site && !HIDDEN_ASSETS.has(`${c.slug}/${a.id}`)).map((a) => ({
    id: a.id, kind: a.kind, title: a.title, alt: a.alt, caption: a.caption ? cleanCaption(a.caption) : null, audio: a.audio, width: a.width, height: a.height })),
  site_files: c.site_files.filter((f) => !HIDDEN_ASSETS.has(`${c.slug}/${f.asset}`)),
});
fs.mkdirSync(path.join(here, "src", "data"), { recursive: true });
// the handoff speaks about "the owner"; the site speaks as the artist
const asArtist = (k, v) => (typeof v === "string" ? v.replace(/the owner['’]s/g, "my").replace(/The owner['’]s/g, "My") : v);
fs.writeFileSync(path.join(here, "src", "data", "handoff.json"), JSON.stringify({ prepared: data.prepared, case_studies: data.case_studies.map(keep) }, asArtist));
fs.writeFileSync(path.join(here, "src", "data", "skipped.json"), JSON.stringify(skipped, null, 1));
console.log(`sync: ${copied} files, ${(bytes / 1048576).toFixed(1)} MB copied; ${skipped.length} over ${MAX_MB} MB skipped`);
