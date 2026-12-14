// First-view weight of every page on a phone, and the whole page after scrolling. Fails when a first view is over the budget.
//   node scripts/budget.mjs [base url] [budget KB]     e.g. node scripts/budget.mjs http://localhost:3100 600
import puppeteer from "puppeteer-core";
const BASE = process.argv[2] ?? "http://localhost:3100";
const BUDGET = Number(process.argv[3] ?? 600) * 1000;
const PAGES = ["/", "/about", "/work/cliff-hangers", "/work/frozen-mist", "/work/lookdev-911", "/work/hot-air-balloon"];
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", args: ["--no-sandbox"] });
let failed = 0;
for (const w of [390, 1440]) for (const path of PAGES) {
  const page = await (await browser.createBrowserContext()).newPage();
  await page.setViewport({ width: w, height: 900, isMobile: w < 700, hasTouch: w < 700 });
  const cdp = await page.createCDPSession(); await cdp.send("Network.enable");
  let bytes = 0, media = 0; const types = new Map();
  cdp.on("Network.responseReceived", (e) => types.set(e.requestId, e.type));
  cdp.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; if (types.get(e.requestId) === "Media") media += e.encodedDataLength; });
  await page.goto(BASE + path, { waitUntil: "networkidle0", timeout: 90000 }); await new Promise((r) => setTimeout(r, 1500));
  const first = bytes;
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } });
  await new Promise((r) => setTimeout(r, 2000));
  const ok = first <= BUDGET && media === 0; if (!ok) failed++;
  console.log(`${ok ? "ok  " : "OVER"} ${String(w).padEnd(5)} ${path.padEnd(22)} first view ${(first / 1e3).toFixed(0).padStart(5)} KB   whole page ${(bytes / 1e3).toFixed(0).padStart(5)} KB   video before a tap ${(media / 1e3).toFixed(0)} KB`);
  await page.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
