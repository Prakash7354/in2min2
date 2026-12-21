// The "which one is yours?" social clip: eight real cards, one after another.
//   node scripts/dev/make-showcase.mjs [outDir]
import { join } from "node:path";
import { rmSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { browser, sleep, FFMPEG, OUT } from "./clip-kit.mjs";
import { endSlide } from "./clip-slide.mjs";

const CARDS = ["crimson-dahlia", "lanterns-emerald", "marigold-cascade", "bubbly-roses-blush", "blue-garden", "himalayan-blooms", "balloons-midnight", "blush-rose"];
const outDir = process.argv[2] ?? "clips";
const work = join(outDir, ".showcase");
mkdirSync(work, { recursive: true });
const b = await browser(540, 960);
const files = [];
for (const [i, kind] of CARDS.entries()) {
  await b.open(`/studio/envelope?kind=${kind}`, 3500);
  await b.run(`(document.querySelector(".op-penv") ?? document.body).click()`);
  await sleep(7000); // open, and the petals have fallen
  await b.run(`document.head.append(Object.assign(document.createElement("style"), { textContent: ".op-music,.ev-effects,.ev-fx{display:none!important}" }))`);
  await sleep(300);
  files.push(join(work, `${i}.png`));
  await b.shot(files.at(-1));
}
await endSlide(b, ["Which one is yours?", "Invitations your guests open and reply to"]);
await sleep(900);
files.push(join(work, "end.png"));
await b.shot(files.at(-1));
b.close();

const HOLD = 1.6, FADE = 0.35, END = 2.8;
const inputs = files.flatMap((f, i) => ["-loop", "1", "-t", String((i === files.length - 1 ? END : HOLD) + FADE), "-framerate", "30", "-i", f]);
let chain = "", last = "0:v";
for (let i = 1; i < files.length; i++) { chain += `[${last}][${i}:v]xfade=transition=fade:duration=${FADE}:offset=${(i * HOLD).toFixed(2)}[x${i}];`; last = `x${i}`; }
const i = OUT.indexOf("-vf");
const filter = `${chain}[${last}]${OUT[i + 1]}[v]`;
const r = spawnSync(FFMPEG, ["-v", "error", "-y", ...inputs, "-filter_complex", filter, "-map", "[v]", ...OUT.slice(i + 2), join(outDir, "showcase.mp4")], { stdio: "inherit" });
if (r.status !== 0) process.exit(1);
rmSync(work, { recursive: true, force: true });
console.log("Made showcase.mp4");
