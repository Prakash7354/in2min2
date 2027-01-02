// "Example invitation" social pictures (2 Jan 2027): a stock photo of a person holding a phone (owner's Canva Pro pictures in
// images/photos, never committed) with a real in2min2 card on the phone's screen, words underneath, 1080 x 1350.
// Card pictures come from /studio/screen (card-<design>.png in images/social-proof, see the list below), the card is fitted to the
// screen by phone-proof.mjs, then framed here. Not for the website (Canva's licence: pictures only inside a finished design).
//   node scripts/dev/make-proof-posts.mjs [S01 S02 ...]      needs `npx next dev -p 3100` only to make new card pictures
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const P = "images/photos", O = "images/social-proof";
const NAVY = "#0d2240", GOLD = "#d4b063", CREAM = "#fbf5e8";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const NOTE = "AN EXAMPLE INVITATION  ·  IN2MIN2.COM";

// each photo: where its screen is (kind of screen, a point on it), how tall the screen is compared with its width, which card
const POSTS = {
  S01: { kind: "white", seed: [400, 350], round: 0.14, shape: 2.049, inset: 1.5, card: "card-blush", left: 300, text: "Made on a phone in two minutes.", sub: "Wedding invitations, shared by link." },
  S05: { kind: "green", seed: [545, 430], shape: 2.051, inset: -3, card: "card-blooms", left: 250, text: "Birthday invite? Sorted.", sub: "Share by link. See every reply in one place." },
  S02: { kind: "dark", seed: [340, 440], box: [276, 322, 404, 556], round: 0.15, shape: 2.257, inset: 6, card: "card-wedding-frame-jw_kundan-np", left: 0, text: "Every celebration, one link.", sub: "Wedding and family invitations, shared by phone.",
         pop: { card: "card-wedding-frame-jw_kundan-np", left: 22, top: 170, width: 340, rot: -3 } },
  S03: { kind: "white", seed: [390, 380], round: 0.12, shape: 2.194, inset: -3.5, card: "card-corporate-frame-jw_laurel-np", left: 200, crop: { left: 6, top: 6, width: 1062, height: 708 }, text: "Even the office dinner looks good.", sub: "Business events, shared by link. See who is coming." },
  S04: { kind: "white", seed: [330, 330], round: 0.13, shape: 2.171, inset: -2.5, card: "card-engagement-frame-jw_amethyst-np", left: 300, text: "Engagement party? Sent in minutes.", sub: "Pretty on a phone. Every reply in one place." },
};

const band = (text, sub) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="270">
  <rect width="1080" height="270" fill="${NAVY}"/><rect x="440" y="28" width="200" height="3" fill="${GOLD}"/>
  <text x="540" y="106" text-anchor="middle" font-family="Georgia, serif" font-size="52" font-weight="700" fill="${CREAM}">${esc(text)}</text>
  <text x="540" y="160" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="27" fill="#c9d4e6">${esc(sub)}</text>
  <text x="540" y="236" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="21" letter-spacing="2" fill="${GOLD}">${NOTE}</text></svg>`);

// a card taller than the screen is set in the middle with its own colours either side (a page, as a phone shows it)
async function cardForScreen(cardPath, shape, contain, out) {
  const m = await sharp(cardPath).metadata();
  const w = m.width - 6, h = m.height - 6;
  let buf = await sharp(cardPath).extract({ left: 3, top: 3, width: w, height: h }).toBuffer();
  if (contain) {
    // the card's own rounded corners are see-through, so the sides are stretched from a column just inside them, and the card laid on top
    const want = Math.round(h / shape), pad = Math.max(0, Math.round((want - w) / 2)), r = Math.round(w * 0.08);
    const col = await sharp(buf).extract({ left: 6, top: r, width: 1, height: h - 2 * r }).extend({ top: r, bottom: r, extendWith: "copy" }).png().toBuffer();
    const side = await sharp(col).resize(w + 2 * pad, h, { fit: "fill" }).png().toBuffer();
    buf = await sharp(side).composite([{ input: buf, left: pad, top: 0 }]).png().toBuffer();
  }
  await sharp(buf).png().toFile(out);
}

// the floating full card, rounded, tilted, with a soft shadow
async function floatingCard(cardPath, width, rot, shape) {
  let src = await sharp(cardPath).resize(width * 2).toBuffer();
  if (shape) { const mm = await sharp(src).metadata(); if (mm.height > mm.width * shape) src = await sharp(src).extract({ left: 0, top: 0, width: mm.width, height: Math.round(mm.width * shape) }).toBuffer(); }   // a tall card shows its top part, so it is not a thin strip
  const m = await sharp(src).metadata();
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${m.width}" height="${m.height}"><rect width="${m.width}" height="${m.height}" rx="${m.width * 0.075}" fill="#fff"/></svg>`);
  const rounded = await sharp(src).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  const big = await sharp(rounded).rotate(rot, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).resize({ width: Math.round(width * 1.04) }).png().toBuffer();
  const bm = await sharp(big).metadata();
  const shadow = await sharp({ create: { width: bm.width, height: bm.height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0.4 } } }).composite([{ input: big, blend: "dest-in" }]).blur(14).png().toBuffer();
  return { big, shadow };
}

