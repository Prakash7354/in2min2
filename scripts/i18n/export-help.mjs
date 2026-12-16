// Writes the help library's files to paste into Gemini: instructions, the
// glossary, then the English. File 00 is the help pages' own words and topic
// names; the rest are the articles, five at a time.
//   node scripts/i18n/export-help.mjs hi
import { buildSync } from "esbuild";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { LANGS, ROOT } from "./site-lib.mjs";

const lang = process.argv[2];
if (!LANGS[lang]) { console.error("Usage: node scripts/i18n/export-help.mjs <hi>"); process.exit(1); }

const out = join(mkdtempSync(join(tmpdir(), "in2min2-help-")), "bundle.mjs");
buildSync({ entryPoints: [join(ROOT, "scripts/i18n/help-entry.ts")], outfile: out, bundle: true, platform: "node", format: "esm", jsx: "automatic", absWorkingDir: ROOT, logLevel: "error" });
const { uiPieces, slugs, articlePieces } = await import(pathToFileURL(out).href);

const prompt = readFileSync(join(ROOT, "scripts/i18n/prompts/gemini-translate.txt"), "utf8").replaceAll("{LANGUAGE}", LANGS[lang]);
const glossary = readFileSync(join(ROOT, `docs/i18n/glossary-${lang}.md`), "utf8");
const header = [
  `Language: ${LANGS[lang]} (${lang}), Devanagari, left to right`,
  "These are help articles: numbered steps and short answers. Keep them plain and clear.",
  "Keys marked [also] are hidden search words: give the Hindi words people would type to find the answer, separated by spaces.",
  "Keep every link exactly: [translate these words](/keep-this-address). Keep **bold** words in English.",
  "Words in curly brackets such as {n} and {screen} are filled in by the page: keep them exactly.",
].join("\n");

mkdirSync(join(ROOT, "i18n-batches"), { recursive: true });
function write(number, pages) {
  const lines = pages.flatMap(([route, pieces]) => ["", `=== PAGE: ${route} (target: /${lang}${route}) ===`, ...pieces.flatMap(([k, v]) => [`[${k}]`, v])]);
  const file = `i18n-batches/${lang}-6-help-${String(number).padStart(2, "0")}.txt`;
  writeFileSync(join(ROOT, file), `${prompt}\n${glossary}\n---\n\n${header}\n${lines.join("\n")}\n`);
  console.log(`${file}  (${pages.reduce((n, [, p]) => n + p.length, 0)} pieces)`);
}

write(0, [["/help", uiPieces()]]);
const all = slugs();
for (let i = 0; i < all.length; i += 5) write(i / 5 + 1, all.slice(i, i + 5).map((s) => [`/help/${s}`, articlePieces(s)]));
console.log(`${all.length} articles.`);
