// Makes the pictures for the "Golden poinsettia" Christmas border (3 Dec 2026) from two
// Recraft drafts made through the paid REST API (originals and prompts in
// images/recraft-drafts/festive/). The owner chose frame A, with some pieces of C:
// C's gold bow sits at the top of the frame and a bauble at the bottom, and both
// dividers are cut from C. The side lines are drawn in CSS (.ev-gp* in event-view.css).
//   node scripts/art/gold-poinsettia-frame.mjs
import sharp from "sharp";

const DIR = "images/recraft-drafts/festive/", OUT = "public/art/frames/";
const A = DIR + "xmas-frame-a-1796329388886-1.webp";
const C = DIR + "xmas-frame-c-1796329441568-1.webp";
const W = 416, H = 400; // one corner: half the width of the 832 x 1280 original

const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// The drafts' leaves came out olive. Turn the olive (not the gold, which is more orange,
// nor the bright highlights) towards a deep holly green.
function deepenGreen(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (!d || max !== r && max !== g) return [r, g, b];
  const hue = max === r ? 60 * ((g - b) / d) : 60 * ((b - r) / d + 2);
  const w = sm(36, 46, hue) * (1 - sm(100, 120, hue)) * (1 - sm(185, 235, max));
  if (w <= 0) return [r, g, b];
  const h = hue + (118 - hue) * 0.8 * w, s = Math.min(1, (d / max) * (1 + 0.05 * w)), v = max * (1 - 0.14 * w);
  const f = (n) => { const k = (n + h / 60) % 6; return v * (1 - s * clamp(Math.min(k, 4 - k))); };
  return [f(5), f(3), f(1)].map(Math.round);
}

// the pale, colourless background of a drawing made see-through
function cut(data, w, h) {
  const sat = new Float32Array(w * h), a = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    sat[i] = Math.max(r, g, b) - Math.min(r, g, b);
    a[i] = Math.max(sm(10, 52, sat[i]), 1 - sm(170, 212, 0.3 * r + 0.59 * g + 0.11 * b));
  }
  // small cream highlights inside petals, ribbon and baubles are not holes: fill them back in
  const seen = new Uint8Array(w * h);
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || a[s] >= 0.9) continue;
    const part = [s]; seen[s] = 1;
    let total = 0, edge = false;
    for (let k = 0; k < part.length; k++) {
      const i = part[k], x = i % w, y = (i / w) | 0;
      total += sat[i];
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge = true;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j >= 0 && j < w * h && !seen[j] && a[j] < 0.9) { seen[j] = 1; part.push(j); }
      }
    }
    if (!edge && part.length < 900 && total / part.length > 12) for (const i of part) a[i] = 1;
  }
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const al = a[i] < 0.08 ? 0 : a[i];
    // take the white of the old background out of the soft edges, so dark cards get no pale rim
    const rgb = [0, 1, 2].map((c) => (al ? Math.round(clamp((data[i * 3 + c] - 244 * (1 - al)) / Math.max(al, 0.35) / 255) * 255) : 0));
    out.set(al ? deepenGreen(...rgb) : rgb, i * 4);
    out[i * 4 + 3] = Math.round(al * 255);
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

async function piece(src, left, top, width, height) {
  const data = await sharp(src).extract({ left, top, width, height }).removeAlpha().raw().toBuffer();
  return cut(data, width, height);
}

// a cut piece kept only inside a shape drawn in the original picture's own coordinates
async function shaped(src, left, top, width, height, shape) {
  const mask = Buffer.from(`<svg width="${width}" height="${height}" viewBox="${left} ${top} ${width} ${height}">${shape}</svg>`);
  return sharp(await piece(src, left, top, width, height)).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
}

async function save(width, height, layers, name) {
  await canvas(width, height).composite(layers).webp({ quality: 88, alphaQuality: 95, effort: 6 }).toFile(OUT + name);
  console.log(name, width, height);
}

const resize = (buf, width) => sharp(buf).resize({ width }).png().toBuffer();
const canvas = (width, height) => sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } });
// ── the pieces taken from draft C ──
const bow = await shaped(C, 310, 20, 212, 204, `<polygon points="322,24 343,22 366,29 386,47 398,65 434,65 455,45 478,28 507,23 514,33 521,65 520,97 505,115 492,126 497,160 507,190 516,206 495,192 485,223 465,198 445,170 427,140 421,108 412,106 408,135 390,170 367,198 345,223 340,195 319,203 329,180 345,152 362,130 329,126 311,97 311,65 316,37"/>`);
// the bow's left half is the cleaner one: mirror it (its middle is at x 106 of the piece)
const half = await sharp(bow).extract({ left: 0, top: 0, width: 106, height: 204 }).png().toBuffer();
const evenBow = await canvas(212, 204).composite([{ input: half, left: 0, top: 0 }, { input: await sharp(half).flop().png().toBuffer(), left: 106, top: 0 }]).png().toBuffer();
const bauble = await shaped(C, 93, 86, 77, 94, `<circle cx="131.3" cy="140.6" r="36.6"/><rect x="121" y="91" width="21" height="18" rx="4"/><circle cx="131" cy="91" r="5"/>`);
// the flower with its pine needles, fading out all round
const sprig = await shaped(C, 332, 1112, 170, 162,
  `<defs><radialGradient id="f" gradientUnits="userSpaceOnUse" cx="417" cy="1200" r="86"><stop offset=".78"/><stop offset="1" stop-opacity="0"/></radialGradient></defs><rect x="332" y="1112" width="170" height="162" fill="url(#f)"/>`);

