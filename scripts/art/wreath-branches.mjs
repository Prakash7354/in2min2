// The wreaths round a round photo (18 Dec 2026), from the owner's single branches painted on magenta
// (Nano Banana; docs/NANO-BANANA-PROMPTS.md). The magenta is cut out and each branch is laid along a
// circle twice, top left and bottom right. The gold ring is drawn in CSS, not here.
//   node scripts/art/wreath-branches.mjs
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const ramp = (v, from, to) => Math.max(0, Math.min(1, (v - from) / (to - from)));

// name, picture, the stem's end and the far leaf tip (pixels in the 2048 picture). Going from the first
// to the second round the circle clockwise, each branch bulges outwards. A new branch is one line here.
const BRANCHES = [
  ["rose", "wreath-branch-001-white-rose.jpeg", [1397, 1410], [866, 569]],
  ["marigold", "wreath-branch-002-marigold.jpeg", [747, 1430], [1417, 760]],
  ["holly", "wreath-branch-003-holly.jpeg", [787, 1447], [1436, 803]],
  ["forgetmenot", "wreath-branch-004-forget-me-not.jpeg", [808, 1440], [1384, 704]],
];

// The overlay is square; the photo inside it has radius RADIUS (event-view.css .ev-wreath matches: 14% each side).
const SIZE = 1000, RADIUS = 360, SPAN = 100, INSET = 8;
const MIDDLES = [222, 42];   // where each branch sits, in screen degrees (0 is right, 90 is down)

async function cutOut(file) {
  const { data, info } = await sharp("images/photos/painted/" + file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const rgba = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    let r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    const magenta = Math.min(r, b) - g;          // how much of the background is in this pixel
    if (magenta > 0) { r -= Math.round(magenta * 0.9); b -= Math.round(magenta * 0.9); }
    rgba.set([r, g, b, Math.round(255 * (1 - ramp(magenta, 40, 190)))], i * 4);
  }
  const png = await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
  return { png, width: info.width, height: info.height };
}

mkdirSync("public/art/wreath", { recursive: true });
const c = SIZE / 2;
const point = (deg) => [c + (RADIUS - INSET) * Math.cos((deg * Math.PI) / 180), c + (RADIUS - INSET) * Math.sin((deg * Math.PI) / 180)];

for (const [name, file, base, tip] of BRANCHES) {
  const art = await cutOut(file);
  const href = "data:image/png;base64," + art.png.toString("base64");
  const length = Math.hypot(tip[0] - base[0], tip[1] - base[1]);
  const angle = Math.atan2(tip[1] - base[1], tip[0] - base[0]);
  const placed = MIDDLES.map((middle) => {
    const p1 = point(middle - SPAN / 2), p2 = point(middle + SPAN / 2);
    const scale = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / length;
    const turn = ((Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) - angle) * 180) / Math.PI;
    return `<image href="${href}" width="${art.width}" height="${art.height}" transform="translate(${p1}) rotate(${turn}) scale(${scale}) translate(${-base[0]} ${-base[1]})"/>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}">${placed}</svg>`;
  const flat = await sharp(Buffer.from(svg), { unlimited: true }).png().toBuffer();
  const out = await sharp(flat).resize(720).webp({ quality: 86, alphaQuality: 92, effort: 6 }).toFile(`public/art/wreath/${name}.webp`);
  console.log(name, out.width, out.height, Math.round(out.size / 1024) + " KB");
}
