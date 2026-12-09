// Makes the pictures for the premium border "Carved window" (9 Dec 2026), from the Recraft draft
// jhyal-a-…-2 (words only, REST API: 35 units, crisp upscale 4, cut-out 10; prompt beside it in
// images/recraft-drafts/nepali/). Inspired by a Newari carved wooden window (ankhi jhyal), in a lighter
// graphic style: a lotus-petal cornice with carved corner scrolls and rosettes on top, a lozenge base with
// scrolls at the bottom, the middle open. The wood is deepened a little towards walnut (owner: walnut and
// gold). The cut-out is trusted; only the purest paper white is made see-through. Each piece is trimmed
// to what is drawn, top and bottom, so the card's paper shows between them.
//   node scripts/art/jhyal-frame.mjs
import sharp from "sharp";
const SRC = "images/recraft-drafts/nepali/jhyal-a-1796832348147-2";
const OUT = "public/art/frames/";
const W = 1248, SPLIT = 0.49;
const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rgb = sharp(SRC + "-crisp.webp").removeAlpha().modulate({ brightness: 0.78, saturation: 0.72 });
const { width: SW, height: SH } = await rgb.clone().metadata();
const raw = await rgb.raw().toBuffer();
const orig = await sharp(SRC + "-crisp.webp").removeAlpha().raw().toBuffer();   // for the paper-white test, before deepening
const api = await sharp(SRC + "-crisp-no-bg.webp").ensureAlpha().extractChannel(3).raw().toBuffer();
const out = Buffer.alloc(SW * SH * 4);
for (let i = 0; i < SW * SH; i++) {
  const a = (api[i] / 255) * (1 - sm(246, 252, Math.min(orig[i * 3], orig[i * 3 + 1], orig[i * 3 + 2])));
  if (a < 0.04) continue;
  out[i * 4] = raw[i * 3]; out[i * 4 + 1] = raw[i * 3 + 1]; out[i * 4 + 2] = raw[i * 3 + 2];
  out[i * 4 + 3] = Math.round(a * 255);
}
const H = Math.round(SH * (W / SW));
const whole = await sharp(out, { raw: { width: SW, height: SH, channels: 4 } }).resize(W, H, { kernel: "lanczos3" }).sharpen({ sigma: 0.6 }).raw().toBuffer();
const cut = Math.round(H * SPLIT);
const rows = (y0, y1) => { let first = -1, last = -1; for (let y = y0; y < y1; y++) { let any = false; for (let x = 0; x < W; x++) if (whole[(y * W + x) * 4 + 3] > 20) { any = true; break; } if (any) { if (first < 0) first = y; last = y; } } return [first, last + 1]; };
const [t0, t1] = rows(0, cut), [b0, b1] = rows(cut, H);
for (const [name, y0, y1] of [["top", t0, t1], ["bottom", b0, b1]]) {
  const buf = whole.subarray(y0 * W * 4, y1 * W * 4);
  const info = await sharp(buf, { raw: { width: W, height: y1 - y0, channels: 4 } }).webp({ quality: 80, alphaQuality: 86, effort: 6, smartSubsample: true }).toFile(`${OUT}carved-window-${name}.webp`);
  console.log(`carved-window-${name}.webp`, info.width, info.height, Math.round(info.size / 1024) + " KB");
}
