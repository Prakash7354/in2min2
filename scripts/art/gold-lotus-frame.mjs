// Makes the pictures for the "Golden lotus" border from the Recraft draft the owner chose
// (frame A2, 3 Dec 2026, generated through the paid REST API; original and prompt kept in
// images/recraft-drafts/gold/). The best corner at the top and at the bottom is cut out,
// the pale chequered background is made see-through, and the corner is mirrored so both
// sides match. The side lines are drawn in CSS (.ev-gl* in event-view.css).
//   node scripts/art/gold-lotus-frame.mjs
import sharp from "sharp";

const SRC = "images/recraft-drafts/gold/heirloom-frame-a-1796318116240-2.webp", OUT = "public/art/frames/";
const W = 416, H = 400; // one corner: half the width of the 832 x 1280 original

const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// the colourless background of a drawing made see-through
function cut(data, W, H) {
  const sat = new Float32Array(W * H), a = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    sat[i] = Math.max(r, g, b) - Math.min(r, g, b);
    // the background is white and pale grey squares: no colour and light
    a[i] = Math.max(sm(7, 48, sat[i]), 1 - sm(170, 212, 0.3 * r + 0.59 * g + 0.11 * b));
  }
  // small cream highlights inside petals and leaves are not holes: fill them back in
  const seen = new Uint8Array(W * H);
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || a[s] >= 0.9) continue;
    const part = [s]; seen[s] = 1;
    let total = 0, edge = false;
    for (let k = 0; k < part.length; k++) {
      const i = part[k], x = i % W, y = (i / W) | 0;
      total += sat[i];
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) edge = true;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
        if (j >= 0 && j < W * H && !seen[j] && a[j] < 0.9) { seen[j] = 1; part.push(j); }
      }
    }
    // cream has some colour; a gap between curls shows the colourless background
    if (!edge && part.length < 700 && total / part.length > 7) for (const i of part) a[i] = 1;
  }
  const out = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const al = a[i] < 0.06 ? 0 : a[i];
    // take the white of the old background out of the soft edges, so dark cards get no pale rim
    for (let c = 0; c < 3; c++) out[i * 4 + c] = al ? Math.round(clamp((data[i * 3 + c] - 246 * (1 - al)) / Math.max(al, 0.35) / 255) * 255) : 0;
    // the palest highlights and rims turn warm cream, which reads as gold on dark cards
    const r = out[i * 4], g = out[i * 4 + 1], b = out[i * 4 + 2];
    const pale = sm(170, 225, b) * sm(200, 235, Math.min(r, g));
    [247, 222, 168].forEach((v, c) => { out[i * 4 + c] = Math.round(out[i * 4 + c] * (1 - pale) + v * pale); });
    out[i * 4 + 3] = Math.round(al * 255);
  }
  return sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
}

async function corner(top, name) {
  const data = await sharp(SRC).extract({ left: 0, top, width: W, height: H }).removeAlpha().raw().toBuffer();
  const left = await cut(data, W, H);
  const right = await sharp(left).flop().png().toBuffer();
  await sharp({ create: { width: W * 2, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: left, left: 0, top: 0 }, { input: right, left: W, top: 0 }])
    .webp({ quality: 88, alphaQuality: 95, effort: 6 }).toFile(OUT + name);
  console.log(name, W * 2, H);
}

// The two dividers the owner chose (3 Dec 2026): the middle band of each draft, without
// the corners Recraft drew round it. "line" goes between sections, "scroll" under the names.
async function divider(file, box, name) {
  const src = "images/recraft-drafts/gold/" + file;
  const { width, height } = await sharp(src).metadata();
  const area = { left: Math.round(width * box[0]), top: Math.round(height * box[1]), width: Math.round(width * (box[2] - box[0])), height: Math.round(height * (box[3] - box[1])) };
  const data = await sharp(src).extract(area).removeAlpha().raw().toBuffer();
  const clear = await cut(data, area.width, area.height);
  const trimmed = await sharp(clear).trim().png().toBuffer();
  const info = await sharp(trimmed).resize({ width: 720, withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 95, effort: 6 }).toFile(OUT + name);
  console.log(name, info.width, info.height);
}

await divider("gold-lotus-divider-horizontal-1796320449617-1.webp", [0.095, 0.27, 0.905, 0.72], "gold-lotus-divider-line.webp");
await divider("gold-lotus-divider-horizontal-small-1796320457914-1.webp", [0.01, 0.27, 0.99, 0.72], "gold-lotus-divider-scroll.webp");

await corner(0, "gold-lotus-frame-top.webp");
await corner(1280 - H, "gold-lotus-frame-bottom.webp");
