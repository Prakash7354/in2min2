// Cuts the "Peacock window" border out of the owner's Nano Banana picture (16 Dec 2026): the bright green
// is made see-through. Four pieces: top and bottom keep their shape, the middle flourish sits at the
// centre of the card, and a plain strip of the side rails stretches between them.
//   node scripts/art/peacock-window-frame.mjs
import sharp from "sharp";
const SRC = "images/borders/traditional/ankhijhyal-peacock-frame.jpeg", OUT = "public/art/frames/peacock-window-";
const BOX = { left: 60, top: 55, width: 1410, height: 2612 };   // the frame, centred, without the green margin
const { data, info } = await sharp(SRC).extract(BOX).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const rgba = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
  const spill = g - Math.max(r, b);                          // how much greener than anything in the art
  const a = Math.max(0, Math.min(1, (150 - spill) / 100));   // solid up to 50, gone from 150
  rgba[i * 4] = r;
  // gold mixed with the background turns olive: warm it back (the sage leaves are not warm, so they stay)
  rgba[i * 4 + 1] = spill > 38 || (g > r && r > b + 25) ? Math.round(Math.max(r, b) * 0.86) : g;
  rgba[i * 4 + 2] = b;
  rgba[i * 4 + 3] = Math.round(a * 255);
}
// rows of the cut picture: [from, to]
for (const [name, y0, y1] of [["top", 0, 753], ["rail", 875, 935], ["mid", 1085, 1529], ["bottom", H - 750, H]]) {
  const r = await sharp(rgba.subarray(y0 * W * 4, y1 * W * 4), { raw: { width: W, height: y1 - y0, channels: 4 } })
    .resize(1248, Math.round((y1 - y0) * 1248 / W)).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`${OUT}${name}.webp`);
  console.log(name, r.width, r.height, Math.round(r.size / 1024) + " KB");
}
