// Prints a page's real English and translated text, side by side, ready to
// paste into the Gemini check — straight from the same word objects the live
// site renders from, so it can never drift or need hand-copying. The rule and
// the Gemini prompt are in docs/PLAN-website-languages.md.
//
//   node scripts/i18n/export.mjs ne home
//   node scripts/i18n/export.mjs ne pricing
//   node scripts/i18n/export.mjs ne contact
//   node scripts/i18n/export.mjs ne help-index
//   node scripts/i18n/export.mjs ne help what-is-in2min2 first-invitation account-needed sign-in which-kind
//   node scripts/i18n/export.mjs ne help            (every article — long; better in batches of 4-5, as above)
//
// Bundles scripts/i18n/export-entry.ts with esbuild (so "@/..." resolves and
// the real catalog/help/home/pricing/contact modules run), then runs it.
// Reuse unchanged for Hindi and Punjabi once their pages exist.

import { buildSync } from "esbuild";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const entry = join(ROOT, "scripts/i18n/export-entry.ts");
const dir = mkdtempSync(join(tmpdir(), "in2min2-i18n-export-"));
const out = join(dir, "bundle.mjs");

const result = buildSync({
  entryPoints: [entry], outfile: out, bundle: true, platform: "node", format: "esm",
  absWorkingDir: ROOT, logLevel: "silent", write: true,
});
if (result.errors.length) {
  for (const e of result.errors) console.error(e.text);
  process.exit(1);
}

const r = spawnSync(process.execPath, [out, ...process.argv.slice(2)], { stdio: "inherit" });
process.exit(r.status ?? 0);
