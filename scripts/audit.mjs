// axe-core accessibility + load cost on a production server, desktop and phone.   node scripts/audit.mjs [http://localhost:3100]
import { createRequire } from "node:module";
import puppeteer from "puppeteer-core";
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const BASE = process.argv[2] ?? "http://localhost:3100";
const PAGES = ["/", "/about", "/work/cliff-hangers", "/work/frozen-mist", "/work/lookdev-911", "/work/hot-air-balloon"];
const CASES = [{ name: "desktop", w: 1440, h: 900, dsf: 1 }, { name: "phone", w: 390, h: 844, dsf: 2 }];
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", args: ["--no-sandbox"] });
for (const c of CASES) for (const p of PAGES) {
  const page = await (await browser.createBrowserContext()).newPage();
  await page.setViewport({ width: c.w, height: c.h, deviceScaleFactor: c.dsf, isMobile: c.w < 700, hasTouch: c.w < 700 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  let bytes = 0;
  const cdp = await page.createCDPSession(); await cdp.send("Network.enable");
  cdp.on("Network.loadingFinished", (e) => (bytes += e.encodedDataLength));
  await page.evaluateOnNewDocument(() => { window.__m = { cls: 0, lcp: 0 }; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: "layout-shift", buffered: true }); new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true }); });
  await page.goto(BASE + p, { waitUntil: "networkidle0", timeout: 60000 });
  await page.addScriptTag({ path: axePath });
  const r = await page.evaluate(async () => { const a = await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "best-practice"] }); return { v: a.violations.map((x) => `${x.id} (${x.impact}) x${x.nodes.length}: ${x.nodes[0].target.join(" ")}`), m: window.__m }; });
  console.log(`${c.name.padEnd(7)} ${p.padEnd(22)} ${(bytes / 1024).toFixed(0).padStart(6)} KB  LCP ${r.m.lcp.toFixed(0)} ms  CLS ${r.m.cls.toFixed(3)}  axe ${r.v.length ? "\n    " + r.v.join("\n    ") : "clean"}`);
}
await browser.close();
