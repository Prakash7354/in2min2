// Panche baja border, third version (20 Dec 2026), the owner's choice from three of his Nano Banana pictures:
// the bottom (tall banana trees, pots, drums) from nepali-tradition-resources, on cream; the arch of horns from
// panche-baja-002 and the young peepal and banyan from panche-baja-leaves-001, both on magenta. A peepal winds
// round each banana trunk; up the sides a peepal climbs on the left and a banyan on the right. No flower ever grows
// from a peepal or banyan (owner's rule). Kept thin and calm (owner). Run from the repo root:
// node scripts/art/panche-baja-frames.mjs
import sharp from "sharp";

const DIR = "images/borders/set2/", W = 1530, Y0 = 850, H = 2720 - Y0;
const ramp = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
const blank = (w, h) => sharp({ create: { width: w, height: h, channels: 4, background: "#0000" } });
const raw = (b, w, h) => sharp(b, { raw: { width: w, height: h, channels: 4 } });
const px = (v) => Math.round((v * 1530) / 1449);

async function painting() {           // cream paper made see-through, old horn ends taken off above the fruit
  const { data } = await sharp(DIR + "nepali-tradition-resources.jpeg").removeAlpha().extract({ left: 0, top: Y0, width: W, height: H }).raw().toBuffer({ resolveWithObject: true });
  const bg = [data[(900 * W + 765) * 3], data[(900 * W + 765) * 3 + 1], data[(900 * W + 765) * 3 + 2]];
  const out = Buffer.alloc(W * H * 4), clear = new Uint8Array(W * H), stack = [];
  const far = (i) => Math.max(...[0, 1, 2].map((c) => Math.abs(data[i * 3 + c] - bg[c])));
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
  stack.push(900 * W + 765);
  while (stack.length) { const i = stack.pop(); if (i < 0 || i >= W * H || clear[i] || far(i) >= 30) continue; clear[i] = 1; const x = i % W; if (x > 0) stack.push(i - 1); if (x < W - 1) stack.push(i + 1); stack.push(i - W, i + W); }
  // the pale paint splashes round the drums showed as patches on dark colours: open the light ones joined to the cream
  const light = (i) => Math.min(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]) > 168 && far(i) < 70;
  const edge = [];
  for (let i = 0; i < W * H; i++) if (clear[i] && ((i / W) | 0) > H * 0.55) edge.push(i);
  while (edge.length) { const i = edge.pop(), x = i % W; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !clear[j] && ((j / W) | 0) > H * 0.55 && light(j)) { clear[j] = 1; edge.push(j); } }
  for (let i = 0; i < W * H; i++) {
    const R = data[i * 3], G = data[i * 3 + 1], B = data[i * 3 + 2], x = i % W, y = (i / W) | 0;
    let a = clear[i] ? (far(i) < 30 ? ramp(far(i), 10, 30) : ramp(far(i), 45, 70)) : far(i) < 30 ? ramp(far(i), 12, 30) : 1;
    if (y < 500 && (x < 520 || x > W - 520) && R > G + 14) a = 0;   // copper, flowers and bells only
    out.set([R, G, B, Math.round(255 * a)], i * 4);
  }
  // drop loose crumbs left above the trees
  const seen = new Uint8Array(W * 460);
  for (let s = 0; s < W * 460; s++) {
    if (seen[s] || out[s * 4 + 3] < 20) continue;
    const area = [s]; seen[s] = 1;
    for (let k = 0; k < area.length; k++) { const i = area[k], x = i % W; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * 460 && !seen[j] && out[j * 4 + 3] >= 20) { seen[j] = 1; area.push(j); } }
    if (area.length < 2500) for (const i of area) out[i * 4 + 3] = 0;
  }
  return raw(out, W, H).png().toBuffer();
}
async function sheetKeyed() {          // the sapling sheet, magenta made see-through
  const { data, info } = await sharp(DIR + "panche-baja-leaves-001.jpeg").removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    let R = data[i * 3], G = data[i * 3 + 1], B = data[i * 3 + 2];
    const m = Math.min(R, B) - G, pink = m > 40 && Math.abs(R - B) < 60;
    const a = pink ? 1 - ramp(m, 45, 190) : 1;
    if (m > 0 && Math.abs(R - B) < 60) { R -= m; B -= m; }
    out.set([R, G, B, Math.round(255 * a)], i * 4);
  }
  return { out, w: info.width, h: info.height };
}
const art = await painting(), sheet = await sheetKeyed();
const cut = async (x, y, w, h) => raw(sheet.out, sheet.w, sheet.h).extract({ left: px(x), top: px(y), width: px(w), height: px(h) }).png().toBuffer();
const BOX = 700;
const sprig = async (length, turn) => {       // the top of the young peepal, turned about the foot of its stem
  const top = await sharp(await cut(168, 1860, 465, 505)).resize({ height: length }).png().toBuffer(), m = await sharp(top).metadata();
  const pinned = await blank(BOX, BOX).composite([{ input: top, left: Math.round(BOX / 2 - m.width * 0.465), top: BOX / 2 - length }]).png().toBuffer();
  const t = await sharp(pinned).rotate(turn, { background: "#0000" }).png().toBuffer(), n = await sharp(t).metadata();
  return { t, w: n.width, h: n.height };
};
const flopped = async (x) => sharp(x).flop().png().toBuffer();
// the trees, a little smaller about their feet; pots and drums stay full size; peepal drawn afterwards at a readable size
const K = 0.76, SEAM = 1230, half = Math.round(W / 2), th = Math.round(SEAM * K), tw = Math.round(half * K), Y = SEAM - th + 40;
const side = async (x) => sharp(await sharp(art).extract({ left: x, top: 0, width: half, height: SEAM }).png().toBuffer()).resize(tw, th).png().toBuffer();
const trees = [{ input: await side(0), left: 0, top: Y }, { input: await side(W - half), left: W - tw, top: Y }];
const dome = (m) => [[30,1300],[75,1200],[135,1185],[158,1120],[232,1120],[270,1185],[350,1205],[375,1300]].map(([x,y]) => (m ? W - x : x) + "," + y).join(" ");
const mask = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><rect y="1270" width="' + W + '" height="' + (H - 1270) + '"/><polygon points="' + dome(false) + '"/><polygon points="' + dome(true) + '"/></svg>');
const pots = await sharp(art).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
const save = async (buf, name) => {
  const r = await sharp(buf).resize(1248).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toFile("public/art/frames/panche-baja3-" + name + ".webp");
  console.log(name, r.width, r.height, Math.round(r.size / 1024) + " KB");
};
const finish = async (behind, between, over, name) => {
  const full = await blank(W, H).composite([...behind, ...trees, ...between, { input: pots, left: 0, top: 0 }, ...over]).png().toBuffer();
  await save(await sharp(full).extract({ left: 0, top: Y, width: W, height: H - Y }).png().toBuffer(), name);
};
const svg = (body) => Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '">' + body + '</svg>');
const pair = async (b) => [{ input: b, left: 0, top: 0 }, { input: await flopped(b), left: 0, top: 0 }];

