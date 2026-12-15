// Every English/translated page pair, ready to paste into the Gemini check
// (the prompt in docs/PLAN-website-languages.md's "Checking a translation").
// Works the same way for Hindi and Punjabi once their pages are built.
//
//   node scripts/i18n/urls.mjs ne
//
// Reads the same sources as the site itself (lib/help.ts's ARTICLES, and
// which of home/pricing/contact have a Nepali block, same test as count.mjs),
// so the list never drifts from what is actually built.

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const lang = process.argv[2];
if (!lang) {
  console.error("Usage: node scripts/i18n/urls.mjs <lang>   (e.g. ne, hi, pa)");
  process.exit(1);
}

const SITE = "https://in2min2.com";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PATHS = { ne: "/ne", hi: "/hi", pa: "/pa" };
const path = PATHS[lang];
if (!path) { console.error(`No address known for "${lang}". Add one to PATHS in this file.`); process.exit(1); }

// Help article slugs, straight out of lib/help.ts (the one true list).
const helpSrc = readFileSync(join(ROOT, "lib/help.ts"), "utf8");
const slugs = [...helpSrc.matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]);

// Which of the other pages have a block in this language (same test as count.mjs).
const SCRIPTS = { ne: /[ऀ-ॿ]/, hi: /[ऀ-ॿ]/, pa: /[਀-੿]/ };
const re = SCRIPTS[lang];
const builtFile = (f) => existsSync(join(ROOT, f)) && re.test(readFileSync(join(ROOT, f), "utf8"));

const pairs = [];
pairs.push(["Home page", `${SITE}/`, `${SITE}${path}`]);
pairs.push(["Help library index", `${SITE}/help`, `${SITE}${path}/help`]);
for (const s of slugs) pairs.push([`Help: ${s}`, `${SITE}/help/${s}`, `${SITE}${path}/help/${s}`]);
if (builtFile("lib/i18n/pricing.tsx")) pairs.push(["Prices page", `${SITE}/pricing`, `${SITE}${path}/pricing`]);
if (builtFile("lib/i18n/contact.ts")) pairs.push(["Contact page", `${SITE}/contact`, `${SITE}${path}/contact`]);

console.log(`\n${pairs.length} page pairs for "${lang}" (English -> ${path}):\n`);
for (const [label, en, tr] of pairs) console.log(`${label}\n  EN: ${en}\n  ${lang.toUpperCase()}: ${tr}\n`);