// photos that fill a square window (the photo at about 1.5 x), the band underneath, and sometimes a floating card
async function square(name, c) {
  const src = c.crop ?? { left: 0, top: 0, width: 1080, height: 720 };
  const k = 1080 / src.height;
  const up = `${O}/up-${name}.png`;
  await sharp(`${P}/${name}.png`).extract(src).resize(Math.round(src.width * k), 1080, { kernel: "lanczos3" }).sharpen({ sigma: 0.8 }).png().toFile(up);
  const card = `${O}/fitcard-${name}.png`;
  await cardForScreen(`${O}/${c.card}.png`, c.shape, c.contain, card);
  const fitted = `${O}/fit-${name}.png`;
  const seed = [Math.round((c.seed[0] - src.left) * k), Math.round((c.seed[1] - src.top) * k)];
  const box = c.box ? c.box.map((v, i) => Math.round((v - (i % 2 ? src.top : src.left)) * k)).join(",") : "-";
  execFileSync("node", ["scripts/dev/phone-proof.mjs", up, card, fitted, c.kind, seed.join(","), String(c.inset * k), box, String(c.round ?? 0.095)], { stdio: "inherit" });
  const layers = [{ input: await sharp(fitted).extract({ left: c.left, top: 0, width: 1080, height: 1080 }).toBuffer(), left: 0, top: 0 }];
  if (c.pop) {
    const { big, shadow } = await floatingCard(`${O}/${c.pop.card}.png`, c.pop.width, c.pop.rot, c.pop.shape);
    layers.push({ input: shadow, left: c.pop.left + 10, top: c.pop.top + 20 }, { input: big, left: c.pop.left, top: c.pop.top });
  }
  layers.push({ input: band(c.text, c.sub), left: 0, top: 1080 });
  await sharp({ create: { width: 1080, height: 1350, channels: 3, background: NAVY } }).composite(layers).jpeg({ quality: 92 }).toFile(`${O}/post-${name}.jpg`);
}

// S06: a flat blue wall, so it is stretched; the person stands to the right and the same card floats large on the left, clear of her
async function party() {
  const name = "S06", fitted = `${O}/fit-${name}.png`;
  await cardForScreen(`${O}/card-balloons.png`, 2.036, false, `${O}/fitcard-${name}.png`);
  execFileSync("node", ["scripts/dev/phone-proof.mjs", `${P}/${name}.png`, `${O}/fitcard-${name}.png`, fitted, "dark", "750,360", "3"], { stdio: "inherit" });
  const raw = await sharp(fitted).raw().toBuffer({ resolveWithObject: true });
  const at = (x, y) => { const i = (y * raw.info.width + x) * 3; return `rgb(${raw.data[i]},${raw.data[i + 1]},${raw.data[i + 2]})`; };
  const top = at(40, 2), bottom = at(40, 717), offsetX = 230, offsetY = 520;
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${top}"/><stop offset="${(offsetY + 20) / 1350}" stop-color="${top}"/><stop offset="${(offsetY + 700) / 1350}" stop-color="${bottom}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
    <rect width="1080" height="1350" fill="url(#g)"/></svg>`);
  // the photo's top and left edges melt into the stretched wall
  const grad = (id, x2, y2, stop) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="850" height="720"><defs><linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="#000"/><stop offset="${stop}" stop-color="#fff"/></linearGradient></defs><rect width="850" height="720" fill="url(#${id})"/></svg>`);
  const maskA = await sharp(grad("a", 0, 1, 0.12)).greyscale().png().toBuffer();
  const maskB = await sharp(grad("b", 1, 0, 0.08)).greyscale().png().toBuffer();
  const cut = await sharp(fitted).extract({ left: 0, top: 0, width: 850, height: 720 }).ensureAlpha().png().toBuffer();
  const photo = await sharp(await sharp(cut).composite([{ input: maskA, blend: "dest-in" }]).png().toBuffer()).composite([{ input: maskB, blend: "dest-in" }]).png().toBuffer();
  const { big, shadow } = await floatingCard(`${O}/card-balloons.png`, 390, -3);
  const words = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350">
    <text x="540" y="150" text-anchor="middle" font-family="Georgia, serif" font-size="66" font-weight="700" fill="${NAVY}">Party invites in two minutes.</text>
    <text x="540" y="208" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="#17375e">Pick a design. Add the details. Send the link.</text>
    <rect x="440" y="250" width="200" height="3" fill="${NAVY}" opacity="0.5"/>
    <rect y="1240" width="1080" height="110" fill="${NAVY}"/>
    <text x="540" y="1306" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="21" letter-spacing="2" fill="${GOLD}">${NOTE}</text></svg>`);
  await sharp(bg).composite([{ input: photo, left: offsetX, top: offsetY }, { input: shadow, left: 30, top: 352 }, { input: big, left: 20, top: 330 }, { input: words, left: 0, top: 0 }])
    .jpeg({ quality: 92 }).toFile(`${O}/post-${name}-birthday.jpg`);
}

const want = process.argv.slice(2);
for (const [name, c] of Object.entries(POSTS)) if (!want.length || want.includes(name)) await square(name, c);
if (!want.length || want.includes("S06")) await party();
console.log("done");
