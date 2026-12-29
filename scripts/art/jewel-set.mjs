// Cuts the jewellery-on-velvet pictures (Nano Banana, 29 Dec 2026) into the pieces the "jewel" borders are built from.
// Pictures: images/recraft-drafts/jewel/J01.jpeg (black velvet, a gold beaded frame with a crystal brooch, satin bows and pearl
// vines) and J02.jpeg (burgundy velvet, ruby, pearl and gold filigree in two diagonal corners). Recraft's cut-out
// (`generate-border.mjs remove-bg`, 10 units each, saved as J01-no-bg.webp) takes the velvet away; a soft shadow is baked back in
// so the jewels lift off any page colour (the same as frame-set.mjs).
//
//   J01 "rails" layout: TOP (brooch, bows, corner sprays), MID (the two pearl vines, half way down), BOTTOM (bow and scrolls), and
//       a RAIL tile: the beaded double rail as one repeating strip, so the frame stretches to any card height.
//   J02 "corners" layout: TOP (the top-left corner) and BOTTOM (the bottom-right corner), cut at the empty rows between them.
//
// All pieces keep the picture's full width (so they line up at 100 % of the card's width); the rail tile is the left rail at the
// picture's own size (the right rail is the same tile mirrored).
//   node scripts/art/jewel-set.mjs J01 J02       (OUT=folder to write somewhere else)
import sharp from "sharp";

const SRC = "images/recraft-drafts/jewel/";
const OUT = process.env.OUT ?? "public/art/frames/";
const OUT_W = 1200;
const Q = +(process.env.Q ?? 72), AQ = +(process.env.AQ ?? 80);   // webp quality and alpha quality: 72 and 80 look the same as 82 and 90 at card size and are about a fifth lighter
const clamp = (x) => Math.max(0, Math.min(1, x));

// rows are in the picture's own 1248 x 3219 pixels. `darkKey`: pixels that are nearly black (the velvet left inside the gaps of
// the filigree) become see-through, so the frame sits on any velvet colour, not only black.
const DESIGNS = {
  J01: {
    id: "jw_pearl", darkKey: true,
    pieces: [["top", 0, 900], ["mid", 1150, 2110], ["bottom", 2680, 3219]],
    // the rails-only rows below the top piece, 100 rows = seven beads (the beads repeat every 14.3 rows)
    rail: { x0: 116, x1: 164, from: 894, rows: 100 },
  },
  J02: { id: "jw_ruby", pieces: [["top", 0, 1550], ["bottom", 1550, 3219]] },
};

async function bake(alpha, raw, SW, SH) {
  const shade = async (sigma, dx, dy) => {
    const blurred = await sharp(alpha, { raw: { width: SW, height: SH, channels: 1 } }).blur(sigma).toColourspace("b-w").raw().toBuffer();
    const shifted = Buffer.alloc(SW * SH);
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const sx = x - dx, sy = y - dy;
      if (sx >= 0 && sx < SW && sy >= 0 && sy < SH) shifted[y * SW + x] = blurred[sy * SW + sx];
    }
    return shifted;
  };
  const wide = await shade(SW * 0.006, Math.round(SW * 0.003), Math.round(SW * 0.007));
  const tight = await shade(SW * 0.002, Math.round(SW * 0.0012), Math.round(SW * 0.003));
  const out = Buffer.alloc(SW * SH * 4);
  for (let i = 0; i < SW * SH; i++) {
    const a = alpha[i] / 255;
    const sa = 1 - (1 - (wide[i] / 255) * 0.3) * (1 - (tight[i] / 255) * 0.34);
    const oa = a + sa * (1 - a);
    if (oa < 0.02) continue;
    const sr = 10, sg = 8, sb = 8;                    // the shadow is a near-black, see-through
    out[i * 4] = Math.round((raw[i * 3] * a + sr * sa * (1 - a)) / oa);
    out[i * 4 + 1] = Math.round((raw[i * 3 + 1] * a + sg * sa * (1 - a)) / oa);
    out[i * 4 + 2] = Math.round((raw[i * 3 + 2] * a + sb * sa * (1 - a)) / oa);
    out[i * 4 + 3] = Math.round(oa * 255);
  }
  return out;
}

for (const pic of process.argv.slice(2)) {
  const d = DESIGNS[pic];
  if (!d) { console.error("Unknown picture", pic); continue; }
  const rgb = sharp(SRC + pic + ".jpeg").removeAlpha();
  const { width: SW, height: SH } = await rgb.clone().metadata();
  const raw = await rgb.raw().toBuffer();
  const cut = await sharp(SRC + pic + "-no-bg.webp").ensureAlpha().resize(SW, SH).extractChannel(3).raw().toBuffer();
  const alpha = Buffer.alloc(SW * SH);
  let keyed = 0;
  for (let i = 0; i < SW * SH; i++) {
    let a = clamp((cut[i] / 255 - 0.3) / 0.5);
    if (d.darkKey && a > 0) {
      const m = Math.max(raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2]);
      const k = clamp((m - 16) / 30);                 // 0 for black velvet, 1 from about 46 up (gold, pearl, crystal, ribbon)
      if (k < 1) { a *= k; keyed++; }
    }
    alpha[i] = Math.round(a * 255);
  }
  if (d.darkKey) console.log(pic, "near-black pixels made see-through:", keyed);
  const baked = await bake(alpha, raw, SW, SH);
  const heights = {};
  for (const [piece, y0, y1] of d.pieces) {
    const h = y1 - y0;
    const outH = Math.round(h * (OUT_W / SW));
    heights[piece] = outH;
    const info = await sharp(baked, { raw: { width: SW, height: SH, channels: 4 } })
      .extract({ left: 0, top: y0, width: SW, height: h })
      .resize(OUT_W, outH, { kernel: "lanczos3" }).sharpen({ sigma: 0.5 })
      .webp({ quality: Q, alphaQuality: AQ, effort: 6, smartSubsample: true }).toFile(`${OUT}frame-${d.id}-${piece}.webp`);
    console.log(`frame-${d.id}-${piece}.webp`, `${info.width}x${info.height}`, Math.round(info.size / 1024) + " KB", `(rows ${y0}-${y1})`);
  }
  if (d.rail) {
    const { x0, x1, from, rows } = d.rail;
    const info = await sharp(baked, { raw: { width: SW, height: SH, channels: 4 } })
      .extract({ left: x0, top: from, width: x1 - x0, height: rows })
      .webp({ quality: 88, alphaQuality: 95, effort: 6 }).toFile(`${OUT}frame-${d.id}-rail.webp`);
    console.log(`frame-${d.id}-rail.webp`, `${info.width}x${info.height}`, Math.round(info.size / 1024) + " KB",
      `(left rail, x ${x0}-${x1}, from row ${from}; box left ${(x0 / SW * 100).toFixed(2)} % wide ${((x1 - x0) / SW * 100).toFixed(2)} %, top piece ends at ${(from / SW).toFixed(4)} x the width)`);
  }
  console.log(pic, "piece heights in a 1200-wide piece:", JSON.stringify(heights), "ratio of the picture:", (SH / SW).toFixed(3));
}
