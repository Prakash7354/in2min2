// "Close-up" social clip: a slow push-in on the gems and ribbon of one design, one word on screen,
// then the logo. About 8.5 s, upright, no sound. Needs `npx next dev -p 3100`.
//   node scripts/dev/make-closeup.mjs [outFile]
//   DESIGN=christmas-frame-jw_emerald KIND=party WORD=Gather ZOOM=3 AT="14% 5%"  WORD_AT="top:27%;left:46%;right:2%" (where the word sits)
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { browser, sleep, joinFrames } from "./clip-kit.mjs";
import { logoSlide } from "./clip-slide.mjs";

const e = process.env;
const out = process.argv[2] ?? "clips/closeup.mp4";
const q = new URLSearchParams({ design: e.DESIGN ?? "christmas-frame-jw_emerald", kind: e.KIND ?? "party", title: e.TITLE ?? "Family gathering",
  body: e.BODY ?? "Come for food, laughter and a long catch-up.", venue: e.VENUE ?? "Hartley Hall" });
mkdirSync(dirname(out), { recursive: true });
const b = await browser(540, 960);
await b.open(`/studio/clip?${q}`, 9000);
await b.run(`window.__zoom(1, "${e.AT ?? "14% 5%"}", 0)`);
await b.run(`(() => { const d = document.createElement("div"); d.id = "word";
  d.style.cssText = "position:fixed;${e.WORD_AT ?? "top:27%;left:46%;right:2%"};text-align:center;font:700 36px Georgia,serif;letter-spacing:.24em;text-indent:.24em;color:#f3dd9a;text-shadow:0 2px 18px #000;opacity:0;transition:opacity 1.2s ease;z-index:50";
  d.textContent = ${JSON.stringify(e.WORD ?? "Gather")}; document.body.append(d); })()`);
await b.record();
await sleep(800);
await b.run(`window.__zoom(${e.ZOOM ?? 3}, "${e.AT ?? "14% 5%"}", 5600)`);
await sleep(900);
await b.run(`document.getElementById("word").style.opacity = 1`);
await sleep(4900);
await logoSlide(b);
await sleep(2100);
const endAt = Date.now() / 1000;
await b.stop(); b.close();
joinFrames(b.frames, out, `${out}.work`, endAt);
console.log("Made", out);
