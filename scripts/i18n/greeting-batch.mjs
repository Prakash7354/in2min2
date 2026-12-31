// Makes the ready-to-paste Gemini batch for the greeting cards' Nepali (owner's rule, 31 Dec 2026: check with Gemini before use).
// Reads the English and Nepali of every greeting that has a Nepali card straight from lib/greetings.ts, adds the checking prompt
// and the decided words, writes i18n-batches/ne-greetings.txt (git-ignored) and puts it on the Mac's clipboard.
//   node scripts/i18n/greeting-batch.mjs [slug ...]
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const only = process.argv.slice(2);
const src = readFileSync("lib/greetings.ts", "utf8");
const decided = [...readFileSync("lib/i18n/glossary.ts", "utf8").matchAll(/en: "([^"]+)", ne: "([^"]+)"/g)].map((m) => `- ${m[1]} = ${m[2]}`).join("\n");
const prompt = readFileSync("scripts/i18n/prompts/gemini-check.txt", "utf8")
  .replaceAll("{LANGUAGE}", "Nepali").replaceAll("{READERS}", "Nepali-speaking families living in the UK and in Nepal")
  .replaceAll("{POLITE}", 'the word "you" should always be the polite तपाईं form, never तँ or तिमी.').replaceAll("{DECIDED}", decided).trim();
const blocks = src.split(/\n  \{\n    slug: "/).slice(1);
const out = [];
for (const b of blocks) {
  const slug = b.slice(0, b.indexOf('"'));
  if (b.includes("onlyEnglish: true") || (only.length && !only.includes(slug))) continue;
  out.push(`=== ${slug} ===`);
  for (const f of ["name", "title", "message", "wish", "label"]) {
    const m = b.match(new RegExp(`\\n    ${f}: \\{\\s*(?:\\/\\/[^\\n]*)?\\s*en: "((?:[^"\\\\]|\\\\.)*)",\\s*ne: "((?:[^"\\\\]|\\\\.)*)",?\\s*\\}`));
    if (m) out.push(`[${f}]\nEnglish: ${m[1]}\nNepali: ${m[2]}\n`);
  }
}
mkdirSync("i18n-batches", { recursive: true });
const text = `${prompt}\n\n--- THE GREETING CARDS (each is a short card sent to friends and family; the English and Nepali sit on one card) ---\n\n${out.join("\n")}`;
writeFileSync("i18n-batches/ne-greetings.txt", text);
spawnSync("pbcopy", { input: text });
console.log(`Wrote i18n-batches/ne-greetings.txt (${out.filter((l) => l.startsWith("===")).length} cards) and copied it.`);
