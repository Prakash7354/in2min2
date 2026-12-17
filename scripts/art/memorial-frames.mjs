// Two memorial borders from the owner's Nano Banana pictures (17 Dec 2026): Lily arch (001, on magenta, with
// a fine grey line frame) and White lotus (002, on green). The flat colour is made see-through; each picture
// is cut into a top, a side rail (stretched between them) and a bottom.
//   node scripts/art/memorial-frames.mjs
import sharp from "sharp";

const ramp = (v, from, to) => Math.max(0, Math.min(1, (v - from) / (to - from)));
// name, picture, flat colour, rows [from, to] of the top, the side rail and the bottom
const FRAMES = [
  ["lily-arch", "memorial-001.jpeg", "magenta", { top: [0, 1400], rail: [1400, 2380], bottom: [2380, 2720] }],
  ["white-lotus", "memorial-002jpeg.jpeg", "green", { top: [0, 800], rail: [800, 1930], bottom: [1930, 2720] }],
];

for (const [name, file, key, pieces] of FRAMES) {
  const { data, info } = await sharp("images/borders/memorial/" + file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  // how much like the flat colour a pixel is (white and grey petals score 0)
  const excess = key === "green"
    ? (i) => data[i * 3 + 1] - Math.max(data[i * 3], data[i * 3 + 2])
    : (i) => Math.min(data[i * 3], data[i * 3 + 2]) - data[i * 3 + 1];
  const [lo, hi, edgeAt] = key === "green" ? [50, 160, 150] : [70, 190, 170];
  const rgba = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    let edge = false;   // beside the background: take its colour cast out
    for (let dy = -2; dy <= 2 && !edge; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && xx < W && yy >= 0 && yy < H && excess(yy * W + xx) > edgeAt) { edge = true; break; }
    }
    let r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    if (edge) { if (key === "green") g = Math.min(g, Math.max(r, b) + 10); else { r = Math.min(r, g + 10); b = Math.min(b, g + 10); } }
    rgba[i * 4] = r; rgba[i * 4 + 1] = g; rgba[i * 4 + 2] = b;
    rgba[i * 4 + 3] = Math.round(255 * (1 - ramp(excess(i), lo, hi)));
  }
  for (const [piece, [y0, y1]] of Object.entries(pieces)) {
    const cut = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).extract({ left: 0, top: y0, width: W, height: y1 - y0 }).png().toBuffer();
    const r = await sharp(cut).resize(1248).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`public/art/frames/${name}-${piece}.webp`);
    console.log(name, piece, r.width, r.height, Math.round(r.size / 1024) + " KB");
  }
}
