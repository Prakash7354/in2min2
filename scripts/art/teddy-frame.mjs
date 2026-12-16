// Teddy party, from the owner's Nano Banana picture (16 Dec 2026), cut into a top and a bottom.
// Only the paper inside the dotted gold frame is made see-through (a flood from the middle), so the
// cake, the roses and the balloons stay solid and the watercolour wash round the edge is kept.
// The pieces are cut in a step: the left side of the picture hangs lower than the right.
//   node scripts/art/teddy-frame.mjs
import sharp from "sharp";
const SRC = "images/borders/birthday/teddy-birthday-card.jpeg", OUT = "public/art/frames/teddy-";

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const PAPER = [253, 249, 238];
const off = (i) => Math.max(PAPER[0] - data[i * 3], PAPER[1] - data[i * 3 + 1], PAPER[2] - data[i * 3 + 2]);
const ramp = (v, from, to) => Math.max(0, Math.min(1, (v - from) / (to - from)));

// the paper joined to the middle of the card
const inside = new Uint8Array(W * H), stack = [1100 * W + 876];
inside[stack[0]] = 1;
while (stack.length) {
  const i = stack.pop(), x = i % W;
  for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
    if (j < 0 || j >= W * H || inside[j] || off(j) > 20) continue;
    inside[j] = 1;
    stack.push(j);
  }
}

// where each half of each piece ends (rows of the picture)
const LEFT = 1195, RIGHT = 935, FADE = 180;
for (const [piece, y0, y1] of [["top", 0, LEFT], ["bottom", RIGHT - FADE, H]]) {
  const h = y1 - y0, rgba = Buffer.alloc(W * h * 4);
  for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, o = ((y - y0) * W + x) * 4;
    const right = ramp(x, W * 0.45, W * 0.55);
    const edge = LEFT + (RIGHT - LEFT) * right;
    const keep = piece === "top" ? ramp(edge - y, 0, FADE) : ramp(y - edge, -FADE, 0);
    const paper = inside[i] ? ramp(off(i), 6, 20) : 1;
    rgba[o] = data[i * 3]; rgba[o + 1] = data[i * 3 + 1]; rgba[o + 2] = data[i * 3 + 2];
    rgba[o + 3] = Math.round(255 * keep * paper);
  }
  const r = await sharp(rgba, { raw: { width: W, height: h, channels: 4 } }).resize(1248, Math.round(h * 1248 / W))
    .webp({ quality: 82, alphaQuality: 88, effort: 6 }).toFile(`${OUT}${piece}.webp`);
  console.log(piece, r.width, r.height, Math.round(r.size / 1024) + " KB");
}
