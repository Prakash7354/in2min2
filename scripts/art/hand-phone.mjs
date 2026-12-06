// The hand-and-phone picture for the social clips' lead-in (owner, 6 Dec 2026; Canva Pro image,
// so the result goes to the git-ignored public/_studio/ and is never deployed as a loose file:
// it may only appear inside our videos). The phone's blank white screen is made see-through
// (a flood fill of near-white from the screen's middle, so the finger over it stays solid), and
// the screen's box and corner radius are saved beside it for the studio page.
//   node scripts/art/hand-phone.mjs [images/reference-images/finger-tapping-002.png]
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const src = process.argv[2] ?? "images/reference-images/finger-tapping-002.png";
const OUT = "public/_studio/";
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const px = (x, y) => (y * W + x) * 4;
const clear = (i) => data[i + 3] < 60;

// start in the screen's middle: the whitest point near the centre of the phone's box
let seed = null;
for (let r = 0; r < 200 && !seed; r += 4) for (let dx = -r; dx <= r && !seed; dx += 4) {
  const x = Math.round(W / 2 + dx), y = Math.round(H * 0.42 + r);
  if (clear(px(x, y))) seed = [x, y];
}
if (!seed) throw new Error("no clear screen found");
const inScreen = new Uint8Array(W * H);
const stack = [seed];
while (stack.length) {
  const [x, y] = stack.pop();
  if (x < 0 || y < 0 || x >= W || y >= H) continue;
  const k = y * W + x;
  if (inScreen[k] || !clear(k * 4)) continue;
  inScreen[k] = 1;
  stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
}
let x0 = W, y0 = H, x1 = 0, y1 = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inScreen[y * W + x]) {
  x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
}
if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) throw new Error("the screen isn't walled in by the phone");
// corner radius: how far in from the box's corner the first screen pixel on the top row sits
let r = 0; while (r < 200 && !inScreen[y0 * W + x0 + r]) r++;
const name = src.split("/").pop().replace(/\.png$/, "");
await sharp(src).webp({ quality: 90, alphaQuality: 95 }).toFile(`${OUT}${name}.webp`);
const box = { w: W, h: H, screen: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, r: r * 1.6 }, tap: null };
// where the finger touches: the highest solid point inside the screen (away from its edges)
find: for (let y = y0 + 20; y <= y1; y++) for (let x = x0 + 15; x <= x1 - 15; x++) {
  if (!clear(px(x, y))) { box.tap = { x, y: y + 6 }; break find; }
}
writeFileSync(`${OUT}${name}.json`, JSON.stringify(box, null, 1));
console.log(name, JSON.stringify(box));
