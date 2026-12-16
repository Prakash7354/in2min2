// Writes the files to paste into Gemini for the home page and the shared parts
// of the website: instructions, the glossary, then the English.
//   node scripts/i18n/export-site.mjs hi
// (The wedding and birthday pages: scripts/i18n/export-kinds.mjs.)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LANGS, ROOT, siteEntry } from "./site-lib.mjs";

const lang = process.argv[2];
if (!LANGS[lang]) { console.error("Usage: node scripts/i18n/export-site.mjs <ne|hi>"); process.exit(1); }

const prompt = readFileSync(join(ROOT, "scripts/i18n/prompts/gemini-translate.txt"), "utf8").replaceAll("{LANGUAGE}", LANGS[lang]);
const glossary = readFileSync(join(ROOT, `docs/i18n/glossary-${lang}.md`), "utf8");
const header = [
  `Language: ${LANGS[lang]} (${lang}), Devanagari, left to right`,
  "Contact page line (write to us in this language): not needed",
  "\"English version is legally valid\" line: not needed",
  `Routes: /privacy /terms /new /tv /e/ stay English; other pages go under /${lang}/`,
  "Words in curly brackets such as {name}, {text}, {time}, {n}, {who}, {price} and {pack} are filled in by the page: keep them exactly.",
  "Some sentences are cut into pieces around a button or link (keys such as listPre, soonPre and soonPost, stripePre and stripePost, s2a, s2b and s2end, s3a and s3b). Read the pieces together and make them natural once joined. If word order means a piece must be empty, write only - under its key.",
].join("\n");

const { pages, flat } = await siteEntry();
mkdirSync(join(ROOT, "i18n-batches"), { recursive: true });
// The batch numbers (3 is the wedding and birthday pages).
const NAMES = { "/": "1-home", "/(shared by all pages)": "2-shared", "/pricing": "4-pricing", "/contact": "5-contact" };
for (const [route, tree] of Object.entries(pages("en"))) {
  const lines = ["", `=== PAGE: ${route} (target: /${lang}${route}) ===`, ...flat(tree).flatMap(([k, v]) => [`[${k}]`, v])];
  const file = `i18n-batches/${lang}-${NAMES[route]}.txt`;
  writeFileSync(join(ROOT, file), `${prompt}\n${glossary}\n---\n\n${header}\n${lines.join("\n")}\n`);
  console.log(`${file}  (${flat(tree).length} pieces)`);
}
