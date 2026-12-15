// Lists translated help articles whose English has changed since they were
// translated, and articles not yet translated (plan: docs/PLAN-website-languages.md).
//
//   node scripts/i18n/stale.mjs                       list, per language
//   node scripts/i18n/stale.mjs --accept ne slug …    record that these were translated
//                                                     again from today's English
//   node scripts/i18n/stale.mjs --accept ne --all     the same for every translated article
//
// Only --accept an article after its translation really matches the English.
// Exits with 1 when anything is stale, so it can be used as a check.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const jiti = createJiti(import.meta.url, { alias: { "@": root } });
const { staleReport } = await jiti.import(join(root, "lib/i18n/help.ts"));
const report = staleReport();

const args = process.argv.slice(2);
if (args[0] === "--accept") {
  const lang = args[1];
  const found = report.langs.find((l) => l.lang === lang);
  if (!found) { console.error(`No help pack for "${lang}".`); process.exit(2); }
  const file = join(root, "lib/i18n", lang, "help.sources.json");
  const sources = JSON.parse(readFileSync(file, "utf8"));
  const all = Object.keys(report.english).filter((s) => !found.missing.includes(s));
  const slugs = args[2] === "--all" ? all : args.slice(2);
  for (const slug of slugs) {
    if (!report.english[slug]) { console.error(`Unknown article: ${slug}`); process.exit(2); }
    if (found.missing.includes(slug)) { console.error(`${slug} is not translated into ${lang} yet.`); process.exit(2); }
    sources[slug] = report.english[slug];
  }
  const sorted = Object.fromEntries(Object.keys(sources).sort().map((k) => [k, sources[k]]));
  writeFileSync(file, JSON.stringify(sorted, null, 2) + "\n");
  console.log(`Recorded ${slugs.length} ${lang} article(s) as up to date.`);
  process.exit(0);
}

let bad = false;
for (const { lang, missing, stale } of report.langs) {
  console.log(`${lang}: ${Object.keys(report.english).length - missing.length} translated, ${stale.length} out of date, ${missing.length} missing`);
  if (stale.length) { bad = true; console.log(`  out of date: ${stale.join(", ")}`); }
  if (missing.length) console.log(`  missing: ${missing.join(", ")}`);
}
process.exit(bad ? 1 : 0);
