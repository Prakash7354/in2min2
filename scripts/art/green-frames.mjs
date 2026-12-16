// Borders from the owner's Nano Banana pictures on plain green (16 Dec 2026): the green is cut out and
// each picture is split into a top, a bottom and a length of the side decoration that repeats between
// them (mirrored end to end, so there is no join).
//   node scripts/art/green-frames.mjs
import sharp from "sharp";

const ramp = (v, from, to) => Math.max(0, Math.min(1, (v - from) / (to - from)));

// name, picture, where the top ends, where the bottom starts, and the side tile: its first row, height and width
const FRAMES = [
  ["tihar", "tihar-001.jpeg", 900, 2290, 1000, 1150, 140],
  ["eid", "eid-001.jpeg", 1370, 1900, 1510, 250, 130],
];

for (const [name, file, topEnd, bottomStart, tileTop, tileH, tileW] of FRAMES) {
  const { data, info } = await sharp("images/borders/festive/" + file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const excess = (i) => data[i * 3 + 1] - Math.max(data[i * 3], data[i * 3 + 2]);   // how much greener than anything else

  const rgba = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    // pixels beside the background carry some of its green: take it out, leaving the painted leaves alone
    let edge = false;
    for (let dy = -2; dy <= 2 && !edge; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && xx < W && yy >= 0 && yy < H && excess(yy * W + xx) > 150) { edge = true; break; }
    }
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    rgba[i * 4] = r;
    rgba[i * 4 + 1] = edge ? Math.min(g, Math.max(r, b) + 10) : g;
    rgba[i * 4 + 2] = b;
    rgba[i * 4 + 3] = Math.round(255 * (1 - ramp(excess(i), 50, 160)));
  }
  const all = () => sharp(rgba, { raw: { width: W, height: H, channels: 4 } });
  const save = async (piece, img, width) => {
    const r = await sharp(await img.png().toBuffer()).resize(width).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`public/art/frames/${name}-${piece}.webp`);
    console.log(name, piece, r.width, r.height, Math.round(r.size / 1024) + " KB");
  };
  await save("top", all().extract({ left: 0, top: 0, width: W, height: topEnd }), 1248);
  await save("bottom", all().extract({ left: 0, top: bottomStart, width: W, height: H - bottomStart }), 1248);
  const vine = await all().extract({ left: 0, top: tileTop, width: tileW, height: tileH }).png().toBuffer();
  const flipped = await sharp(vine).flip().png().toBuffer();
  await save("vine", sharp({ create: { width: tileW, height: tileH * 2, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: vine, top: 0, left: 0 }, { input: flipped, top: tileH, left: 0 }]), Math.round(tileW * 1248 / W));
}
