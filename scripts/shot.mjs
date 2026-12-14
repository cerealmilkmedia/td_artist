// node scripts/shot.mjs <base url> <width> <outdir> [paths...]   full-page screenshots; with REDUCED=1 as a visitor who asked for less motion
import puppeteer from "puppeteer-core";
import fs from "node:fs";
const [base, w = "1440", out = "shots", ...paths] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: +w, height: 900, deviceScaleFactor: 1, isMobile: +w < 700, hasTouch: +w < 700 });
if (process.env.REDUCED) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
page.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log("console." + m.type(), m.text().slice(0, 200)));
page.on("pageerror", (e) => console.log("pageerror", String(e).slice(0, 200)));
for (const p of paths.length ? paths : ["/"]) {
  await page.goto(base + p, { waitUntil: "networkidle0", timeout: 60000 });
  // reveal animations are scroll-triggered: scroll through once so every block has appeared
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo(0, 0); });
  await new Promise((r) => setTimeout(r, 600));
  const name = (p === "/" ? "home" : p.replace(/\W+/g, "_")) + "_" + w + ".png";
  await page.screenshot({ path: `${out}/${name}`, fullPage: true });
  console.log("shot", name, await page.evaluate(() => document.body.scrollHeight));
}
await browser.close();
