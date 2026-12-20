// The two Lhosar borders from the owner's Nano Banana pictures (16 Dec 2026): Tamang (Sonam) Lhosar, on
// bright green, and Tamu Lhosar, on cream. Never mix the two. Cut in four like the Peacock window: top,
// a middle piece, bottom, and a short length of the side posts that stretches between them.
//   node scripts/art/lhosar-frames.mjs
import sharp from "sharp";

const ramp = (v, from, to) => Math.max(0, Math.min(1, (v - from) / (to - from)));
// name, picture, trim round the edge, what is made see-through, rows [from, to] of each piece
const FRAMES = [
  ["tamang-lhosar", "tamang-lhosar-004.jpeg", 0, "green", { top: [0, 880], rail: [900, 1000], mid: [1160, 1545], bottom: [1930, 2720] }],
  ["tamu-lhosar", "tamu-lhosar-002 copy.jpeg", 40, "cream", { top: [40, 1050], rail: [962, 970], mid: [1085, 1940], bottom: [1940, 2680] }],
  // Gurung (Tamu) Lhosar, more pictures (17 Dec 2026): dancers and drummers, and rhododendrons with prayer flags.
  // The middle of each picture is empty, so the side rail is simply the rows between the top and bottom.
  ["gurung-lhosar", "gurung-lhosar-005.jpeg", 0, "green", { top: [0, 810], rail: [810, 1920], bottom: [1920, 2720] }],
  ["gurung-flags", "lhosar-006.jpeg", 0, "green", { top: [0, 1090], rail: [1090, 1690], bottom: [1690, 2720] }],
];

// Tamu Lhosar was painted with a cream margin and a thin line outside the posts: on dark colours they showed as two
// pale stripes (20 Dec 2026). The line goes, and the cream is opened from there inwards.
async function openEdges(png, piece) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info, LINE = 14, MARGIN = 46, cream = [243, 230, 202];
  const far = (i) => Math.max(...cream.map((v, c) => Math.abs(data[i * 4 + c] - v)));
  const seen = new Uint8Array(W * H), stack = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < LINE; x++) data[(y * W + x) * 4 + 3] = data[(y * W + W - 1 - x) * 4 + 3] = 0;
    stack.push(y * W + LINE, y * W + W - 1 - LINE);
  }
  // the same line runs across the very top and bottom
  if (piece === "top" || piece === "bottom") for (let y = 0; y < LINE; y++) for (let x = 0; x < W; x++) data[((piece === "top" ? y : H - 1 - y) * W + x) * 4 + 3] = 0;
  while (stack.length) {
    const i = stack.pop(), x = i % W;
    if (seen[i] || x < LINE || x > W - 1 - LINE || (x > MARGIN && x < W - 1 - MARGIN) || far(i) >= 34) continue;   // the margin only: the sky is pale too
    seen[i] = 1;
    data[i * 4 + 3] = Math.min(data[i * 4 + 3], Math.round(255 * ramp(far(i), 18, 34)));
    stack.push(x > 0 ? i - 1 : i, x < W - 1 ? i + 1 : i);
    if (i - W >= 0) stack.push(i - W);
    if (i + W < W * H) stack.push(i + W);
  }
  return sharp(data, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
}

// name the frames to cut as arguments; with none, every frame is cut
const ONLY = process.argv.slice(2);
for (const [name, file, trim, key, pieces] of FRAMES) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  const { data, info } = await sharp("images/borders/traditional/" + file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const rgba = Buffer.alloc(W * H * 4, 255);
  for (let i = 0; i < W * H; i++) data.copy(rgba, i * 4, i * 3, i * 3 + 3);

  if (key === "green") {
    const excess = (i) => data[i * 3 + 1] - Math.max(data[i * 3], data[i * 3 + 2]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let edge = false;   // beside the background: take the green cast out
      for (let dy = -2; dy <= 2 && !edge; dy++) for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && xx < W && yy >= 0 && yy < H && excess(yy * W + xx) > 170) { edge = true; break; }
      }
      if (edge) rgba[i * 4 + 1] = Math.min(data[i * 3 + 1], Math.max(data[i * 3], data[i * 3 + 2]) + 10);
      rgba[i * 4 + 3] = Math.round(255 * (1 - ramp(excess(i), 95, 175)));   // the flags' own green stays
    }
  } else {
    // only the cream joined to the middle of the card, so the pictures' own pale parts stay solid
    const start = (H >> 1) * W + (W >> 1);
    const bg = [0, 1, 2].map((c) => data[start * 3 + c]);
    const far = (i) => Math.max(...bg.map((v, c) => Math.abs(data[i * 3 + c] - v)));
    const seen = new Uint8Array(W * H), stack = [start];
    seen[start] = 1;
    while (stack.length) {
      const i = stack.pop(), x = i % W, a = ramp(far(i), 20, 56);
      rgba[i * 4 + 3] = Math.round(255 * a);
      if (a > 0 && a < 1) for (let c = 0; c < 3; c++) rgba[i * 4 + c] = Math.max(0, Math.min(255, Math.round(bg[c] + (data[i * 3 + c] - bg[c]) / a)));
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W])
        if (j >= 0 && j < W * H && !seen[j] && far(j) < 56) { seen[j] = 1; stack.push(j); }
    }
  }

  for (const [piece, [y0, y1]] of Object.entries(pieces)) {
    // the Tamu side posts stretch, so their piece keeps the two posts only (no lamps)
    if (name === "tamu-lhosar" && piece === "rail") for (let y = y0; y < y1; y++) for (let x = 176; x < W - 176; x++) rgba[(y * W + x) * 4 + 3] = 0;
    const cut = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).extract({ left: trim, top: y0, width: W - 2 * trim, height: y1 - y0 }).png().toBuffer();
    let art = await sharp(cut).resize(1248).png().toBuffer();
    if (name === "tamu-lhosar") art = await openEdges(art, piece);
    const r = await sharp(art).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`public/art/frames/${name}-${piece}.webp`);
    console.log(name, piece, r.width, r.height, Math.round(r.size / 1024) + " KB");
  }
}