// a fine stem winding round each trunk
const TRUNK = 85, AMP = 46, P = 300, FOOT = 1210, HEAD = 560;
const sx = (y) => TRUNK + AMP * Math.sin((2 * Math.PI * (y - FOOT)) / P);
const front = (y) => Math.cos((2 * Math.PI * (y - FOOT)) / P) > 0 && y > 720;
const stem = async (wantFront) => {
  let body = "";
  for (let y = HEAD; y < FOOT; y += 8) if (front(y + 4) === wantFront) body += '<path d="M' + sx(y) + " " + y + " L" + sx(y + 9) + " " + (y + 9) + '" stroke="#4f4a24" stroke-width="10" stroke-linecap="round"/><path d="M' + sx(y) + " " + y + " L" + sx(y + 9) + " " + (y + 9) + '" stroke="#93904a" stroke-width="6" stroke-linecap="round"/>';
  return sharp(svg(body)).png().toBuffer();
};
const leaves = [];
for (const [y, len, turn] of [[1110, 170, 44], [910, 185, 40], [740, 160, 36]]) {
  const s = await sprig(len, turn), left = Math.round(sx(y) - s.w / 2), top = Math.round(y - s.h / 2);
  const cx = Math.max(0, -left);
  const input = await sharp(s.t).extract({ left: cx, top: 0, width: s.w - cx, height: s.h }).png().toBuffer();
  leaves.push({ input, left: left + cx, top }, { input: await flopped(input), left: W - (left + cx) - (s.w - cx), top });
}
await finish(await pair(await stem(false)), await pair(await stem(true)), leaves, "bottom");