// a double gold line, strongest in the middle, with a gap for what sits on it
const lines = (width, height, y, gap) => {
  const side = (width - gap) / 2;
  const rect = (x, grad) => [0, 7].map((d, i) => `<rect x="${x}" y="${y + d}" width="${side}" height="${i ? 1.6 : 3}" fill="url(#${grad})"/>`).join("");
  return Buffer.from(`<svg width="${width}" height="${height}"><defs><linearGradient id="l"><stop offset="0" stop-color="#D9922F" stop-opacity="0"/><stop offset=".7" stop-color="#D9922F"/><stop offset="1" stop-color="#F0BC60"/></linearGradient><linearGradient id="r"><stop offset="0" stop-color="#F0BC60"/><stop offset=".3" stop-color="#D9922F"/><stop offset="1" stop-color="#D9922F" stop-opacity="0"/></linearGradient></defs>${rect(0, "l")}${rect(width - side, "r")}</svg>`);
};

// ── the dividers: the flower on a line (under the names, and every fourth section), and three baubles hanging from a line ──
await save(720, 138, [
  { input: lines(720, 138, 66, 128), left: 0, top: 0 },
  { input: await resize(sprig, 144), left: 288, top: 0 },
], "gold-poinsettia-divider-flower.webp");
const big = await resize(bauble, 62), small = await resize(bauble, 40);
await save(720, 82, [
  { input: lines(720, 82, 3, 0), left: 0, top: 0 },
  { input: big, left: 329, top: 5 },
  { input: small, left: 264, top: 5 },
  { input: small, left: 416, top: 5 },
], "gold-poinsettia-divider-baubles.webp");

// ── the frame: A's left corners, mirrored so both sides match, with C's bow and bauble in the middle gaps ──
async function corners(top, extra, name) {
  const left = await piece(A, 0, top, W, H);
  const right = await sharp(left).flop().png().toBuffer();
  await save(W * 2, H, [{ input: left, left: 0, top: 0 }, { input: right, left: W, top: 0 }, extra], name);
}
await corners(0, { input: await resize(evenBow, 136), left: 348, top: 10 }, "gold-poinsettia-frame-top.webp");
await corners(1280 - H, { input: await resize(bauble, 66), left: 383, top: 286 }, "gold-poinsettia-frame-bottom.webp");

// the little gold holly scrolls half way down each side
const mid = await piece(A, 0, 515, 140, 245);
await save(W * 2, 245, [{ input: mid, left: 0, top: 0 }, { input: await sharp(mid).flop().png().toBuffer(), left: W * 2 - 140, top: 0 }], "gold-poinsettia-frame-middle.webp");

// ── "Golden holly": the same art in green and gold. Only the reds change (the gold is more orange). ──
function toEmerald(r, g, b) {
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  if (!d || max !== r) return [r, g, b];
  const hue = (60 * ((g - b) / d) + 360) % 360;
  const w = (hue < 180 ? 1 - sm(13, 24, hue) : sm(320, 340, hue)) * sm(0.35, 0.55, d / max);
  if (w <= 0) return [r, g, b];
  const s = Math.min(1, (d / max) * 1.12), v = max * (1 - 0.3 * w);
  const f = (n) => { const k = (n + 146 / 60) % 6; return v * (1 - s * clamp(Math.min(k, 4 - k))); };
  const green = [f(5), f(3), f(1)];
  return [r, g, b].map((x, i) => Math.round(x * (1 - w) + green[i] * w));
}
for (const n of ["frame-top", "frame-middle", "frame-bottom", "divider-flower", "divider-baubles"]) {
  const { data, info } = await sharp(`${OUT}gold-poinsettia-${n}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) data.set(toEmerald(data[i], data[i + 1], data[i + 2]), i);
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 88, alphaQuality: 95, effort: 6 }).toFile(`${OUT}gold-holly-${n}.webp`);
  console.log(`gold-holly-${n}.webp`);
}
