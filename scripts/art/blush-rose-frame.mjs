// Makes the pictures for the "Blush rose" border, the second flagship design (6 Dec 2026),
// from Recraft draft blush-a-…-2 (REST API, paid units; prompt beside it in
// images/recraft-drafts/wedding/), enlarged by Recraft's crisp upscale (4 units) and cut
// out by Recraft's background removal (10 units).
//
// Why Recraft's cut-out and not "white becomes see-through" (the Christmas bow's way): the pale
// pink petals are nearly white, so a colour-based cut made the big rose see-through. Recraft's
// cut-out keeps every petal solid; then, only where the picture is still plain paper-white (the
// white inside the gold line-art leaves, and a thin white rim), it is made see-through, and the
// colour at soft edges has the white taken out so no pale halo shows on ivory.
//
// The picture is cut in half at 50 % (the left vine ends and the right sprig starts exactly
// there), so a card the shape of the draft shows both pieces joined, and a taller page shows
// roses at the top, roses at the bottom, and the CSS gold frame between (.ev-br* in event-view.css).
//   node scripts/art/blush-rose-frame.mjs
import sharp from "sharp";

const D = "images/recraft-drafts/wedding/blush-a-1796578860072-2";
const OUT = "public/art/frames/";
const W = 1248;                                   // saved width: sharp on a phone (the card is at most 560 px)

const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const rgb = sharp(D + "-crisp.webp").removeAlpha();
const info = await rgb.clone().metadata();
const { width: SW, height: SH } = info;
const raw = await rgb.raw().toBuffer();
const api = await sharp(D + "-crisp-no-bg.webp").ensureAlpha().extractChannel(3).raw().toBuffer();

const out = Buffer.alloc(SW * SH * 4);
for (let i = 0; i < SW * SH; i++) {
  const r = raw[i * 3], g = raw[i * 3 + 1], b = raw[i * 3 + 2];
  // paper white (the inside of the line-art leaves, the thin rim): 240 and below stays, 251 and above goes
  const keep = 1 - sm(240, 251, Math.min(r, g, b));
  let a = (api[i] / 255) * keep;
  if (a < 0.04) a = 0;
  if (a === 0) continue;
  // colour with the white taken out where the edge is soft
  const un = (v) => (a >= 0.98 ? v : Math.round(clamp((v - 255 * (1 - a)) / a / 255) * 255));
  out[i * 4] = un(r); out[i * 4 + 1] = un(g); out[i * 4 + 2] = un(b);
  out[i * 4 + 3] = Math.round(a * 255);
}

const scale = W / SW;
const H = Math.round(SH * scale);
const half = Math.round(H / 2);
const whole = await sharp(out, { raw: { width: SW, height: SH, channels: 4 } })
  .resize(W, H, { kernel: "lanczos3" }).raw().toBuffer();

async function piece(top, height, name) {
  const buf = await sharp(whole, { raw: { width: W, height: H, channels: 4 } })
    .extract({ left: 0, top, width: W, height })
    .webp({ quality: 74, alphaQuality: 82, effort: 6, smartSubsample: true }).toFile(OUT + name);
  console.log(name, buf.width, buf.height, Math.round(buf.size / 1024) + " KB");
}
await piece(0, half, "blush-rose-top.webp");
await piece(half, H - half, "blush-rose-bottom.webp");
console.log(`aspect ratio of each piece: ${W} / ${half}`);
