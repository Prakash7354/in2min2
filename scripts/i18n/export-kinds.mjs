// Writes one file to paste into Gemini: the instructions, the glossary and the
// English of the wedding and birthday pages.  node scripts/i18n/export-kinds.mjs ne
import { buildSync } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const LANGS = { ne: ["Nepali", "Devanagari", "left to right"], hi: ["Hindi", "Devanagari", "left to right"] };
const lang = process.argv[2];
if (!LANGS[lang]) { console.error("Usage: node scripts/i18n/export-kinds.mjs <ne|hi>"); process.exit(1); }
const [name, script, dir] = LANGS[lang];

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), "in2min2-kinds-")), "bundle.mjs");
buildSync({ entryPoints: [join(ROOT, "scripts/i18n/kind-export-entry.ts")], outfile: out, bundle: true, platform: "node", format: "esm", absWorkingDir: ROOT, logLevel: "error" });

const prompt = readFileSync(join(ROOT, "scripts/i18n/prompts/gemini-translate.txt"), "utf8").replaceAll("{LANGUAGE}", name);
const glossary = readFileSync(join(ROOT, `docs/i18n/glossary-${lang}.md`), "utf8");
const header = [
  `Language: ${name} (${lang}), ${script}, ${dir}`,
  "Contact page line (write to us in this language): not needed",
  "\"English version is legally valid\" line: not needed",
  `Routes: /privacy /terms /new /tv /e/ stay English; other pages go under /${lang}/`,
].join("\n");
const pages = execFileSync(process.execPath, [out, lang], { encoding: "utf8" });

mkdirSync(join(ROOT, "i18n-batches"), { recursive: true });
const file = `i18n-batches/${lang}-translate-wedding-birthday.txt`;
writeFileSync(join(ROOT, file), `${prompt}\n${glossary}\n---\n\n${header}\n${pages}`);
console.log(file);
