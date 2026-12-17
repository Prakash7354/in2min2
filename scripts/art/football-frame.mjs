// Premium football border from the owner's Nano Banana picture (17 Dec 2026, prompt 39), painted on navy:
// gold laurel with a ball, pennants and stars on top, fine gold lines down the sides, a trophy in laurel on a
// striped pitch at the foot. The navy is made see-through (anything brighter or more colourful stays), so it
// sits on any deep colour; cut into a top, a side rail (stretched on the card) and a bottom.
//   node scripts/art/football-frame.mjs
import sharp from "sharp";
const SRC = "images/borders/sport/football-premium-001.jpeg", OUT = "public/art/frames/";
const NAVY = [19, 39, 64], PIECES = { top: [0, 780], rail: [780, 1790], bottom: [1790, 2336] };
const ramp = (v, from, to) => Math.max(0, Math.min(1, (v - from) / (to - from)));
const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
for (const [piece, [y0, y1]] of Object.entries(PIECES)) {
  const h = y1 - y0, rgba = Buffer.alloc(W * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
    const i = ((y + y0) * W + x) * 3, o = (y * W + x) * 4;
    const off = Math.max(data[i] - 34, data[i + 1] - 54, data[i + 2] - 82);   // how far above the navy (and its grainy corners)
    const solid = ramp(off, 0, 80);
    for (let c = 0; c < 3; c++) rgba[o + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - (1 - solid) * NAVY[c]) / Math.max(solid, 0.2))));
    rgba[o + 3] = Math.round(255 * solid);
  }
  const r = await sharp(rgba, { raw: { width: W, height: h, channels: 4 } }).resize(1248, Math.round(h * 1248 / W))
    .webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`${OUT}football-premium-${piece}.webp`);
  console.log(piece, r.width, r.height, Math.round(r.size / 1024) + " KB");
}
