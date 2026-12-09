// Makes the pictures for the premium border "Woven Dhaka" (9 Dec 2026), from the Recraft draft
// dhaka-b-…-2 (words only, REST API: 35 units, crisp upscale 4, cut-out 10; prompt beside it in
// images/recraft-drafts/nepali/): woven Dhaka bands of stepped temple triangles with a tassel fringe
// along the top and bottom, and richer woven corners. The cut-out is trusted (the white threads must
// stay solid); only the purest paper white is made see-through. Fine fringe threads are not despeckled.
//   node scripts/art/dhaka-frame.mjs
import sharp from "sharp";
const SRC = "images/recraft-drafts/nepali/dhaka-b-1796830641582-2";
const OUT = "public/art/frames/";
const W = 1248, SPLIT = 0.62;
const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rgb = sharp(SRC + "-crisp.webp").removeAlpha();
const { width: SW, height: SH } = await rgb.clone().metadata();
const raw = await rgb.raw().toBuffer();
const api = await sharp(SRC + "-crisp-no-bg.webp").ensureAlpha().extractChannel(3).raw().toBuffer();
const out = Buffer.alloc(SW * SH * 4);
for (let i = 0; i < SW * SH; i++) {
  const a = (api[i] / 255) * (1 - sm(246, 252, Math.min(raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2])));
  if (a < 0.04) continue;
  const un = (v) => (a >= 0.98 ? v : Math.round(clamp((v - 255 * (1 - a)) / a / 255) * 255));
  out[i * 4] = un(raw[i * 3]); out[i * 4 + 1] = un(raw[i * 3 + 1]); out[i * 4 + 2] = un(raw[i * 3 + 2]);
  out[i * 4 + 3] = Math.round(a * 255);
}
const H = Math.round(SH * (W / SW));
const whole = await sharp(out, { raw: { width: SW, height: SH, channels: 4 } }).resize(W, H, { kernel: "lanczos3" }).sharpen({ sigma: 0.6 }).raw().toBuffer();
const cut = Math.round(H * SPLIT);
for (const [name, y0, y1] of [["top", 0, cut], ["bottom", cut, H]]) {
  const buf = whole.subarray(y0 * W * 4, y1 * W * 4);
  const info = await sharp(buf, { raw: { width: W, height: y1 - y0, channels: 4 } }).webp({ quality: 78, alphaQuality: 84, effort: 6, smartSubsample: true }).toFile(`${OUT}woven-dhaka-${name}.webp`);
  console.log(`woven-dhaka-${name}.webp`, info.width, info.height, Math.round(info.size / 1024) + " KB");
}
