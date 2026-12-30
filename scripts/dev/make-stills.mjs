// "Stills" carousel: five upright 4:5 pictures (1080 x 1350) of one card, for a picture post.
// Needs `npx next dev -p 3100`.   node scripts/dev/make-stills.mjs [outDir]
//   DESIGN=christmas-frame-jw_emerald KIND=party TITLE="Family gathering" HOOK="Planning a family gathering?"
import { mkdirSync } from "node:fs";
import { browser, sleep } from "./clip-kit.mjs";
import { wordsSlide, endSlide } from "./clip-slide.mjs";

const e = process.env;
const dir = process.argv[2] ?? "clips/stills";
mkdirSync(dir, { recursive: true });
const q = new URLSearchParams({ w: "540", h: "675", design: e.DESIGN ?? "christmas-frame-jw_emerald", kind: e.KIND ?? "party", title: e.TITLE ?? "Family gathering",
  body: e.BODY ?? "Come for food, laughter and a long catch-up.", venue: e.VENUE ?? "Hartley Hall" });
const b = await browser(540, 675);   // x2 scale = 1080 x 1350
await b.open(`/studio/clip?${q}`, 9000);
const take = async (n, wait = 1100) => { await sleep(wait); await b.shot(`${dir}/${n}.png`); console.log("saved", n); };

await wordsSlide(b, [{ t: e.HOOK ?? "Planning a family gathering?" }, { t: "An invitation guests can open and reply to", small: true }], { gap: 0 });
await take("1-hook");
await b.run(`document.getElementById("cs-words").remove()`);
await take("2-card", 1500);
await b.run(`window.__zoom(3, "14% 5%", 0)`);
await take("3-detail-corner", 700);
await b.run(`window.__zoom(2.1, "50% 74%", 0)`);
await take("4-detail-reply", 700);
await b.run(`window.__zoom(1, "50% 50%", 0)`);
await endSlide(b, [e.END_BIG ?? "One link. Every reply in one place.", "Try it free"]);
await take("5-end", 1200);
b.close();
console.log("Made 5 pictures in", dir);
