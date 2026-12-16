// The home page's "More than an invitation card" words (lib/i18n/journey.json).
//   node scripts/i18n/journey.mjs export hi      write the file to paste into Gemini
//   node scripts/i18n/journey.mjs import hi      read lib/i18n/hi/journey.reply.txt, word for word
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LANGS, ROOT } from "./site-lib.mjs";

const [what, lang] = process.argv.slice(2);
if (!LANGS[lang] || !["export", "import"].includes(what)) { console.error("Usage: node scripts/i18n/journey.mjs export|import <ne|hi>"); process.exit(1); }
const file = join(ROOT, "lib/i18n/journey.json");
const words = JSON.parse(readFileSync(file, "utf8"));

if (what === "export") {
  const prompt = readFileSync(join(ROOT, "scripts/i18n/prompts/gemini-translate.txt"), "utf8").replaceAll("{LANGUAGE}", LANGS[lang]);
  const glossary = readFileSync(join(ROOT, `docs/i18n/glossary-${lang}.md`), "utf8");
  const lines = Object.entries(words.en).flatMap(([k, v]) => [`[${k}]`, v]);
  mkdirSync(join(ROOT, "i18n-batches"), { recursive: true });
  const out = `i18n-batches/${lang}-7-journey.txt`;
  writeFileSync(join(ROOT, out), `${prompt}\n${glossary}\n---\n\nThese are short headings and lines for the home page. Keep them short.\n\n=== PAGE: / (target: /${lang}/) ===\n${lines.join("\n")}\n`);
  console.log(out);
} else {
  const got = {};
  let key = null;
  for (const line of readFileSync(join(ROOT, `lib/i18n/${lang}/journey.reply.txt`), "utf8").split(/\r?\n/)) {
    const k = line.match(/^\s*\\?\[([a-zA-Z0-9_.-]+)\\?\]\s*$/);
    if (k) key = k[1];
    else if (key && line.trim() && !line.startsWith("```") && !line.startsWith("===")) got[key] = got[key] ? `${got[key]} ${line.trim()}` : line.trim();
  }
  const missing = Object.keys(words.en).filter((k) => !got[k]);
  if (missing.length) { console.error(`Missing, so nothing was written: ${missing.join(", ")}`); process.exit(1); }
  words[lang] = Object.fromEntries(Object.keys(words.en).map((k) => [k, got[k]]));
  writeFileSync(file, `${JSON.stringify(words, null, 2)}\n`);
  console.log(`lib/i18n/journey.json (${lang})`);
}
