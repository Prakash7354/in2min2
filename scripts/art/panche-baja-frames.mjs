// Panche baja border, second version (20 Dec 2026), from two of the owner's Nano Banana pictures on magenta:
// panche-baja-002 (the frame: two whole narsingha horns, banana plants, instruments) and panche-baja-leaves-001
// (painted peepal bunches and young peepal and banyan saplings). Leafy stems grow up the sides; no flower ever
// grows from peepal or banyan (owner's rule). Run from the repo root: node scripts/art/panche-baja-frames.mjs
import sharp from "sharp";

const DIR = "images/borders/set2/";
const px = (v) => Math.round((v * 1530) / 1449);           // measured on a 1449 px wide view
const ramp = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
const raw = (b, w, h) => sharp(b, { raw: { width: w, height: h, channels: 4 } });
const blank = (w, h) => sharp({ create: { width: w, height: h, channels: 4, background: "#0000" } });

// magenta made see-through; only magenta-hued pixels (red and blue alike) joined to it are softened, so pink flowers stay solid
async function keyed(file) {
  const { data, info } = await sharp(DIR + file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, m = new Int16Array(W * H), soft = new Uint8Array(W * H), stack = [];
  for (let i = 0; i < W * H; i++) {
    const R = data[i * 3], G = data[i * 3 + 1], B = data[i * 3 + 2];
    m[i] = Math.min(R, B) - G;
    if (m[i] > 150 && Math.abs(R - B) < 60) { soft[i] = 1; stack.push(i); }
  }
  while (stack.length) {
    const i = stack.pop(), x = i % W;
    for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W])
      if (j >= 0 && j < W * H && !soft[j] && m[j] > 30 && Math.abs(data[j * 3] - data[j * 3 + 2]) < 55) { soft[j] = 1; stack.push(j); }
  }
  const out = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    let R = data[i * 3], G = data[i * 3 + 1], B = data[i * 3 + 2];
    const x = i % W;
    const edge = soft[i] || [2, -2, 2 * W, -2 * W].some((d) => soft[i + d] && x > 1 && x < W - 2);
    const a = soft[i] ? 1 - ramp(m[i], 45, 190) : 1;
    if (edge && m[i] > 0) { R -= m[i]; B -= m[i]; }           // no pink fringe
    out.set([R, G, B, Math.round(255 * a)], i * 4);
  }
  return { out, W, H };
}
const piece = (s, x, y, w, h) => raw(s.out, s.W, s.H).extract({ left: x, top: y, width: w, height: h }).png().toBuffer();
const hole = (x, y, w, h) => ({ input: { create: { width: w, height: h, channels: 4, background: "#000" } }, left: x, top: y, blend: "dest-out" });
const save = async (buf, name) => {
  const r = await sharp(buf).resize(1248).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toFile(`public/art/frames/panche-baja2-${name}.webp`);
  console.log(name, r.width, r.height, Math.round(r.size / 1024) + " KB");
};

const frame = await keyed("panche-baja-002.jpeg"), sheet = await keyed("panche-baja-leaves-001.jpeg");
const W = frame.W;
const part = async (x, y, w, h, width, turn = 0, mirror = false) => {
  let b = await piece(sheet, px(x), px(y), px(w), px(h));
  if (mirror) b = await sharp(b).flop().png().toBuffer();
  b = await sharp(b).resize(width).png().toBuffer();
  if (turn) b = await sharp(b).rotate(turn, { background: "#0000" }).png().toBuffer();
  return b;
};

// ── top: the arch down to the ends of the horns, with peepal leaves behind the bunches and the garland ──
const topH = px(1048);
const arch = await sharp(await piece(frame, 0, 0, W, topH)).composite([hole(0, px(978), px(126), topH - px(978)), hole(W - px(126), px(978), px(126), topH - px(978))]).png().toBuffer();
const corner = await part(115, 1205, 580, 610, 620), cornerR = await sharp(corner).flop().png().toBuffer();
const arm = await part(440, 1215, 255, 190, 215, 62), armR = await sharp(arm).flop().png().toBuffer();
const am = await sharp(arm).metadata();
await save(await blank(W, topH).composite([
  { input: corner, left: 0, top: px(20) }, { input: cornerR, left: W - 620, top: px(20) },
  { input: arm, left: px(520), top: px(285) }, { input: armR, left: W - px(520) - am.width, top: px(285) },
  { input: arch, left: 0, top: 0 },
]).png().toBuffer(), "top");

