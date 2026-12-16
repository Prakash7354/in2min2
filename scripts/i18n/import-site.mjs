// Turns Gemini's checked replies for the home page and the shared parts into
// the data the pages read, word for word.
//   node scripts/i18n/import-site.mjs hi lib/i18n/hi/site.reply.txt
// (Both replies in one file, or two files.) Then wire the new JSON into
// lib/i18n/home.ts, faq.ts and shared.ts, and mark the language live in
// lib/i18n/locales.ts once its pages exist.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LANGS, ROOT, siteEntry } from "./site-lib.mjs";

const [lang, ...files] = process.argv.slice(2);
if (!LANGS[lang] || !files.length) { console.error("Usage: node scripts/i18n/import-site.mjs <ne|hi> <reply file>..."); process.exit(1); }

const got = new Map();   // "/ › home.hero.pill" -> translation
let page = null, key = null;
for (const file of files) for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
  const p = line.match(/^\s*=== PAGE: (.+?) \(target:.*===\s*$/);
  const k = line.match(/^\s*\\?\[([a-zA-Z0-9_.-]+)\\?\]\s*$/);
  if (p) { page = p[1]; key = null; }
  else if (page && k) key = `${page} › ${k[1]}`;
  else if (key && line.trim() && !line.startsWith("```")) got.set(key, got.has(key) ? `${got.get(key)} ${line.trim()}` : line.trim());
}

const { pages, fillIn, flat } = await siteEntry();
const dir = join(ROOT, `lib/i18n/${lang}`);
mkdirSync(dir, { recursive: true });
const out = {}, missing = [];
for (const [route, tree] of Object.entries(pages("en"))) {
  const mine = new Map([...got].filter(([k]) => k.startsWith(`${route} › `)).map(([k, v]) => [k.slice(route.length + 3), v]));
  if (!mine.size) continue;   // no reply for this page in these files: leave its JSON alone
  // Keep the English spacing around split sentences; "-" means the piece is left empty.
  for (const [k, en] of flat(tree)) {
    const t = mine.get(k);
    // ". Press" after a button or link can come back starting with a word ("में देखें"), which then needs a space.
    const gap = /^[.,;:!?]/.test(en) && /^[\u0904-\u0939\u0958-\u0961]/.test(t ?? "") ? " " : "";
    if (t !== undefined) mine.set(k, t === "-" ? "" : `${gap}${en.match(/^\s*/)[0]}${t}${en.match(/\s*$/)[0]}`);
  }
  const lost = [];
  Object.assign(out, fillIn(tree, mine, lost));
  missing.push(...lost.map((k) => `${route} › ${k}`));
}
if (missing.length) { console.error(`${missing.length} pieces are missing, so nothing was written:\n- ${missing.join("\n- ")}`); process.exit(1); }
for (const [name, data] of Object.entries(out)) {
  writeFileSync(join(dir, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
  console.log(`lib/i18n/${lang}/${name}.json`);
}
