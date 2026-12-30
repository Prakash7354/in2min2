// "Colour swap" social clip: one design, four colours, a soft cross-fade every 1.8 s, then a cream
// closing card. About 10 s, upright 1080 x 1920, no sound. Needs `npx next dev -p 3100`.
//   node scripts/dev/make-swap.mjs [outFile]
//   DESIGN=birthday-frame-jw_blossom KIND=engagement SWAPS=sat_plum,sat_cherry,sat_onyx,sat_amethyst HOOK="Say yes in any colour"
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { browser, sleep, joinFrames } from "./clip-kit.mjs";
import { endSlide } from "./clip-slide.mjs";

const e = process.env;
const out = process.argv[2] ?? "clips/swap.mp4";
const swaps = (e.SWAPS ?? "sat_plum,sat_cherry,sat_onyx,sat_amethyst").split(",");
const q = new URLSearchParams({ design: e.DESIGN ?? "birthday-frame-jw_blossom", kind: e.KIND ?? "engagement", swaps: swaps.join(","), names: "1",
  hook: e.HOOK ?? "Say yes in any colour", venue: e.VENUE ?? "The Orangery, Kew" });
mkdirSync(dirname(out), { recursive: true });
const b = await browser(540, 960);
await b.open(`/studio/clip?${q}`, 9000);
await b.record();
await sleep(1900);
for (let i = 1; i < swaps.length; i++) { await b.run(`window.__swap(${i})`); await sleep(1900); }
await endSlide(b, [e.END_BIG ?? "Pick your colour", e.END_SMALL ?? "Invitations guests open and reply to"], { cream: true });
await sleep(2700);
const endAt = Date.now() / 1000;
await b.stop(); b.close();
joinFrames(b.frames, out, `${out}.work`, endAt);
console.log("Made", out);
