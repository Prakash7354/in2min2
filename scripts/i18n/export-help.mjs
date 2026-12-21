// Writes the help library's files to paste into Gemini: instructions, the
// glossary, then the English. File 00 is the help pages' own words and topic
// names; the rest are the articles, five at a time.
//   node scripts/i18n/export-help.mjs hi
// Only the articles whose English has changed (lib/i18n/{lang}/help.sources.json):
//   node scripts/i18n/export-help.mjs hi --stale
import { buildSync } from "esbuild";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createJiti } from "jiti";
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
function write(name, pages) {
  const lines = pages.flatMap(([route, pieces]) => ["", `=== PAGE: ${route} (target: /${lang}${route}) ===`, ...pieces.flatMap(([k, v]) => [`[${k}]`, v])]);
  const file = `i18n-batches/${lang}-${name}.txt`;
  writeFileSync(join(ROOT, file), `${prompt}\n${glossary}\n---\n\n${header}\n${lines.join("\n")}\n`);
  console.log(`${file}  (${pages.reduce((n, [, p]) => n + p.length, 0)} pieces)`);
}

const two = (n) => String(n).padStart(2, "0");
const batches = (list, name) => { for (let i = 0; i < list.length; i += 5) write(`${name}-${two(i / 5 + 1)}`, list.slice(i, i + 5).map((s) => [`/help/${s}`, articlePieces(s)])); };

if (process.argv[3] === "--stale") {
  const jiti = createJiti(import.meta.url, { alias: { "@": ROOT } });
  const { staleReport } = await jiti.import(join(ROOT, "lib/i18n/help.ts"));
  const stale = staleReport().langs.find((l) => l.lang === lang)?.stale ?? [];
  batches(stale, "8-help-update");
  console.log(`${stale.length} out-of-date articles.`);
} else {
  write("6-help-00", [["/help", uiPieces()]]);
  batches(slugs(), "6-help");
  console.log(`${slugs().length} articles.`);
}
