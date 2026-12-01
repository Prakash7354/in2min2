// Makes the website pictures for the "Watercolour garden frame" border from the owner's
// images/Elegant Watercolour Floral Gold Frame.png (1 Dec 2026). The original has a gold
// wash behind the flowers and a black middle, so the flowers, leaves and gold lines are
// kept (what differs from their surroundings), the wash and the middle are made see-through,
// and the colours are softened towards ivory so it sits quietly on a page.
//   node scripts/art/watercolour-frame.mjs
import sharp from "sharp";
const SRC = "images/Elegant Watercolour Floral Gold Frame.png", OUT = "public/art/frames/";
const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const blur = await sharp(SRC).removeAlpha().blur(28).raw().toBuffer();
const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const out = Buffer.alloc(W * H * 4);
const SOFT = 0.3;                       // how far the colours move towards ivory
const IV = [247, 239, 222];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x;
  const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
  const diff = (Math.abs(r - blur[i * 3]) + Math.abs(g - blur[i * 3 + 1]) + Math.abs(b - blur[i * 3 + 2])) / 3;
  const L = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
  // how far out from the middle: the glow round the black middle is dropped
  const e = Math.hypot((x - W / 2) / (W * 0.46), (y - H / 2) / (H * 0.42));
  const inner = sm(0.78, 1.0, e);
  // the glow round the black middle is dark brown (red well above green, green well above blue, not bright)
  const mxc = Math.max(r, g, b), mnc = Math.min(r, g, b), sat = (mxc - mnc) / (mxc || 1);
  const brown = r > g * 1.25 && L < 0.5 && sat < 0.82 ? 1 : 0;
  const edge = sm(0, 26, Math.min(x, y, W - 1 - x, H - 1 - y)); // the picture's own rim
  // stains at the picture's rim, where there are no flowers
  const stain = (y < 60 && ((x > 470 && x < 870) || x < 90)) || y > H - 40 ? 0 : 1;
  // near the middle only bright things (gold lines, light petals) stay: the dark smudges there are the old glow
  const dark = e < 1.0 ? sm(0.5, 0.64, L) : 1;
  let a = sm(10, 38, diff) * sm(0.16 + 0.2 * (1 - inner), 0.34 + 0.2 * (1 - inner), L) * inner * edge * stain * dark * (1 - sm(0, 1, brown));
  // softer colour: a little grey and a little ivory
  const gr = 0.3 * r + 0.59 * g + 0.11 * b;
  const mix = (c, ch) => Math.round((c * 0.82 + gr * 0.18) * (1 - SOFT) + IV[ch] * SOFT);
  out[i * 4] = mix(r, 0); out[i * 4 + 1] = mix(g, 1); out[i * 4 + 2] = mix(b, 2); out[i * 4 + 3] = Math.round(a * 255);
}
const full = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).resize({ width: 700 }).png().toBuffer({ resolveWithObject: true });
const k = 700 / W, topH = Math.round(650 * k), botFrom = Math.round(1010 * k), h = full.info.height;
const webp = { quality: 80, alphaQuality: 90, effort: 6 };
await sharp(full.data).extract({ left: 0, top: 0, width: 700, height: topH }).webp(webp).toFile(OUT + "watercolour-top.webp");
await sharp(full.data).extract({ left: 0, top: botFrom, width: 700, height: h - botFrom }).webp(webp).toFile(OUT + "watercolour-bottom.webp");
console.log("top", 700, topH, "bottom", 700, h - botFrom);
