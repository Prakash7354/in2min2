// Turns Gemini's checked reply into the data the Nepali event pages read, word
// for word.  node scripts/i18n/import-kinds.mjs ne
import { readFileSync, writeFileSync } from "node:fs";

const lang = process.argv[2];
if (!lang) { console.error("Usage: node scripts/i18n/import-kinds.mjs ne"); process.exit(1); }
const at = (f) => new URL(`../../lib/i18n/${lang}/${f}`, import.meta.url);

const pages = {};
let page = null, key = null;
for (const line of readFileSync(at("kinds.reply.txt"), "utf8").split(/\r?\n/)) {
  const p = line.match(/^=== PAGE: (.+?) \(target:.*===$/);
  const k = line.match(/^\[([a-zA-Z0-9_.]+)\]$/);
  if (p) { page = pages[p[1].startsWith("/(") ? "shared" : p[1].slice(1)] = {}; key = null; }
  else if (page && k) key = k[1];
  else if (key && line.trim()) page[key] = line.trim();
}
writeFileSync(at("kinds.json"), `${JSON.stringify(pages, null, 2)}\n`);
console.log(Object.entries(pages).map(([n, v]) => `${n}: ${Object.keys(v).length}`).join(", "));
