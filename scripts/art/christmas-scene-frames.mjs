// Makes the pictures for the "Pine and presents" and "Baubles and candles" Christmas
// borders (3 Dec 2026), from the Recraft drafts the owner chose (A and D, with pieces of
// C for the dividers), all made through the paid REST API; originals and prompts are in
// images/recraft-drafts/festive/xmas2-*. The white paper is made see-through. A's gold
// line and the twinkling lights are drawn in CSS (.ev-xm* in event-view.css).
//   node scripts/art/christmas-scene-frames.mjs        (add --lights to print light positions)
import sharp from "sharp";

const DIR = "images/recraft-drafts/festive/", OUT = "public/art/frames/";
const A = DIR + "xmas2-a-1796330335061-1.webp";
const C = DIR + "xmas2-c-1796330346121-1.webp";
const D = DIR + "xmas2-d-1796330351301-1.webp";

const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// the connected patches of pixels that pass a test
function patches(w, h, test) {
  const seen = new Uint8Array(w * h), out = [];
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || !test(s)) continue;
    const part = [s]; seen[s] = 1;
    for (let k = 0; k < part.length; k++) {
      const i = part[k], x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j >= 0 && j < w * h && !seen[j] && test(j)) { seen[j] = 1; part.push(j); }
      }
    }
    out.push(part);
  }
  return out;
}

function paint(data, w, h, a) {
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const al = a[i] < 0.05 ? 0 : a[i];
    // take the white of the paper out of the soft edges, so dark cards get no pale rim
    for (let c = 0; c < 3; c++) out[i * 4 + c] = al ? Math.round(clamp((data[i * 3 + c] - 255 * (1 - al)) / Math.max(al, 0.3) / 255) * 255) : 0;
    out[i * 4 + 3] = Math.round(al * 255);
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

const pixels = (src, left, top, width, height) => sharp(src).extract({ left, top, width, height }).removeAlpha().raw().toBuffer();

// a rectangle of a draft with the white paper made see-through; `shape` keeps only what is inside it
async function piece(src, left, top, w, h, shape, paper = [7, 60]) {
  const data = await pixels(src, left, top, w, h);
  const a = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) a[i] = sm(...paper, 255 - Math.min(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]));
  // small bright spots inside baubles, ribbons and lights are not holes
  for (const p of patches(w, h, (i) => a[i] < 0.9)) {
    if (p.length < 420 && !p.some((i) => i % w === 0 || i % w === w - 1 || i < w || i >= w * (h - 1))) for (const i of p) a[i] = 1;
  }
  const png = await paint(data, w, h, a);
  if (!shape) return png;
  const mask = Buffer.from(`<svg width="${w}" height="${h}" viewBox="${left} ${top} ${w} ${h}">${shape}</svg>`);
  return sharp(png).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
}

async function write(buf, name) {
  const info = await sharp(buf).webp({ quality: 86, alphaQuality: 92, effort: 6 }).toFile(OUT + name);
  console.log(name, info.width, info.height);
}

// ── the corners ──
const aTop = await piece(A, 0, 0, 576, 640);
const aBottom = await piece(A, 208, 520, 624, 760);
const dTop = await piece(D, 0, 0, 832, 1080, `<polygon points="0,0 832,0 832,1080 560,1080 420,700 0,700"/>`, [16, 74]); // D has a pale mist behind its needles
const dBottom = await piece(D, 0, 792, 600, 488);
await write(aTop, "xmas-presents-top.webp");
await write(aBottom, "xmas-presents-bottom.webp");
await write(dTop, "xmas-candles-top.webp");
await write(dBottom, "xmas-candles-bottom.webp");

// ── the dividers ──
const canvas = (width, height) => sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } });
const compose = (width, height, layers) => canvas(width, height).composite(layers).png().toBuffer();
const resize = (buf, o) => sharp(buf).resize(o).png().toBuffer();
// a double gold line, strongest next to the gap left for what sits on it
const lines = (width, height, y, gap) => {
  const side = (width - gap) / 2;
  const rect = (x, g) => `<rect x="${x}" y="${y}" width="${side}" height="3" fill="url(#${g})"/><rect x="${x}" y="${y + 7}" width="${side}" height="1.6" fill="url(#${g})"/>`;
  return Buffer.from(`<svg width="${width}" height="${height}"><defs><linearGradient id="l"><stop offset="0" stop-color="#D9A441" stop-opacity="0"/><stop offset=".7" stop-color="#D9A441"/><stop offset="1" stop-color="#F0CB74"/></linearGradient><linearGradient id="r"><stop offset="0" stop-color="#F0CB74"/><stop offset=".3" stop-color="#D9A441"/><stop offset="1" stop-color="#D9A441" stop-opacity="0"/></linearGradient></defs>${rect(0, "l")}${rect(width - side, "r")}</svg>`);
};

