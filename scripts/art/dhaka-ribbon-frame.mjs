// Cuts the "Dhaka ribbons" border out of the owner's picture (16 Dec 2026): the plain slate-blue middle,
// the words, the photo and the cream outside are made see-through, so it sits on any colour.
// Three slices: top and bottom keep their shape; the middle stretches to the card's height.
//   node scripts/art/dhaka-ribbon-frame.mjs
import sharp from "sharp";
const SRC = "images/borders/traditional/dhaka-ribbon-source.png", OUT = "public/art/frames/dhaka-ribbon-";
const BOX = { left: 86, top: 40, width: 1322, height: 2850 }, TOP = 760, BOTTOM = 790;
const { data, info } = await sharp(SRC).extract(BOX).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
const slate = (i) => { const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2]; return r > 25 && r < 135 && g > 35 && g < 145 && b > 80 && b < 185 && b - r > 28 && g - r > -4 && g - r < 40 && b - g > 22; };
const cream = (i) => data[i * 3] > 232 && data[i * 3 + 1] > 222 && data[i * 3 + 2] > 200;
const clear = new Uint8Array(N);
function flood(seeds, ok) {
  const q = [];
  for (const s of seeds) if (!clear[s] && ok(s, s)) { clear[s] = 1; q.push(s); }
  while (q.length) { const i = q.pop(), x = i % W;
    for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !clear[j] && ok(j, i)) { clear[j] = 1; q.push(j); } }
}
const near = (a, b) => Math.abs(data[a * 3] - data[b * 3]) + Math.abs(data[a * 3 + 1] - data[b * 3 + 1]) + Math.abs(data[a * 3 + 2] - data[b * 3 + 2]) < 22;
// side seeds only where the ribbons are thin: elsewhere they would land on the pattern's own blue
const seeds = [];
for (let y = 200; y < H - 200; y += 40) for (const x of [300, W / 2, W - 300]) seeds.push(y * W + Math.round(x));
for (let y = 900; y < 1900; y += 25) for (const x of [6, 14, 24, W - 24, W - 14, W - 6]) seeds.push(y * W + x);
for (const y of [4, 10, H - 11, H - 5]) for (let x = W / 2 - 60; x <= W / 2 + 60; x += 20) seeds.push(y * W + x);
flood(seeds, (j, i) => slate(j) && near(i, j));
const edge = []; for (let x = 0; x < W; x++) edge.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) edge.push(y * W, y * W + W - 1);
flood(edge, (j) => cream(j));
// shave the blue-grey halo left round the gold lines and scrolls
for (let n = 0; n < 4; n++) {
  const add = [];
  for (let i = W; i < N - W; i++) if (!clear[i] && (clear[i - 1] || clear[i + 1] || clear[i - W] || clear[i + W]) && data[i * 3 + 2] - data[i * 3] > 6) add.push(i);
  for (const i of add) clear[i] = 1;
}
// keep only what reaches the outer edge: the words and the photo are islands in the middle
const seen = new Uint8Array(N);
for (let s = 0; s < N; s++) {
  if (seen[s] || clear[s]) continue;
  const comp = [s]; seen[s] = 1; let outer = false;
  for (let k = 0; k < comp.length; k++) { const i = comp[k], x = i % W, y = (i / W) | 0;
    if (x < 110 || x > W - 110 || y < 90 || y > H - 90) outer = true;
    for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !seen[j] && !clear[j]) { seen[j] = 1; comp.push(j); } }
  if (!outer || comp.length < 400) for (const i of comp) clear[i] = 1;
}
const alpha = Buffer.alloc(N); for (let i = 0; i < N; i++) alpha[i] = clear[i] ? 0 : 255;
const soft = await sharp(alpha, { raw: { width: W, height: H, channels: 1 } }).blur(0.8).extractChannel(0).raw().toBuffer();
const rgba = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) { rgba[i * 4] = data[i * 3]; rgba[i * 4 + 1] = data[i * 3 + 1]; rgba[i * 4 + 2] = data[i * 3 + 2]; rgba[i * 4 + 3] = soft[i]; }
for (const [name, y0, y1] of [["top", 0, TOP], ["mid", TOP, H - BOTTOM], ["bottom", H - BOTTOM, H]]) {
  const r = await sharp(rgba.subarray(y0 * W * 4, y1 * W * 4), { raw: { width: W, height: y1 - y0, channels: 4 } })
    .resize(1248, Math.round((y1 - y0) * 1248 / W)).webp({ quality: 82, alphaQuality: 86, effort: 6 }).toFile(`${OUT}${name}.webp`);
  console.log(name, r.width, r.height, Math.round(r.size / 1024) + " KB");
}
