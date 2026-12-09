// Makes the pictures for the premium border "Woven Dhaka" (9 Dec 2026), from the Recraft draft
// dhaka-c-…-2 (words only, REST API: 35 units, crisp upscale 4, cut-out 10; prompt beside it in
// images/recraft-drafts/nepali/): woven Dhaka bands of stepped temple triangles with a tassel fringe
// along the top and bottom, and airy corners of temple triangles and small flowers stepping down into
// each corner like a Dhaka sari's pallu (the first version, draft b-…-2, had kilim-like zigzag corners:
// the owner asked for a rework, 9 Dec 2026). One stray flower Recraft left in the middle is cleared. The cut-out is trusted (the white threads must
// stay solid); only the purest paper white is made see-through. Fine fringe threads are not despeckled.
//   node scripts/art/dhaka-frame.mjs
import sharp from "sharp";
const SRC = "images/recraft-drafts/nepali/dhaka-c-1796833036593-2";
const OUT = "public/art/frames/";
const W = 1248, SPLIT = 0.5;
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
for (let y = Math.round(H * 0.58); y < Math.round(H * 0.70); y++) for (let x = Math.round(W * 0.38); x < Math.round(W * 0.62); x++) whole[(y * W + x) * 4 + 3] = 0;   // the stray flower
const cut = Math.round(H * SPLIT);
const rows = (y0, y1) => { let first = -1, last = -1; for (let y = y0; y < y1; y++) { let any = false; for (let x = 0; x < W; x++) if (whole[(y * W + x) * 4 + 3] > 20) { any = true; break; } if (any) { if (first < 0) first = y; last = y; } } return [first, last + 1]; };
const [t0, t1] = rows(0, cut), [b0, b1] = rows(cut, H);
for (const [name, y0, y1] of [["top", t0, t1], ["bottom", b0, b1]]) {
  const buf = whole.subarray(y0 * W * 4, y1 * W * 4);
  const info = await sharp(buf, { raw: { width: W, height: y1 - y0, channels: 4 } }).webp({ quality: 78, alphaQuality: 84, effort: 6, smartSubsample: true }).toFile(`${OUT}woven-dhaka-${name}.webp`);
  console.log(`woven-dhaka-${name}.webp`, info.width, info.height, Math.round(info.size / 1024) + " KB");
}