// C's red bow: the biggest red patch, with the dark folds inside it
async function redBow() {
  const [left, top, w, h] = [278, 0, 276, 246];
  const data = await pixels(C, left, top, w, h);
  const red = (i) => data[i * 3] > 45 && data[i * 3] > 1.55 * data[i * 3 + 1] && data[i * 3] > 1.4 * data[i * 3 + 2];
  const bow = patches(w, h, red).sort((x, y) => y.length - x.length)[0];
  const a = new Float32Array(w * h);
  for (const i of bow) a[i] = 1;
  for (const p of patches(w, h, (i) => !a[i])) if (p.length < 500) for (const i of p) a[i] = 1;
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) { out.set(data.subarray(i * 3, i * 3 + 3), i * 4); out[i * 4 + 3] = a[i] * 255; }
  return sharp(await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer()).trim().png().toBuffer();
}
const bow = await resize(await redBow(), { height: 124 });
const bowW = (await sharp(bow).metadata()).width;
await write(await compose(720, 128, [{ input: lines(720, 128, 46, bowW - 30), left: 0, top: 0 }, { input: bow, left: Math.round((720 - bowW) / 2), top: 2 }]), "xmas-divider-bow.webp");

// C's presents standing on the line
const gifts = await sharp(await piece(C, 200, 1045, 436, 134,
  `<polygon points="232,1076 255,1060 276,1077 296,1055 322,1062 318,1090 345,1100 343,1108 369,1095 372,1060 396,1048 416,1066 441,1050 470,1061 466,1095 489,1108 478,1117 497,1106 496,1071 521,1064 541,1083 561,1053 597,1075 593,1099 615,1103 606,1114 634,1121 633,1179 200,1179 200,1108 233,1097 224,1084"/>`)).png().toBuffer();
await write(await compose(720, 146, [{ input: lines(720, 146, 132, 0), left: 0, top: 0 }, { input: gifts, left: 142, top: 0 }]), "xmas-divider-gifts.webp");

// D's ornaments hanging from the line on gold threads
const hang = [
  // [left, top, width, height in D, centre on the divider, length of thread, height drawn]
  [384, 200, 68, 66, 190, 26, 52], [313, 206, 50, 68, 268, 14, 70], [433, 238, 84, 108, 360, 22, 112],
  [666, 545, 40, 80, 452, 12, 80], [536, 325, 40, 42, 528, 34, 46],
];
const layers = [{ input: lines(720, 150, 4, 0), left: 0, top: 0 }];
for (const [l, t, w, h, x, thread, drawn] of hang) {
  const cutOut = await sharp(await piece(D, l, t, w, h)).raw().toBuffer();
  // keep only the ornament itself, not the threads and specks around it
  const main = new Set(patches(w, h, (i) => cutOut[i * 4 + 3] > 40).sort((p, q) => q.length - p.length)[0]);
  for (let i = 0; i < w * h; i++) if (!main.has(i)) cutOut[i * 4 + 3] = 0;
  const img = await resize(await sharp(cutOut, { raw: { width: w, height: h, channels: 4 } }).trim().png().toBuffer(), { height: drawn });
  const iw = (await sharp(img).metadata()).width;
  layers.push({ input: Buffer.from(`<svg width="3" height="${thread + 4}"><rect x=".5" width="1.8" height="${thread + 4}" fill="#E2B75A"/></svg>`), left: x - 1, top: 12 });
  layers.push({ input: img, left: Math.round(x - iw / 2), top: 12 + thread });
}
await write(await compose(720, 150, layers), "xmas-divider-ornaments.webp");

// where the twinkling lights go: spread out, only over dark green needles and leaves
if (process.argv.includes("--lights")) {
  for (const [name, buf, n] of [["presentsTop", aTop, 14], ["presentsBottom", aBottom, 14], ["candlesTop", dTop, 18], ["candlesBottom", dBottom, 8]]) {
    const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
    const green = [];
    for (let y = 12; y < info.height - 12; y += 5) for (let x = 12; x < info.width - 12; x += 5) {
      const i = (y * info.width + x) * 4, [r, g, b, al] = data.subarray(i, i + 4);
      if (al > 240 && g >= r && g < 135 && b < 130) green.push([x, y]);
    }
    const chosen = [green[Math.floor(green.length / 2)]];
    while (chosen.length < n) {
      let best, far = -1;
      for (const p of green) { const d = Math.min(...chosen.map((c) => (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2)); if (d > far) { far = d; best = p; } }
      chosen.push(best);
    }
    console.log(`  ${name}: [${chosen.map(([x, y]) => `[${Math.round(x / info.width * 100)},${Math.round(y / info.height * 100)}]`).join(",")}],`);
  }
}
