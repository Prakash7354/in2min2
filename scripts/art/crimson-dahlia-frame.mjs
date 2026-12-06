// Makes the pictures for the "Crimson dahlia" border, the third flagship design (6 Dec 2026),
// from Recraft draft dahlia-a-…-2 (REST API, paid units; prompt beside it in
// images/recraft-drafts/wedding/), enlarged by Recraft's crisp upscale (4 units) and cut
// out by Recraft's background removal (10 units), the same way as Blush rose
// (scripts/art/blush-rose-frame.mjs): Recraft's cut-out keeps every petal and gold leaf solid,
// then only plain paper-white is made see-through, and the white is taken out of soft edges.
//
// The cut is a step, not a straight line: the gold ferns on the left run down to about 70 %
// of the height, while the dahlias on the right start at about 45 %. So the top piece is the
// whole width down to 72 % with its right half below 45 % emptied, and the bottom piece is
// the whole width from 45 % with its left half above 72 % emptied. Nothing is in both. On a
// card the shape of the draft the two pieces sit exactly as painted; on a taller page the
// corners move apart and the CSS gold frame runs between (.ev-cdh* in event-view.css).
//   node scripts/art/crimson-dahlia-frame.mjs
import sharp from "sharp";

const D = "images/recraft-drafts/wedding/dahlia-a-1796587235068-2";
const OUT = "public/art/frames/";
const W = 1248;                                   // saved width: sharp on a phone (the card is at most 560 px)
const TOP_END = 0.72, BOTTOM_START = 0.45;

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
// top: right half below BOTTOM_START emptied; bottom: left half above TOP_END emptied
const inTop = (x, y) => y < topEnd && (x < W / 2 || y < bottomStart);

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
await piece(0, topEnd, inTop, "crimson-dahlia-top.webp");
await piece(bottomStart, H, (x, y) => !inTop(x, y), "crimson-dahlia-bottom.webp");
console.log(`whole ${W} x ${H}; top piece ${W} / ${topEnd}, bottom piece ${W} / ${H - bottomStart}`);
