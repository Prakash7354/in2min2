// How much of the website is translated into a given language, and where it
// lives: for the owner, before each native/Gemini check, and to repeat for
// Hindi and Punjabi later (plan: docs/PLAN-website-languages.md).
//
//   node scripts/i18n/count.mjs ne
//
// Counts two things:
//  - Pages: the help library (from lib/i18n/{lang}/help.sources.json) plus any
//    of the other translated pages (home, pricing, contact) found built.
//  - Lines: every source line that contains a character from that language's
//    script, across lib/i18n and components/site. A rough but honest proxy
//    for "how much text a reviewer has to read" that works the same way
//    whatever a file's variable names happen to be.
//
// Not exact (a short line and a long line both count as 1), but consistent
// run to run, so it's fair to compare languages and to watch a language grow.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const lang = process.argv[2];
if (!lang) {
  console.error("Usage: node scripts/i18n/count.mjs <lang>   (e.g. ne, hi, pa)");
  process.exit(1);
}

// Unicode scripts, so the same script works for every language we add.
const SCRIPTS = {
  ne: { name: "Nepali", re: /[ऀ-ॿ]/ },
  hi: { name: "Hindi", re: /[ऀ-ॿ]/ },
  pa: { name: "Punjabi", re: /[਀-੿]/ },
};
const script = SCRIPTS[lang];
if (!script) {
  console.error(`No script range known for "${lang}". Add one to SCRIPTS in this file.`);
  process.exit(1);
}

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SCAN_DIRS = ["lib/i18n", "components/site"];
const EXT = new Set([".ts", ".tsx"]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) { if (name !== "node_modules") walk(p, out); }
    else if (EXT.has(extname(name))) out.push(p);
  }
  return out;
}

let totalLines = 0;
const byFile = [];
for (const dir of SCAN_DIRS) {
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) continue;
  for (const file of walk(abs)) {
    const lines = readFileSync(file, "utf8").split("\n");
    const n = lines.filter((l) => script.re.test(l)).length;
    if (n > 0) { totalLines += n; byFile.push([file.replace(ROOT, ""), n]); }
  }
}
byFile.sort((a, b) => b[1] - a[1]);

// Pages: the help library (from its sources file) plus whichever of the other
// translated pages have their own block built. "Built" just means: this file
// has at least one line in the language's script.
const helpSources = join(ROOT, `lib/i18n/${lang}/help.sources.json`);
const helpCount = existsSync(helpSources) ? Object.keys(JSON.parse(readFileSync(helpSources, "utf8"))).length : 0;
const OTHER_PAGES = [
  ["Home page (/{lang})", "lib/i18n/home.ts"],
  ["Prices page (/{lang}/pricing)", "lib/i18n/pricing.tsx"],
  ["Contact page (/{lang}/contact)", "lib/i18n/contact.ts"],
];
const builtPages = OTHER_PAGES.filter(([, f]) => byFile.some(([bf]) => bf === f));

console.log(`\n${script.name} (${lang}): how much of the website is translated\n`);
console.log("Pages");
console.log(`  Help library index + ${helpCount} articles${helpCount ? "" : " (none yet)"}`);
for (const [label] of builtPages) console.log(`  ${label}`);
const missingPages = OTHER_PAGES.filter(([, f]) => !byFile.some(([bf]) => bf === f)).map(([l]) => l);
if (missingPages.length) console.log(`  Not yet built: ${missingPages.join(", ")}`);
const totalPages = (helpCount ? 1 + helpCount : 0) + builtPages.length;
console.log(`  Total: ${totalPages} pages\n`);

console.log(`Lines of ${script.name} text (a rough count, for scale): ${totalLines}`);
console.log("  By file (top 15):");
for (const [f, n] of byFile.slice(0, 15)) console.log(`    ${n.toString().padStart(5)}  ${f}`);
if (byFile.length > 15) console.log(`    … and ${byFile.length - 15} more files`);
console.log();
