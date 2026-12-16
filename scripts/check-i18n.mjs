// Checks Gemini's reply against what was sent. It changes nothing.
//   node scripts/check-i18n.mjs ne <sent file> <reply file>
import { readFileSync } from "node:fs";

const [lang, sentFile, replyFile] = process.argv.slice(2);
if (!replyFile) { console.error("Usage: node scripts/check-i18n.mjs ne <sent file> <reply file>"); process.exit(1); }

// { "/wedding › title": "…" }
function parse(text) {
  const map = new Map();
  let page = null, key = null;
  for (const line of text.split(/\r?\n/)) {
    const p = line.match(/^\s*=== PAGE: (.+?) \(target:.*===\s*$/);
    const k = line.match(/^\s*\\?\[([a-zA-Z0-9_.-]+)\\?\]\s*$/);
    if (p) { page = p[1]; key = null; }
    else if (page && k) { key = `${page} › ${k[1]}`; map.set(key, ""); }
    else if (key && line.trim() && !line.startsWith("```")) map.set(key, `${map.get(key)} ${line.trim()}`.trim());
  }
  return map;
}

const glossary = readFileSync(new URL(`../docs/i18n/glossary-${lang}.md`, import.meta.url), "utf8");
const forbidden = (glossary.split("## Words not to use")[1] ?? "").split("\n")
  .filter((l) => l.startsWith("|") && !/^\|\s*(Do not use|---)/.test(l))
  .map((l) => l.split("|").map((c) => c.trim().normalize("NFC")).slice(1, 3))
  .flatMap(([bad, good]) => bad.split(" / ").map((b) => [b, good]));
const uses = (text, word) => new RegExp(`(?<![\\u0900-\\u097F])${word}`).test(text.normalize("NFC"));

const sent = parse(readFileSync(sentFile, "utf8"));
const got = parse(readFileSync(replyFile, "utf8"));
const problems = [];
const say = (key, what) => problems.push(`${key}: ${what}`);
const all = (s, re) => s.match(re) ?? [];

for (const key of got.keys()) if (!sent.has(key)) say(key, "extra piece that was not sent");
for (const [key, en] of sent) {
  const tr = got.get(key);
  if (!tr) { say(key, "missing"); continue; }
  if (tr === "-") continue;   // deliberately empty (a split sentence)
  for (const [what, re] of [["number", /\d+(?:[.,]\d+)*/g], ["bold name", /\*\*[^*]+\*\*/g], ["link or email", /https?:\/\/\S+|\S+@\S+\.\w+|\]\([^)]+\)/g], ["{variable}", /\{\w+\}/g]]) {
    for (const x of new Set(all(en, re))) if (!tr.includes(x)) say(key, `${what} ${x} is missing`);
  }
  for (const name of ["in2min2", "WhatsApp", "Viber"]) if (en.includes(name) && !tr.includes(name)) say(key, `"${name}" is missing or changed`);
  if (/[०-९]/.test(tr)) say(key, "uses Devanagari numerals instead of 0-9");
  if (/\s[।%]/.test(tr)) say(key, "stray space before । or %");
  if ((lang === "ne" || lang === "hi") && !/[ऀ-ॿ]/.test(tr)) say(key, "not translated (no Devanagari letters)");
  for (const [bad, good] of forbidden) if (uses(tr, bad)) say(key, `uses ${bad}; the glossary says ${good}`);
}

console.log(`${sent.size} pieces sent, ${got.size} came back.`);
console.log(problems.length ? `${problems.length} to check:\n- ${problems.join("\n- ")}` : "No problems found.");
process.exit(problems.length ? 1 : 0);
