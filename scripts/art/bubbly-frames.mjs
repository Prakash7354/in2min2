// Makes the pictures for the two "bubbly" birthday borders (9 Dec 2026), from Recraft drafts
// bubbly-b-…-1 (peonies, anemones and lilac blooms with gold balloons) and bubbly-c-…-1 (cream,
// yellow and dusty-pink roses with rose-gold balloons), each with a pair of champagne flutes
// (REST API, paid units; prompts beside them in images/recraft-drafts/wedding/). Each is enlarged by
// Recraft's crisp upscale (4 units) and cut out by its background removal (10 units).
// The cut-out is trusted as it is (no "near-white becomes see-through" step: the flutes and white
// blossoms must stay solid on a dark page); only the edge pixels have the white taken out of them.
// One garland sweeps from the top-left corner along the top; another rises from the bottom-right
// corner up the right edge, so each is cut in a step. Nothing is in both pieces.
//   node scripts/art/bubbly-frames.mjs
import sharp from "sharp";

const OUT = "public/art/frames/";
const W = 1248;
const clamp = (x) => Math.max(0, Math.min(1, x));

const JOBS = [
  { src: "images/recraft-drafts/wedding/bubbly-b-1796748390783-1", name: "bubbly-blooms", topEnd: 0.52, bottomStart: 0.14,
    inTop: (x, y, w, h) => (y < h * 0.52 && x < w * 0.78) || y < h * 0.14 },
  { src: "images/recraft-drafts/wedding/bubbly-c-1796748391651-1", name: "bubbly-roses", topEnd: 0.80, bottomStart: 0.14,
    inTop: (x, y, w, h) => (y < h * 0.80 && x < w * 0.3) || (y < h * 0.52 && x < w * 0.78) || y < h * 0.14 },
];

for (const job of JOBS) {
  const rgb = sharp(job.src + "-crisp.webp").removeAlpha();
  const { width: SW, height: SH } = await rgb.clone().metadata();
  const raw = await rgb.raw().toBuffer();
  const api = await sharp(job.src + "-crisp-no-bg.webp").ensureAlpha().extractChannel(3).raw().toBuffer();
  const out = Buffer.alloc(SW * SH * 4);
  for (let i = 0; i < SW * SH; i++) {
    let a = api[i] / 255;
    if (a < 0.04) continue;
    const un = (v) => (a >= 0.98 ? v : Math.round(clamp((v - 255 * (1 - a)) / a / 255) * 255));
    out[i * 4] = un(raw[i * 3]); out[i * 4 + 1] = un(raw[i * 3 + 1]); out[i * 4 + 2] = un(raw[i * 3 + 2]);
    out[i * 4 + 3] = Math.round(a * 255);
  }
  const H = Math.round(SH * (W / SW));
  const whole = await sharp(out, { raw: { width: SW, height: SH, channels: 4 } })
    .resize(W, H, { kernel: "lanczos3" }).sharpen({ sigma: 0.6 }).raw().toBuffer();
  const topEnd = Math.round(H * job.topEnd), bottomStart = Math.round(H * job.bottomStart);
  const piece = async (y0, y1, mine, file) => {
    const buf = Buffer.alloc(W * (y1 - y0) * 4);
    for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
      if (!mine(x, y)) continue;
      const s = (y * W + x) * 4, d = ((y - y0) * W + x) * 4;
      whole.copy(buf, d, s, s + 4);
    }
    const info = await sharp(buf, { raw: { width: W, height: y1 - y0, channels: 4 } })
      .webp({ quality: 78, alphaQuality: 84, effort: 6, smartSubsample: true }).toFile(OUT + file);
    console.log(file, info.width, info.height, Math.round(info.size / 1024) + " KB");
  };
  await piece(0, topEnd, (x, y) => job.inTop(x, y, W, H), `${job.name}-top.webp`);
  await piece(bottomStart, H, (x, y) => !job.inTop(x, y, W, H), `${job.name}-bottom.webp`);
  console.log(`${job.name}: whole ${W} x ${H}`);
}
