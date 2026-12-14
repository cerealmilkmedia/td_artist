// resume.md (kept locally, not in the repo) -> public/Darrell_Robinson_Resume.pdf, printed by Chrome.   node scripts/make-resume.mjs
import fs from "node:fs";
import puppeteer from "puppeteer-core";

const md = fs.readFileSync("resume.md", "utf8").replace(/\r\n/g, "\n").split(/\n---\n/)[0]; // the notes after the rule are not part of the résumé
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (t) => esc(t)
  .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>")
  .replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1">$1</a>')
  .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');
let html = "", list = false;
const close = () => { if (list) { html += "</ul>"; list = false; } };
for (const raw of md.split("\n")) {
  const l = raw.trimEnd();
  if (!l.trim()) { close(); continue; }
  if (l.startsWith("# ")) { close(); html += `<h1>${inline(l.slice(2))}</h1>`; }
  else if (l.startsWith("## ")) { close(); html += `<h2>${inline(l.slice(3))}</h2>`; }
  else if (l.startsWith("### ")) { close(); html += `<h3>${inline(l.slice(4))}</h3>`; }
  else if (l.startsWith("- ")) { if (!list) { html += "<ul>"; list = true; } html += `<li>${inline(l.slice(2))}</li>`; }
  else { close(); html += `<p>${inline(l)}</p>`; }
}
close();
const css = `
@page { size: Letter; margin: 0.55in 0.65in; }
html { background: #fff; } body { font: 9.6pt/1.38 "Segoe UI", Arial, sans-serif; color: #1a1a1a; }
h1 { font-size: 22pt; margin: 0 0 1pt; letter-spacing: -0.3pt; }
h1 + p { margin: 0 0 1pt; font-size: 8.8pt; letter-spacing: .4pt; color: #333; }
h2 { font-size: 10pt; text-transform: uppercase; letter-spacing: 1.2pt; border-bottom: 1px solid #999; padding-bottom: 2pt; margin: 11pt 0 5pt; }
h3 { font-size: 10.4pt; margin: 8pt 0 2pt; break-after: avoid; }
p { margin: 0 0 4pt; } ul { margin: 2pt 0 3pt; padding-left: 14pt; } li { margin: 0 0 2pt; }
a { color: #0b4ea2; text-decoration: none; } li, h3 { break-inside: avoid; }`;
const page = `<!doctype html><meta charset="utf-8"><title>Darrell Robinson: résumé</title><style>${css}</style>${html}`;
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", args: ["--no-sandbox"] });
const p = await browser.newPage();
await p.setContent(page, { waitUntil: "load" });
if (/check before|not part of the r/i.test(html)) throw new Error("the checklist is in the résumé");
await p.pdf({ path: "public/Darrell_Robinson_Resume.pdf", preferCSSPageSize: true, printBackground: true });
await browser.close();
console.log("wrote public/Darrell_Robinson_Resume.pdf");