const T = 820, CW = 260, STEM = 56;
const shoot = async (crop, base, length, turn) => {
  const top = await sharp(await cut(...crop)).resize({ height: length }).png().toBuffer(), m = await sharp(top).metadata();
  const pinned = await blank(460, 460).composite([{ input: top, left: Math.round(230 - m.width * base), top: 230 - length }]).png().toBuffer();
  const t = await sharp(pinned).rotate(turn, { background: "#0000" }).png().toBuffer(), n = await sharp(t).metadata();
  return { t, w: n.width, h: n.height };
};
const column = async (crop, base, bark) => {
  const sxr = (y) => STEM + 12 * Math.sin((2 * Math.PI * y) / T);
  const line = Array.from({ length: 97 }, (_, i) => { const y = (i * T * 3) / 96; return sxr(y).toFixed(1) + "," + y.toFixed(1); }).join(" ");
  const layers = [{ input: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="' + CW + '" height="' + T * 3 + '" fill="none"><polyline points="' + line + '" stroke="#4f4a24" stroke-width="7"/><polyline points="' + line + '" stroke="' + bark + '" stroke-width="4"/></svg>'), left: 300, top: 300 }];
  for (let k = 2; k >= 0; k--) for (const [at, length, turn] of [[650, 140, -34], [390, 165, 34], [130, 150, -30]]) {
    const s = await shoot(crop, base, length, turn);
    layers.push({ input: s.t, left: Math.round(sxr(at + k * T) - s.w / 2) + 300, top: Math.round(at + k * T - s.h / 2) + 300 });
  }
  const big = await blank(CW + 600, T * 3 + 600).composite(layers).png().toBuffer();
  return sharp(big).extract({ left: 300, top: 300 + T, width: CW, height: T }).png().toBuffer();
};
const peepal = await column([168, 1860, 465, 505], 0.465, "#8d8a45"), banyan = await column([822, 1870, 450, 485], 0.5, "#8a6a3e");
const rail = await blank(W, T).composite([{ input: peepal, left: 0, top: 0 }, { input: await flopped(banyan), left: W - CW, top: 0 }]).png().toBuffer();
await save(rail, "rail");
// top: the arch alone, with just a small peepal sprig each side of the garland
const topH = px(1048), pk = await sharp(DIR + "panche-baja-002.jpeg").removeAlpha().extract({ left: 0, top: 0, width: W, height: topH }).raw().toBuffer();
const o = Buffer.alloc(W * topH * 4);
for (let i = 0; i < W * topH; i++) {
  let R = pk[i * 3], G = pk[i * 3 + 1], B = pk[i * 3 + 2];
  const m = Math.min(R, B) - G, pink = m > 40 && Math.abs(R - B) < 60, a = pink ? 1 - ramp(m, 45, 190) : 1;
  if (m > 0 && Math.abs(R - B) < 60) { R -= m; B -= m; }
  const x = i % W, y = (i / W) | 0, vine = y >= px(978) && (x < px(126) || x > W - px(126));
  o.set([R, G, B, vine ? 0 : Math.round(255 * a)], i * 4);
}
const sprigTop = await sharp(await cut(440, 1215, 255, 190)).resize(170).rotate(62, { background: "#0000" }).png().toBuffer(), am = await sharp(sprigTop).metadata();
const top = await blank(W, topH).composite([{ input: sprigTop, left: px(530), top: px(285) }, { input: await flopped(sprigTop), left: W - px(530) - am.width, top: px(285) }, { input: await raw(o, W, topH).png().toBuffer(), left: 0, top: 0 }]).png().toBuffer();
await save(top, "top");
