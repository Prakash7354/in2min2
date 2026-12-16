// Two Christmas borders from the owner's Nano Banana pictures (16 Dec 2026), each cut into a top and a bottom.
// Christmas lights keeps its own deep green (the glow can't be cut out): the middle edge of each piece fades
// into that green, which the border paints behind the words.
// Winter watercolour: the ivory paper is made see-through, so it sits on light colours.
//   node scripts/art/christmas-gemini-frames.mjs
import sharp from "sharp";
const DIR = "images/borders/festive/", OUT = "public/art/frames/";

const ramp = (v, from, to) => Math.max(0, Math.min(1, (v - from) / (to - from)));

async function cut(src, name, left, width, pieces, alphaAt) {
  const { data, info } = await sharp(DIR + src).extract({ left, top: 0, width, height: 2336 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  for (const [piece, y0, y1] of pieces) {
    const h = y1 - y0, rgba = Buffer.alloc(W * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
      const i = (y + y0) * W + x, o = (y * W + x) * 4;
      rgba[o] = data[i * 3]; rgba[o + 1] = data[i * 3 + 1]; rgba[o + 2] = data[i * 3 + 2];
      rgba[o + 3] = Math.round(255 * Math.max(0, Math.min(1, alphaAt(data, i, x, y, W, h, piece))));
    }
    const r = await sharp(rgba, { raw: { width: W, height: h, channels: 4 } }).resize(1248, Math.round(h * 1248 / W))
      .webp({ quality: 82, alphaQuality: 88, effort: 6 }).toFile(`${OUT}${name}-${piece}.webp`);
    console.log(name, piece, r.width, r.height, Math.round(r.size / 1024) + " KB");
  }
}

// deep green: solid, fading over the last 160 rows towards the middle, and a soft fade across the centre
await cut("chrismas-card-border.jpeg", "xmas-lights", 0, 1752, [["top", 0, 1290], ["bottom", 1290, 2336]], (d, i, x, y, W, h, piece) => {
  const edge = ramp(piece === "top" ? h - y : y, 0, 300);
  const art = Math.abs(d[i * 3] - 14) + Math.abs(d[i * 3 + 2] - 38) + Math.max(0, d[i * 3 + 1] - 75);   // how unlike the green
  // towards the middle only the painted things stay; soft ramps, so no box shows behind the words
  const middle = ramp(Math.min(x, W - x), W * 0.1, W * 0.32) * (piece === "top" ? ramp(y, h * 0.3, h * 0.65) : ramp(h - y, h * 0.4, h * 0.8));
  return edge * (1 - middle * (1 - Math.min(1, art / 70)));
});
// ivory paper: see-through where it is paper, solid where it is painted
const PAPER = [247, 246, 241];
await cut("chrismas-card-waterpaint.jpeg", "xmas-water", 56, 1640, [["top", 0, 1520], ["bottom", 1520, 2336]], (d, i, x, y, W, h, piece) => {
  const off = Math.max(PAPER[0] - d[i * 3], PAPER[1] - d[i * 3 + 1], PAPER[2] - d[i * 3 + 2]);
  return Math.min(1, (off - 9) / 38) * ramp(piece === "top" ? h - y : y, 0, 130);
});
