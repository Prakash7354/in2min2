// Borders from the owner's Nano Banana pictures painted on cream (16 Dec 2026): the plain cream is made
// see-through (only where it is joined up, so pale petals and icing stay solid) and each picture is split
// into a top, a bottom and a length of side decoration, like green-frames.mjs.
//   node scripts/art/cream-frames.mjs
import sharp from "sharp";

const ramp = (v, from, to) => Math.max(0, Math.min(1, (v - from) / (to - from)));
const LO = 5, HI = 38;   // how far from the cream a pixel is: see-through below LO, solid above HI

// name, picture, where the top ends, where the bottom starts, the side tile (its first row and height, and the
// columns it keeps: mostly just the frame lines, as repeated flowers look like wallpaper), and how far the cut
// edges of the flowers fade
const FRAMES = [
  ["cake", "birthday/birthday-cake-gifts.jpeg", 1400, 1636, 1110, 180, 284, 334, 110],
  ["spring", "floral/spring-garden.jpeg", 880, 1380, 1030, 100, 166, 214, 110],
  ["bougain", "floral/bougainvillea-frangipani.jpeg", 1120, 1220, 1060, 120, 102, 146, 60],
  ["frangi", "floral/frangipani-camellia-gold.jpeg", 1110, 1290, 1110, 180, 0, 220, 36],
];

for (const [name, file, topEnd, bottomStart, tileTop, tileH, x0, x1, FADE] of FRAMES) {
  const { data, info } = await sharp("images/borders/" + file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  // the cream: the middle value of a patch in the middle of the card
  const patch = [[], [], []];
  for (let y = H / 2 - 100; y < H / 2 + 100; y += 4) for (let x = W / 2 - 100; x < W / 2 + 100; x += 4)
    for (let c = 0; c < 3; c++) patch[c].push(data[(y * W + x) * 3 + c]);
  const bg = patch.map((v) => v.sort((a, b) => a - b)[v.length >> 1]);
  const far = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) far[i] = Math.max(Math.abs(data[i * 3] - bg[0]), Math.abs(data[i * 3 + 1] - bg[1]), Math.abs(data[i * 3 + 2] - bg[2]));

  // joined-up areas of near-cream: keep the big plain ones
  const clear = new Uint8Array(W * H), seen = new Uint8Array(W * H), stack = new Int32Array(W * H);
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || far[s] >= HI) continue;
    let n = 0, plain = 0; const area = [];
    stack[n++] = s; seen[s] = 1;
    while (n) {
      const i = stack[--n]; area.push(i); if (far[i] < 10) plain++;
      const x = i % W;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W])
        if (j >= 0 && j < W * H && !seen[j] && far[j] < HI) { seen[j] = 1; stack[n++] = j; }
    }
    if (area.length > 1500 && plain > area.length * 0.4) for (const i of area) clear[i] = 1;
  }

  const rgba = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const a = clear[i] ? ramp(far[i], LO, HI) : 1;
    for (let c = 0; c < 3; c++) rgba[i * 4 + c] = a > 0 && a < 1 ? Math.max(0, Math.min(255, Math.round(bg[c] + (data[i * 3 + c] - bg[c]) / a))) : data[i * 3 + c];
    rgba[i * 4 + 3] = Math.round(255 * a);
  }
  const cut = async (left, top, width, height, fade) => {
    const out = Buffer.alloc(width * height * 4);
    for (let y = 0; y < height; y++) {
      rgba.copy(out, y * width * 4, ((top + y) * W + left) * 4, ((top + y) * W + left + width) * 4);
      const k = fade === "foot" ? ramp(height - 1 - y, 0, FADE) : fade === "head" ? ramp(y, 0, FADE) : 1;
      // only the flowers fade: the frame lines at the sides run on into the side tile
      if (k < 1) for (let x = 0; x < width; x++) if (!((x >= x0 && x <= x1) || (x >= W - x1 && x <= W - x0))) out[(y * width + x) * 4 + 3] *= k;
    }
    return sharp(out, { raw: { width, height, channels: 4 } });
  };
  const save = async (piece, img, width) => {
    const r = await sharp(await img.png().toBuffer()).resize(width).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`public/art/frames/${name}-${piece}.webp`);
    console.log(name, piece, r.width, r.height, Math.round(r.size / 1024) + " KB", "cream", bg.join(","));
  };
  await save("top", await cut(0, 0, W, topEnd, "foot"), 1248);
  await save("bottom", await cut(0, bottomStart, W, H - bottomStart, "head"), 1248);
  const strip = await (await cut(x0, tileTop, x1 - x0, tileH)).png().toBuffer();
  const vine = await sharp({ create: { width: x1, height: tileH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: strip, top: 0, left: x0 }]).png().toBuffer();
  const flipped = await sharp(vine).flip().png().toBuffer();
  await save("vine", sharp({ create: { width: x1, height: tileH * 2, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: vine, top: 0, left: 0 }, { input: flipped, top: tileH, left: 0 }]), Math.round(x1 * 1248 / W));
}
