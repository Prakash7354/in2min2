// The preview pictures for the greeting links (what WhatsApp, Viber, Facebook and iMessage show): 1200 x 630 JPEGs in
// public/greetings/{slug}-og.jpg and {slug}-ne-og.jpg, each the top of the card on a glow in its own colours, from /g/{slug}/og.
// Needs `npx next dev -p 3100`.   node scripts/dev/make-greeting-og.mjs [slug ...]   (no slug = every occasion in lib/greetings.ts)
import { readFileSync, mkdirSync, rmSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { browser, sleep, FFMPEG } from "./clip-kit.mjs";

const slugs = process.argv.length > 2 ? process.argv.slice(2) : [...readFileSync("lib/greetings.ts", "utf8").matchAll(/^\s*slug: "([a-z0-9-]+)"/gm)].map((m) => m[1]);
mkdirSync("public/greetings", { recursive: true });
mkdirSync("clips/.og", { recursive: true });
const b = await browser(1200, 630);
await b.send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
const source = readFileSync("lib/greetings.ts", "utf8");
const onlyEnglish = (slug) => (source.split(`slug: "${slug}"`)[1] ?? "").split("\n    slug:")[0].includes("onlyEnglish: true");   // no Nepali picture for these
for (const slug of slugs) for (const lang of onlyEnglish(slug) ? ["en"] : ["en", "ne", "both"]) {
  await b.open(`/g/${slug}/og${lang === "en" ? "" : `?lang=${lang}`}`, 6500);
  await b.run(`document.head.append(Object.assign(document.createElement("style"), { textContent: "body{margin:0!important}" }))`);
  await sleep(600);
  const png = `clips/.og/${slug}-${lang}.png`;
  await b.shot(png);
  const out = `public/greetings/${slug}${lang === "en" ? "" : `-${lang}`}-og.jpg`;
  const r = spawnSync(FFMPEG, ["-v", "error", "-y", "-i", png, "-vf", "scale=1200:630", "-q:v", "3", "-pix_fmt", "yuvj420p", out], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("ffmpeg failed");
  const kb = Math.round(statSync(out).size / 1024);
  console.log(out, kb + " KB", kb > 400 ? "TOO BIG (over 400 KB)" : "ok");
}
b.close();
rmSync("clips/.og", { recursive: true, force: true });
