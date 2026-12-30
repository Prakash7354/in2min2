// "Say it" social clip: words only, about 6 s, then the logo. Says only what is built.
// Upright, no sound. Needs `npx next dev -p 3100`.   node scripts/dev/make-sayit.mjs [outFile]
//   LINE1="Replies in a group chat?"  LINE2="One link."  LINE3="Every answer in one place."
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { browser, sleep, joinFrames } from "./clip-kit.mjs";
import { wordsSlide, logoSlide } from "./clip-slide.mjs";

const e = process.env;
const out = process.argv[2] ?? "clips/say-it.mp4";
mkdirSync(dirname(out), { recursive: true });
const b = await browser(540, 960);
await b.open("/studio/clip?w=540&h=960", 9000);
await wordsSlide(b, [{ t: "" }], {});   // a plain navy screen first, so the recording starts on it
await sleep(400);
await b.record();
await wordsSlide(b, [{ t: e.LINE1 ?? "Replies in a group chat?" }], { gap: 0 });
await sleep(1900);
await wordsSlide(b, [{ t: e.LINE2 ?? "One link." }, { t: e.LINE3 ?? "Every answer in one place." }], { gap: 0.7 });
await sleep(2300);
await logoSlide(b);
await sleep(1400);
const endAt = Date.now() / 1000;
await b.stop(); b.close();
joinFrames(b.frames, out, `${out}.work`, endAt);
console.log("Made", out);
