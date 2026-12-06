// Makes the pictures for the "Birthday blooms" border, the fifth flagship design (6 Dec 2026),
// from Recraft draft birthday-a-…-1 (REST API, paid units; prompt beside it in
// images/recraft-drafts/wedding/), enlarged by Recraft's crisp upscale (4 units) and cut
// out by Recraft's background removal (10 units), as for Crimson dahlia
// (scripts/art/crimson-dahlia-frame.mjs).
// The cut is a step, the other way round from Crimson dahlia: the big cluster is in the top
// right and runs down to about 58 % of the height, the one in the bottom left starts at about
// 40 %. So the top piece is the whole width down to 58 % with its left half below 40 % emptied,
// and the bottom piece is the whole width from 40 % with its right half above 58 % emptied.
//   node scripts/art/birthday-blooms-frame.mjs
import sharp from "sharp";

const D = "images/recraft-drafts/wedding/birthday-a-1796592297517-1";
const OUT = "public/art/frames/";
const W = 1248;                                   // saved width: sharp on a phone (the card is at most 560 px)
const TOP_END = 0.58, BOTTOM_START = 0.40;

const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const rgb = sharp(D + "-crisp.webp").removeAlpha();
const { width: SW, height: SH } = await rgb.clone().metadata();
const raw = await rgb.raw().toBuffer();
const api = await sharp(D + "-crisp-no-bg.webp").ensureAlpha().extractChannel(3).raw().toBuffer();

const out = Buffer.alloc(SW * SH * 4);
for (let i = 0; i < SW * SH; i++) {
  const r = raw[i * 3], g = raw[i * 3 + 1], b = raw[i * 3 + 2];
  const keep = 1 - sm(240, 251, Math.min(r, g, b));
  let a = (api[i] / 255) * keep;
  if (a < 0.04) a = 0;
  if (a === 0) continue;
  const un = (v) => (a >= 0.98 ? v : Math.round(clamp((v - 255 * (1 - a)) / a / 255) * 255));
  out[i * 4] = un(r); out[i * 4 + 1] = un(g); out[i * 4 + 2] = un(b);
  out[i * 4 + 3] = Math.round(a * 255);
}

const H = Math.round(SH * (W / SW));
const whole = await sharp(out, { raw: { width: SW, height: SH, channels: 4 } })
  .resize(W, H, { kernel: "lanczos3" }).sharpen({ sigma: 0.6 }).raw().toBuffer();

const topEnd = Math.round(H * TOP_END), bottomStart = Math.round(H * BOTTOM_START);
// top: left half below BOTTOM_START emptied; bottom: right half above TOP_END emptied
const inTop = (x, y) => y < topEnd && (x >= W / 2 || y < bottomStart);

async function piece(y0, y1, mine, name) {
  const buf = Buffer.alloc(W * (y1 - y0) * 4);
  for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
    if (!mine(x, y)) continue;
    const s = (y * W + x) * 4, d = ((y - y0) * W + x) * 4;
    whole.copy(buf, d, s, s + 4);
  }
  const info = await sharp(buf, { raw: { width: W, height: y1 - y0, channels: 4 } })
    .webp({ quality: 76, alphaQuality: 82, effort: 6, smartSubsample: true }).toFile(OUT + name);
  console.log(name, info.width, info.height, Math.round(info.size / 1024) + " KB");
}
await piece(0, topEnd, inTop, "birthday-blooms-top.webp");
await piece(bottomStart, H, (x, y) => !inTop(x, y), "birthday-blooms-bottom.webp");
console.log(`whole ${W} x ${H}; top piece ${W} / ${topEnd}, bottom piece ${W} / ${H - bottomStart}`);
