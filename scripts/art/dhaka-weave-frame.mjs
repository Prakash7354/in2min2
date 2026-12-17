// "Dhaka weave" (owner, 17 Dec 2026): the owner's Nano Banana picture of real woven Dhaka cloth, `woven-dhaka-001.jpeg`
// (images/photos/painted/), was a closed photo frame with mitred corners. Made modern: only the woven band is kept, as a
// runner across the top and another across the bottom, with a tassel fringe of the cloth's own threads hanging from its inner
// edge, and the outer selvedge lines carried down the sides as a fine rail (so no mitres, no closed frame).
//   node scripts/art/dhaka-weave-frame.mjs
import sharp from "sharp";

const SRC = "images/photos/painted/woven-dhaka-001.jpeg";
const OUT = "public/art/frames/dhaka-weave";
// measured on the picture (1752 x 2336): band rows and the columns between the two corner mitres
const TOP = 93, TOP_IN = 347, BOT_IN = 1989, BOT = 2243, X0 = 350, X1 = 1402, LEFT = 91;   // the cloth starts 3 px inside the flat magenta
const W = X1 - X0, BAND = TOP_IN - TOP, FRINGE = 46;

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const px = (x, y) => { const i = (y * info.width + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };

// Fringe: each strand takes the colour of the weave above it (so the threads look like the cloth's own ends); a strand every
// 6 px, a little different in length, in the same sequence on every card (no randomness).
function fringe(rowSample, fromTop) {
  const strands = [];
  for (let x = 3; x < W; x += 6) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let dx = -3; dx <= 3; dx++) for (let dy = -4; dy <= 4; dy++) { const p = px(X0 + Math.min(W - 1, Math.max(0, x + dx)), rowSample + dy); r += p[0]; g += p[1]; b += p[2]; n++; }
    const len = 30 + ((x * 7) % 5) * 4 + ((x / 6) % 3 === 0 ? 4 : 0);
    const c = `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`;
    const d = ((x * 13) % 5) - 2;   // a slight sway
    const y0 = fromTop ? 0 : FRINGE, y1 = fromTop ? len : FRINGE - len;
    strands.push(`<path d="M${x} ${y0} Q${x + d} ${(y0 + y1) / 2} ${x + d * 1.6} ${y1}" stroke="${c}" stroke-width="4.4" stroke-linecap="round" fill="none"/>`);
  }
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${FRINGE}">${strands.join("")}</svg>`);
}

const band = (top, h) => sharp(SRC).extract({ left: X0, top, width: W, height: h }).toBuffer();
// the top runner: band, then the fringe hanging below it
const top = await sharp({ create: { width: W, height: BAND + FRINGE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: fringe(TOP_IN - 60, true), left: 0, top: BAND }, { input: await band(TOP, BAND), left: 0, top: 0 }])
  .webp({ quality: 88 }).toBuffer();
// the bottom runner: the fringe above, the band below
const bottom = await sharp({ create: { width: W, height: BAND + FRINGE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: fringe(BOT_IN + 60, false), left: 0, top: 0 }, { input: await band(BOT_IN, BOT - BOT_IN), left: 0, top: FRINGE }])
  .webp({ quality: 88 }).toBuffer();
// the side rail: the outer selvedge lines of the picture (red and gold), left and mirrored on the right
const sel = await sharp(SRC).extract({ left: LEFT, top: 700, width: 22, height: 200 }).toBuffer();
const rail = await sharp({ create: { width: W, height: 200, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: sel, left: 0, top: 0 }, { input: await sharp(sel).flop().toBuffer(), left: W - 22, top: 0 }])
  .webp({ quality: 90 }).toBuffer();
for (const [name, buf] of [["top", top], ["bottom", bottom], ["rail", rail]]) {
  await sharp(buf).toFile(`${OUT}-${name}.webp`);
  const m = await sharp(buf).metadata();
  console.log(`${OUT}-${name}.webp`, m.width, "x", m.height);
}
