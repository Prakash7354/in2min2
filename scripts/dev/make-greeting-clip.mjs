// A greeting's animated card as a social clip (owner, 31 Dec 2026): the real greeting page /g/{short}, recorded as an upright
// 1080 x 1920 MP4 with no sound: the closed envelope, a tap, the envelope turning and opening, the card (the fireworks show for
// New Year), then the page scrolling to the wish at an even speed, stopping the moment it ends so a looping clip never waits.
// Needs `npx next dev -p 3100` and ffmpeg in ~/in2min2-tools.
//   node scripts/dev/make-greeting-clip.mjs tamu-lhosar            -> clips/greetings/tamu-lhosar-both.mp4 (English + Nepali on the card)
//   LANG=en|ne|both  FROM=in2min2  node scripts/dev/make-greeting-clip.mjs <slug> [outFile]
// Occasions with onlyEnglish are always English.
import { mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { browser, sleep, joinFrames } from "./clip-kit.mjs";

const slug = process.argv[2];
if (!slug) { console.error("Give the occasion's slug, e.g. tamu-lhosar"); process.exit(1); }
const source = readFileSync("lib/greetings.ts", "utf8");
const entry = (source.split(`slug: "${slug}"`)[1] ?? "").split("\n    slug:")[0];
const short = entry.match(/short: "([a-z0-9]+)"/)?.[1];
if (!short) { console.error(`No occasion called ${slug} in lib/greetings.ts`); process.exit(1); }
const onlyEnglish = entry.includes("onlyEnglish: true");
const lang = onlyEnglish ? "en" : (process.env.LANG_MODE ?? "both");
const from = process.env.FROM ?? "in2min2";
const out = process.argv[3] ?? `clips/greetings/${slug}-${lang}.mp4`;
mkdirSync(dirname(out), { recursive: true });

const b = await browser(540, 960);
await b.open(`/g/${short}${lang === "both" ? "-both" : lang === "ne" ? "-ne" : ""}/${encodeURIComponent(from)}`, 5000);
await b.run(`document.head.append(Object.assign(document.createElement("style"), { textContent: "nextjs-portal{display:none!important}" }))`);
await sleep(500);
await b.record();
await sleep(1900);                                                        // the closed envelope, sitting still
await b.run(`(document.querySelector(".op-tap") ?? document.querySelector(".op-penv") ?? document.body).click()`);   // the tap
await sleep(slug === "happy-new-year" ? 6500 : 4200);                      // turns over, opens, the card rises (and the fireworks)
await b.run(`new Promise((res) => { const el = document.scrollingElement; const max = Math.min(el.scrollHeight - innerHeight, 1500); if (max < 40) return res(); const v = max / 5200; const t0 = performance.now(); const step = (t) => { const ms = t - t0; const ease = Math.min(1, ms / 500); el.scrollTop = Math.min(max, v * (ms - 250 * ease)); el.scrollTop >= max ? res() : requestAnimationFrame(step); }; requestAnimationFrame(step); })`);
await sleep(900);
const endAt = Date.now() / 1000;
await b.stop(); b.close();
joinFrames(b.frames, out, `${out}.work`, endAt);
console.log("Made", out);
