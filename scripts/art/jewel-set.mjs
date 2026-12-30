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
// Set 8 (30 Dec 2026; pictures J02-J14 in images/borders/suites/, called "s8-J02" and so on here because the old J01 and J02 above
// share their names): pictures on pure black need no Recraft cut-out (`cutless`: the picture's own brightness makes the see-through),
// pictures with a white margin are cropped (`crop`), diagonal corners are told apart by joining each corner's pixels (`split`), and
// every rails design says where its rail is (`rail` x0, x1, first row, rows: a whole number of repeats) and its middle piece (`pieces`).
//   node scripts/art/jewel-set.mjs J01 J02       (OUT=folder to write somewhere else)
//   node scripts/art/jewel-set.mjs s8-J02 s8-J06 ...
import sharp from "sharp";

const SRC = "images/recraft-drafts/jewel/";
const S8 = "images/borders/suites/";
const R9 = "images/recraft-drafts/jewel/";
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
  // Set 8. Rows are in each picture's own pixels (1248 x 3219, or the cropped black card for the two diagonal ones).
  "s8-J02": { src: S8 + "J02.jpeg", cutless: true, id: "jw_deco",
    pieces: [["top", 0, 560], ["mid", 1330, 1890], ["bottom", 2760, 3219]], rail: { x0: 116, x1: 166, from: 554, rows: 123 } },
  "s8-J06": { src: S8 + "J06.jpeg", cutless: true, id: "jw_kundan",
    pieces: [["top", 0, 640], ["mid", 1330, 1950], ["bottom", 2720, 3219]], rail: { x0: 119, x1: 161, from: 634, rows: 144 } },
  "s8-J10": { src: S8 + "J10.jpeg", cutless: true, id: "jw_diamond",
    pieces: [["top", 0, 470], ["mid", 1500, 1720], ["bottom", 2760, 3219]], rail: { x0: 121, x1: 159, from: 464, rows: 111 } },
  // the velvet pictures: Recraft's cut-out (10 units each) takes the velvet away, as for the ruby corners
  "s8-J05": { src: "images/recraft-drafts/jewel/s8-J05.jpeg", cut: "images/recraft-drafts/jewel/s8-J05-no-bg.webp", id: "jw_tiara",
    pieces: [["top", 0, 600], ["mid", 1250, 1980], ["bottom", 2690, 3219]], rail: { x0: 122, x1: 159, from: 594, rows: 104 } },
  "s8-J11": { src: "images/recraft-drafts/jewel/s8-J11.jpeg", cut: "images/recraft-drafts/jewel/s8-J11-no-bg.webp", id: "jw_emerald", pieces: [["top", 0, 1010], ["bottom", 2200, 3219]] },
  "s8-J14": { src: "images/recraft-drafts/jewel/s8-J14.jpeg", cut: "images/recraft-drafts/jewel/s8-J14-no-bg.webp", id: "jw_himalaya", pieces: [["top", 0, 930], ["bottom", 2290, 3219]] },
  "s8-J12": { src: S8 + "J12.jpeg", cutless: true, id: "jw_peacock", crop: [60, 60, 1470, 2660], split: true },
  "s8-J13": { src: S8 + "J13.jpeg", cutless: true, id: "jw_morganite", crop: [8, 8, 1520, 2712], split: true },
  // Set 9 (30 Dec 2026; J15-J21 in images/borders/suites/, Recraft cut-outs saved as images/recraft-drafts/jewel/s9-J##-no-bg.webp)
  "s9-J15": { src: R9 + "s9-J15.jpeg", cut: R9 + "s9-J15-no-bg.webp", id: "jw_laurel",
    pieces: [["top", 0, 566], ["mid", 1330, 1890], ["bottom", 2680, 3219]], rail: { x0: 116, x1: 160, from: 560, rows: 223 } },
  "s9-J16": { src: R9 + "s9-J16.jpeg", cut: R9 + "s9-J16-no-bg.webp", id: "jw_amethyst",
    pieces: [["top", 0, 736], ["mid", 1250, 1900], ["bottom", 2640, 3219]], rail: { x0: 134, x1: 170, from: 730, rows: 120 } },
  "s9-J17": { src: R9 + "s9-J17.jpeg", cut: R9 + "s9-J17-no-bg.webp", id: "jw_citrine", pieces: [["top", 0, 950], ["bottom", 2290, 3219]] },
  "s9-J18": { src: S8 + "J18.jpeg", cutless: true, id: "jw_aqua", crop: [72, 72, 1456, 2646], split: true },
  "s9-J19": { src: S8 + "J19.jpeg", cutless: true, id: "jw_moonstone", crop: [8, 8, 1520, 2712], split: true },
  "s9-J20": { src: R9 + "s9-J20.jpeg", cut: R9 + "s9-J20-no-bg.webp", id: "jw_snowflake", pieces: [["top", 0, 1120], ["bottom", 2100, 3219]] },
  "s9-J21": { src: R9 + "s9-J21.jpeg", cut: R9 + "s9-J21-no-bg.webp", id: "jw_blossom",
    pieces: [["top", 0, 616], ["mid", 1340, 1860], ["bottom", 2680, 3219]], rail: { x0: 113, x1: 154, from: 610, rows: 120 } },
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
  let rgb = sharp(d.src ?? SRC + pic + ".jpeg").removeAlpha();
  if (d.crop) { const [x0, y0, x1, y1] = d.crop; rgb = sharp(await rgb.extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).png().toBuffer()); }
  const { width: SW, height: SH } = await rgb.clone().metadata();
  const raw = await rgb.raw().toBuffer();
  const alpha = Buffer.alloc(SW * SH);
  let keyed = 0;
  if (d.cutless) {
    for (let i = 0; i < SW * SH; i++) {
      const m = Math.max(raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2]);
      const k = clamp((m - 14) / 32);                 // pure black picture: its own brightness is the cut-out
      alpha[i] = Math.round(k * 255);
      if (k < 1) keyed++;
    }
  } else {
    const cut = await sharp(d.cut ?? SRC + pic + "-no-bg.webp").ensureAlpha().resize(SW, SH).extractChannel(3).raw().toBuffer();
    for (let i = 0; i < SW * SH; i++) {
      let a = clamp((cut[i] / 255 - 0.3) / 0.5);
      if (d.darkKey && a > 0) {
        const m = Math.max(raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2]);
        const k = clamp((m - 16) / 30);                 // 0 for black velvet, 1 from about 46 up (gold, pearl, crystal, ribbon)
        if (k < 1) { a *= k; keyed++; }
      }
      alpha[i] = Math.round(a * 255);
    }
  }
  if (d.darkKey || d.cutless) console.log(pic, "near-black pixels made see-through:", keyed);
  const heights = {};
  const write = async (baked, piece, y0, y1) => {
    const h = y1 - y0;
    const outH = Math.round(h * (OUT_W / SW));
    heights[piece] = outH;
    const info = await sharp(baked, { raw: { width: SW, height: SH, channels: 4 } })
      .extract({ left: 0, top: y0, width: SW, height: h })
      .resize(OUT_W, outH, { kernel: "lanczos3" }).sharpen({ sigma: 0.5 })
      .webp({ quality: Q, alphaQuality: AQ, effort: 6, smartSubsample: true }).toFile(`${OUT}frame-${d.id}-${piece}.webp`);
    console.log(`frame-${d.id}-${piece}.webp`, `${info.width}x${info.height}`, Math.round(info.size / 1024) + " KB", `(rows ${y0}-${y1})`);
  };
  let baked = null;
  if (d.split) {
    // two diagonal corners: join each corner's pixels (blocks of 4 px, grown by 2 blocks so the gaps inside the work close), keep the two largest
    const B = 4, BW = Math.ceil(SW / B), BH = Math.ceil(SH / B);
    const on = new Uint8Array(BW * BH);
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if (alpha[y * SW + x] > 30) on[(y >> 2) * BW + (x >> 2)] = 1;
    const grown = new Uint8Array(BW * BH);
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (on[y * BW + x]) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < BH && xx >= 0 && xx < BW) grown[yy * BW + xx] = 1; }
    const label = new Int32Array(BW * BH); const sizes = [0]; let n = 0;
    for (let s0 = 0; s0 < BW * BH; s0++) {
      if (!grown[s0] || label[s0]) continue;
      n++; sizes[n] = 0; const stack = [s0]; label[s0] = n;
      while (stack.length) { const c = stack.pop(); sizes[n]++; const cx = c % BW, cy = (c / BW) | 0;
        for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = cx + ax, yy = cy + ay; if (xx < 0 || yy < 0 || xx >= BW || yy >= BH) continue; const k = yy * BW + xx; if (grown[k] && !label[k]) { label[k] = n; stack.push(k); } } }
    }
    const big = sizes.map((v, i) => [v, i]).slice(1).sort((a, b) => b[0] - a[0]).slice(0, 2).map((v) => v[1]);
    console.log(pic, "pieces found:", n, "kept sizes", big.map((l) => sizes[l]).join(", "));
    const parts = big.map((l) => {
      const a = Buffer.alloc(SW * SH); let y0 = SH, y1 = 0;
      for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const i = y * SW + x; if (alpha[i] && label[(y >> 2) * BW + (x >> 2)] === l) { a[i] = alpha[i]; if (alpha[i] > 30) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } }
      return { a, y0: Math.max(0, y0 - 14), y1: Math.min(SH, y1 + 14) };
    }).sort((p, q) => p.y0 - q.y0);
    const names = ["top", "bottom"];
    for (let k = 0; k < 2; k++) { baked = await bake(parts[k].a, raw, SW, SH); await write(baked, names[k], parts[k].y0, parts[k].y1); }
  } else {
    baked = await bake(alpha, raw, SW, SH);
    for (const [piece, y0, y1] of d.pieces) await write(baked, piece, y0, y1);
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
