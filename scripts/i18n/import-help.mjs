// Turns Gemini's checked help replies (lib/i18n/{lang}/help-NN.reply.txt) into
// lib/i18n/{lang}/help.json, word for word.
//   node scripts/i18n/import-help.mjs hi
// Then record the English it was made from: node scripts/i18n/stale.mjs --accept hi --all
import { buildSync } from "esbuild";
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { LANGS, ROOT } from "./site-lib.mjs";

const lang = process.argv[2];
if (!LANGS[lang]) { console.error("Usage: node scripts/i18n/import-help.mjs <hi>"); process.exit(1); }

const out = join(mkdtempSync(join(tmpdir(), "in2min2-help-")), "bundle.mjs");
buildSync({ entryPoints: [join(ROOT, "scripts/i18n/help-entry.ts")], outfile: out, bundle: true, platform: "node", format: "esm", jsx: "automatic", absWorkingDir: ROOT, logLevel: "error" });
const { uiPieces, slugs, articlePieces } = await import(pathToFileURL(out).href);

const dir = join(ROOT, `lib/i18n/${lang}`);
const got = new Map();   // "/help/x › title" -> translation; a later file replaces an earlier one
for (const file of readdirSync(dir).filter((f) => /^help-\d+\.reply\.txt$/.test(f)).sort()) {
  let page = null, key = null;
  for (const line of readFileSync(join(dir, file), "utf8").split(/\r?\n/)) {
    const p = line.match(/^\s*=== PAGE: (.+?) \(target:.*===\s*$/);
    const k = line.match(/^\s*\\?\[([a-zA-Z0-9_.-]+)\\?\]\s*$/);
    if (p) { page = p[1]; key = null; }
    else if (page && k) { key = `${page} › ${k[1]}`; got.delete(key); }
    else if (key && line.trim() && !line.startsWith("```")) got.set(key, got.has(key) ? `${got.get(key)} ${line.trim()}` : line.trim());
  }
}

const missing = [], twice = [];
function take(route, k, en) {
  const t = got.get(`${route} › ${k}`);
  if (t === undefined) { missing.push(`${route} › ${k}`); return en; }
  return `${en.match(/^\s*/)[0]}${t}`;
}

const data = { ui: {}, groups: {}, articles: {} };
for (const [k, en] of uiPieces()) {
  const t = take("/help", k, en);
  const [kind, name, part] = k.split(".");
  if (kind === "ui") data.ui[name] = t;
  else (data.groups[name] ??= {})[part] = t;
}
for (const slug of slugs()) {
  const a = { words: {} };
  for (const [k, en] of articlePieces(slug)) {
    const t = take(`/help/${slug}`, k, en);
    if (!k.startsWith("b")) a[k] = t;
    else {
      if (a.words[en] !== undefined && a.words[en] !== t) twice.push(`${slug}: "${en}"`);
      a.words[en] = t;
    }
  }
  data.articles[slug] = a;
}
if (missing.length) { console.error(`${missing.length} pieces are missing, so nothing was written:\n- ${missing.join("\n- ")}`); process.exit(1); }
if (twice.length) console.log(`Same English translated two ways (the last one is used):\n- ${twice.join("\n- ")}`);
writeFileSync(join(dir, "help.json"), `${JSON.stringify(data, null, 2)}\n`);
console.log(`lib/i18n/${lang}/help.json (${Object.keys(data.articles).length} articles)`);
