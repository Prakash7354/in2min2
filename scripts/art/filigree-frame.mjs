// Makes the pictures for the "Hibiscus and gold filigree" border (9 Dec 2026) from the owner's Ornate Gold Floral
// Filigree Collection-2 (images/borders/gold/): the left-hand corners are cut out of the chequered background and
// mirrored so both sides match; the side vines and dividers in the sheet are left out of the corners.
//   node scripts/art/filigree-frame.mjs
import sharp from "sharp";

const SRC = "images/borders/gold/Ornate Gold Floral Filigree Collection-2.png", OUT = "public/art/frames/";
const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// the pale chequered background made see-through (white and light grey squares); cream petals inside the art are kept
function cut(data, w, h) {
  const a = new Float32Array(w * h), sat = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    sat[i] = Math.max(r, g, b) - Math.min(r, g, b);
    a[i] = Math.max(sm(26, 52, sat[i]), 1 - sm(150, 190, 0.3 * r + 0.59 * g + 0.11 * b));
  }
  const seen = new Uint8Array(w * h);
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || a[s] >= 0.9) continue;
    const part = [s]; seen[s] = 1;
    let total = 0, edge = false;
    for (let k = 0; k < part.length; k++) {
      const i = part[k], x = i % w, y = (i / w) | 0;
      total += sat[i];
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge = true;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && !seen[j] && a[j] < 0.9) { seen[j] = 1; part.push(j); }
    }
    if (!edge && part.length < 1400 && total / part.length > 30) for (const i of part) a[i] = 1;   // cream petals and highlights inside the art
  }
  const seen2 = new Uint8Array(w * h);
  for (let s = 0; s < w * h; s++) {   // stray specks of the old chequers
    if (seen2[s] || a[s] < 0.08) continue;
    const part = [s]; seen2[s] = 1;
    for (let k = 0; k < part.length; k++) {
      const i = part[k], x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && !seen2[j] && a[j] >= 0.08) { seen2[j] = 1; part.push(j); }
    }
    if (part.length < 220) for (const i of part) a[i] = 0;
  }
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const al = a[i] < 0.08 ? 0 : a[i];
    for (let c = 0; c < 3; c++) out[i * 4 + c] = al ? Math.round(clamp((data[i * 3 + c] - 244 * (1 - al)) / Math.max(al, 0.35) / 255) * 255) : 0;
    out[i * 4 + 3] = Math.round(al * 255);
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

// a corner: the cut-out kept only inside the rectangles given (picture coordinates)
async function corner(left, top, width, height, rects) {
  const data = await sharp(SRC).extract({ left, top, width, height }).removeAlpha().raw().toBuffer();
  const mask = Buffer.from(`<svg width="${width}" height="${height}" viewBox="${left} ${top} ${width} ${height}">${rects.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join("")}</svg>`);
  return sharp(await cut(data, width, height)).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
}
const canvas = (w, h) => sharp({ create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } });

async function save(name, left, top, w, h, rects) {
  const l = await corner(left, top, w, h, rects);
  const r = await sharp(l).flop().png().toBuffer();
  await canvas(w * 2, h).composite([{ input: l, left: 0, top: 0 }, { input: r, left: w, top: 0 }]).webp({ quality: 88, alphaQuality: 95, effort: 6 }).toFile(OUT + name);
  console.log(name, w * 2, h);
}
await save("gold-filigree-top.webp", 0, 0, 470, 400, [[0, 0, 470, 118], [0, 118, 440, 76], [0, 194, 110, 206]]);
await save("gold-filigree-bottom.webp", 0, 640, 395, 384, [[0, 820, 395, 204], [0, 640, 110, 180]]);
