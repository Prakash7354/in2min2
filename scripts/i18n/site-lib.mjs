// Shared by export-site.mjs and import-site.mjs.
import { buildSync } from "esbuild";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const LANGS = { ne: "Nepali", hi: "Hindi" };

export async function siteEntry() {
  const out = join(mkdtempSync(join(tmpdir(), "in2min2-site-")), "bundle.mjs");
  buildSync({ entryPoints: [join(ROOT, "scripts/i18n/site-entry.ts")], outfile: out, bundle: true, platform: "node", format: "esm", jsx: "automatic", absWorkingDir: ROOT, logLevel: "error" });
  return import(pathToFileURL(out).href);
}