// ── bottom: banana plants, pots and instruments (the thin vine above the leaves is left out) ──
const from = px(1462);
// the vine's last stalk and its two flowers, traced on a 2x crop starting at y 1500
const stalk = [[80, 0], [320, 0], [345, 235], [282, 250], [278, 415], [262, 448], [236, 420], [225, 290], [232, 270], [190, 130], [80, 110]].map(([x, y]) => [x / 2, Math.max(0, y / 2 + 1500 - from)]);
const pts = (mirror) => stalk.map(([x, y]) => (mirror ? W - x : x) + "," + y).join(" ");
const vine = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${frame.H - from}"><polygon points="${pts(false)}"/><polygon points="${pts(true)}"/></svg>`);
await save(await sharp(await piece(frame, 0, from, W, frame.H - from)).composite([{ input: vine, blend: "dest-out" }]).png().toBuffer(), "bottom");

// ── sides: one unbroken young stem up each side, painted leafy shoots branching off it; peepal on the left,
// banyan on the right, never mixed on one stem. The tile repeats without a join. ──
const T = 640, CW = 330, STEM = 92, BOX = 460;
const shoot = async (x, y, w, h, base, length, turn) => {      // a sapling's leafy top, turned about the foot of its stem
  const top = await sharp(await piece(sheet, px(x), px(y), px(w), px(h))).resize({ height: length }).png().toBuffer();
  const m = await sharp(top).metadata();
  const pinned = await blank(BOX, BOX).composite([{ input: top, left: Math.round(BOX / 2 - m.width * base), top: BOX / 2 - length }]).png().toBuffer();
  const turned = await sharp(pinned).rotate(turn, { background: "#0000" }).png().toBuffer();
  const n = await sharp(turned).metadata();
  return { input: turned, half: Math.round(n.width / 2), width: n.width, height: n.height };
};
const stemX = (y) => STEM + 16 * Math.sin((2 * Math.PI * y) / T);
const column = async (crop, bark) => {
  const line = Array.from({ length: 97 }, (_, i) => { const y = (i * T * 3) / 96; return stemX(y).toFixed(1) + "," + y.toFixed(1); }).join(" ");
  const stem = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${T * 3}" fill="none" stroke-linejoin="round"><polyline points="${line}" stroke="#4f4a24" stroke-width="10"/><polyline points="${line}" stroke="${bark}" stroke-width="6"/></svg>`);
  // [height on the stem, length, turn]: uneven, so it does not look stamped
  const plan = [[120, 215, 38], [268, 190, -40], [430, 225, 33], [590, 180, -34]];
  const layers = [];
  for (let k = 2; k >= 0; k--)
    for (const [at, length, turn] of [...plan].reverse()) {     // lower shoots first, so upper leaves lie over them
      const y = at + k * T, s = await shoot(...crop, length, turn);
      const left = Math.round(stemX(y) - s.half), top = y - s.half;
      const x0 = Math.max(0, -left), y0 = Math.max(0, -top), w = Math.min(s.width - x0, CW - Math.max(0, left)), h = Math.min(s.height - y0, T * 3 - Math.max(0, top));
      if (w > 0 && h > 0) layers.push({ input: await sharp(s.input).extract({ left: x0, top: y0, width: w, height: h }).png().toBuffer(), left: Math.max(0, left), top: Math.max(0, top) });
    }
  const tall = await blank(CW, T * 3).composite([{ input: stem, left: 0, top: 0 }, ...layers]).png().toBuffer();
  return sharp(tall).extract({ left: 0, top: T, width: CW, height: T }).png().toBuffer();
};
const left = await column([168, 1860, 465, 505, 0.465], "#8d8a45");
const right = await sharp(await column([822, 1870, 450, 485, 0.5], "#8a6a3e")).flop().png().toBuffer();
await save(await blank(W, T).composite([{ input: left, left: 0, top: 0 }, { input: right, left: W - CW, top: 0 }]).png().toBuffer(), "rail");
