// The handoff's page outlines are written for the web team. Before a point reaches a visitor, drop what is an instruction or an
// internal reference, and remove claim tags: the claims are shown in their own table with their status.
const INTERNAL = /\b[A-Z]{2}-\d{2}\b|\b(owner|team|handoff|disclaimer|do not quote|G\d+|D\d+|DNC-\d+)\b|(?:^|\s)(State|Keep|Use|Give|Do not|Say|One line)\b|captions\.txt/;
// Sections that are about the cost of making the work (render hours, failed first tries, test results, notes for the web team): not shown.
export const HIDDEN_SECTIONS = new Set(["toy", "render", "notes", "brief", "problems", "cost", "measured", "wrong", "made"]);
// Pictures with render hours, test counts or review notes drawn into them. They stay in the case-study folders; the site does not show them.
export const HIDDEN_ASSETS = new Set(["cliff-hangers/12_pipeline", "lookdev-911/08_pipeline"]);
// Points that carry render times, hours, tests, estimates or failures, wherever they sit.
const COST = /\brender(?:ed|ing)? (?:time|cost)|\b\d[\d.,]*\s*(?:h|hours?|min|minutes?)\b[^.]*\b(?:render|clock|took)|\btook \d|\btests?\b|\bestimate[sd]?\b|\bstalled\b|\bwent wrong\b|\bfailed\b|\brejected\b|\bwrong\b|\bunused\b|\bnot used\b|\bmissed\b/i;
const TAGS = /\s*\[[A-Z]{2}-\d+(?:,\s*[A-Z]{2}-\d+)*\]/g;

export function cleanPoint(p: string): string | null {
  const t = p.replace(TAGS, "").trim();
  if (!t || INTERNAL.test(t) || COST.test(t)) return null;
  return t;
}

export const cleanPoints = (ps: string[]) => ps.map(cleanPoint).filter((x): x is string => x !== null);

/** the handoff is written about the artist; the site speaks as the artist */
export const voice = (t: string) => t.replace(/the owner['’]s/gi, (m) => (m[0] === "T" ? "My" : "my"));
/** "Scene saved 24 Mar 2026; ...; case study 2026-12-13 to 2026-12-14." -> the work's dates only */
export const workDates = (t: string) => {
  const d = t.split(/;\s*case study/)[0].replace(/\.$/, "");
  return d.length <= 70 && !/not in|documents/i.test(d) ? d : "";
};

/** a picture's caption without the sentences about tests, logs, render time or failures */
export function cleanCaption(c: string): string {
  // split at ". " before a capital, so "0.18" and "Mar. 2026" stay whole
  return c.split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((x) => x.trim())
    .filter((x) => x && !COST.test(x) && !INTERNAL.test(x) && !/(logs?|code)/i.test(x))
    .join(" ");
}
