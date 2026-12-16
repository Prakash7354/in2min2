// Two New Year borders from the owner's Nano Banana pictures (16 Dec 2026), each cut into a top and a bottom.
// The dark navy is made see-through (anything brighter or more colourful than it stays), so they sit on any
// deep colour; the glows stay soft.
//   node scripts/art/newyear-gemini-frames.mjs
import sharp from "sharp";
const DIR = "images/borders/festive/", OUT = "public/art/frames/", SPLIT = 1170, H = 2336, NAVY = [14, 21, 40];
const ramp = (v, from, to) => Math.max(0, Math.min(1, (v - from) / (to - from)));

for (const [src, name] of [["newyear-card-border.jpeg", "ny-champagne"], ["newyear-celebration.jpeg", "ny-colour"]]) {
  const { data, info } = await sharp(DIR + src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  for (const [piece, y0, y1] of [["top", 0, SPLIT], ["bottom", SPLIT, H]]) {
    const h = y1 - y0, rgba = Buffer.alloc(W * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
      const i = ((y + y0) * W + x) * 3, o = (y * W + x) * 4;
      const off = Math.max(data[i] - 24, data[i + 1] - 34, data[i + 2] - 60);   // how far above the navy
      const solid = ramp(off, 0, 90);
      // take the navy back out of the half see-through pixels, so glows stay bright instead of grey
      for (let c = 0; c < 3; c++) rgba[o + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - (1 - solid) * NAVY[c]) / Math.max(solid, 0.2))));
      rgba[o + 3] = Math.round(255 * solid * ramp(piece === "top" ? h - y : y, 0, 60));
    }
    const r = await sharp(rgba, { raw: { width: W, height: h, channels: 4 } }).resize(1248, Math.round(h * 1248 / W))
      .webp({ quality: 82, alphaQuality: 88, effort: 6 }).toFile(`${OUT}${name}-${piece}.webp`);
    console.log(name, piece, r.width, r.height, Math.round(r.size / 1024) + " KB");
  }
}
