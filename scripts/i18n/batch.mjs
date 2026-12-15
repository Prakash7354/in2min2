// Makes the complete, ready-to-paste Gemini batch files for a language: the
// checking prompt (scripts/i18n/prompts/gemini-check.txt, filled in for the
// language, with the glossary's decided words), then the page's real English
// and translated text (from export.mjs). Each is written to i18n-batches/ in
// the project (git-ignored) and the path printed, so nothing has to be typed
// out again. On a Mac the batch is also put on the clipboard, ready to paste.
//
//   node scripts/i18n/batch.mjs ne home           one batch (home | pricing | contact | help-index)
//   node scripts/i18n/batch.mjs ne help a b c     a help batch by article address
//   node scripts/i18n/batch.mjs ne --all          every batch, in the order to check them:
//                                                 home, pricing, contact, help-index, then
//                                                 the help articles five at a time
//
// The rule: docs/PLAN-website-languages.md ("Checking a translation").

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const OUT = join(ROOT, "i18n-batches");

const LANGS = {
  ne: { name: "Nepali", readers: "Nepali-speaking families living in the UK and in Nepal", polite: 'the word "you" should always be the polite तपाईं form, never तँ or तिमी.', script: /[ऀ-ॿ]/ },
  hi: { name: "Hindi", readers: "Hindi-speaking families living in the UK and in India", polite: 'the word "you" should always be the polite आप form, never तू or तुम.', script: /[ऀ-ॿ]/ },
  pa: { name: "Punjabi", readers: "Punjabi-speaking families living in the UK and in Punjab", polite: 'the word "you" should always be the polite ਤੁਸੀਂ form, never ਤੂੰ.', script: /[਀-੿]/ },
};

const [lang, ...rest] = process.argv.slice(2);
const L = LANGS[lang];
if (!L || !rest.length) {
  console.error("Use: node scripts/i18n/batch.mjs <ne|hi|pa> <home|pricing|contact|help-index|help slug…|--all>");
  process.exit(1);
}

const decided = [...readFileSync(join(ROOT, "lib/i18n/glossary.ts"), "utf8").matchAll(new RegExp(`en: "([^"]+)", ${lang}: "([^"]+)"`, "g"))]
  .map((m) => `- ${m[1]} = ${m[2]}`).join("\n");

const prompt = readFileSync(join(ROOT, "scripts/i18n/prompts/gemini-check.txt"), "utf8")
  .replaceAll("{LANGUAGE}", L.name).replaceAll("{READERS}", L.readers)
  .replaceAll("{POLITE}", L.polite).replaceAll("{DECIDED}", decided).trim();

function exported(args) {
  const r = spawnSync(process.execPath, [join(ROOT, "scripts/i18n/export.mjs"), lang, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) { console.error(r.stderr || "export failed"); process.exit(1); }
  return r.stdout.trim();
}

function write(name, args) {
  mkdirSync(OUT, { recursive: true });
  const file = join(OUT, `${lang}-${name}.txt`);
  const body = `${prompt}\n\n${exported(args)}\n`;
  writeFileSync(file, body);
  console.log(`${file}  (${body.split("\n").length} lines)`);
  return body;
}

const slugs = () => [...readFileSync(join(ROOT, "lib/help.ts"), "utf8").matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]);

if (rest[0] === "--all") {
  write("1-home", ["home"]);
  write("2-pricing", ["pricing"]);
  write("3-contact", ["contact"]);
  write("4-help-index", ["help-index"]);
  const all = slugs();
  for (let i = 0; i < all.length; i += 5) write(`5-help-${String(i / 5 + 1).padStart(2, "0")}`, ["help", ...all.slice(i, i + 5)]);
} else {
  const [page, ...slugArgs] = rest;
  const name = page === "help" ? `help-${slugArgs[0]}${slugArgs.length > 1 ? `-plus${slugArgs.length - 1}` : ""}` : page;
  const body = write(name, [page, ...slugArgs]);
  if (process.platform === "darwin") {
    const c = spawnSync("pbcopy", { input: body });
    if (c.status === 0) console.log("Also copied to the clipboard: paste straight into Gemini.");
  }
}
