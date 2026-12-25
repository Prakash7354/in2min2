// Cuts the whole U-shaped "wreath" pictures (W01-W10, Nano Banana, images/borders/suites/, 25 Dec 2026) into one
// see-through picture each, for the wreath borders (a card with the flowers climbing both sides and a bow at its foot).
//
// Why Recraft's cut-out (10 units each, `generate-border.mjs remove-bg`, saved beside the picture as <name>-no-bg.webp
// in images/recraft-drafts/suites/): white anemones, ivory roses and pale bows are as bright as the paper, so a
// colour-based "white goes see-through" cut (suite-lilies.mjs) eats them. Recraft's cut keeps every petal solid.
// Recraft also removes the soft shadow that made the art look cut from paper, so a new one is baked in here: a wide
// soft shadow and a tight contact shadow, both dark and see-through so they work on any page colour.
//   node scripts/art/wreath-frame.mjs W06 [W04 ...]     (OUT=folder to write somewhere else)
import sharp from "sharp";

const SRC = "images/recraft-drafts/suites/";
const OUT = process.env.OUT ?? "public/art/frames/";
const NAMES = { W06: "wreath-dahlia", W04: "wreath-peony", W02: "wreath-lily", W03: "wreath-ivory", W05: "wreath-magnolia", W07: "wreath-orchid", W08: "wreath-lotus", W09: "wreath-gurans", W10: "wreath-blue", W01: "wreath-hydrangea" };
const OUT_W = 1200;                                // saved width: the card is at most 560 px wide, so sharp on a phone
const PAPER = 244;                                 // the pictures' paper is about this bright; soft edges have it taken out
const clamp = (x) => Math.max(0, Math.min(1, x));

for (const id of process.argv.slice(2)) {
  const name = NAMES[id];
  if (!name) { console.error("Unknown picture", id); continue; }
  const rgb = sharp(SRC + id + ".jpeg").removeAlpha();
  const { width: SW, height: SH } = await rgb.clone().metadata();
  const raw = await rgb.raw().toBuffer();
  const cut = await sharp(SRC + id + "-no-bg.webp").ensureAlpha().resize(SW, SH).extractChannel(3).raw().toBuffer();
  // a hair of erosion: Recraft's edge keeps a faint rim of paper
  const alpha = Buffer.alloc(SW * SH);
  for (let i = 0; i < SW * SH; i++) {
    const a = cut[i] / 255;
    alpha[i] = Math.round(clamp((a - 0.34) / 0.56) * 255);
  }
  // shadows from the shape: wide and soft, and tight where the paper sits on the card
  const shade = async (sigma, dx, dy) => {
    // the shadow at (x, y) is the blurred shape at (x - dx, y - dy); the art keeps well clear of the picture's edge
    const blurred = await sharp(alpha, { raw: { width: SW, height: SH, channels: 1 } }).blur(sigma).toColourspace("b-w").raw().toBuffer();
    if (blurred.length !== SW * SH) throw new Error("shadow channels " + blurred.length / (SW * SH));
    const shifted = Buffer.alloc(SW * SH);
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const sx = x - dx, sy = y - dy;
      if (sx >= 0 && sx < SW && sy >= 0 && sy < SH) shifted[y * SW + x] = blurred[sy * SW + sx];
    }
    return shifted;
  };
  const wide = await shade(SW * 0.007, Math.round(SW * 0.004), Math.round(SW * 0.009));
  const tight = await shade(SW * 0.0022, Math.round(SW * 0.0015), Math.round(SW * 0.0035));
  const out = Buffer.alloc(SW * SH * 4);
  for (let i = 0; i < SW * SH; i++) {
    const a = alpha[i] / 255;
    // shadow colour and strength (a warm brown, never pure black): wide 0.26, tight 0.30
    const sa = 1 - (1 - (wide[i] / 255) * 0.26) * (1 - (tight[i] / 255) * 0.30);
    const oa = a + sa * (1 - a);
    if (oa < 0.02) continue;
    const un = (v) => (a >= 0.98 ? v : clamp((v - PAPER * (1 - a)) / Math.max(a, 0.05) / 255) * 255);
    const sr = 58, sg = 42, sb = 40;
    const r = (un(raw[i * 3]) * a + sr * sa * (1 - a)) / oa;
    const g = (un(raw[i * 3 + 1]) * a + sg * sa * (1 - a)) / oa;
    const b = (un(raw[i * 3 + 2]) * a + sb * sa * (1 - a)) / oa;
    out[i * 4] = Math.round(r); out[i * 4 + 1] = Math.round(g); out[i * 4 + 2] = Math.round(b); out[i * 4 + 3] = Math.round(oa * 255);
  }
  const H = Math.round(SH * (OUT_W / SW));
  const whole = await sharp(out, { raw: { width: SW, height: SH, channels: 4 } }).resize(OUT_W, H, { kernel: "lanczos3" }).sharpen({ sigma: 0.5 }).raw().toBuffer();
  // trim to what is drawn (the shadow included), with a small margin
  let x0 = OUT_W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < OUT_W; x++) if (whole[(y * OUT_W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const m = 2;
  x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(OUT_W - 1, x1 + m); y1 = Math.min(H - 1, y1 + m);
  const info = await sharp(whole, { raw: { width: OUT_W, height: H, channels: 4 } })
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
    .webp({ quality: 78, alphaQuality: 80, effort: 6, smartSubsample: true }).toFile(OUT + name + ".webp");
  console.log(name + ".webp", info.width + "x" + info.height, Math.round(info.size / 1024) + " KB", `(aspect ${info.width} / ${info.height})`);
}
