// Cuts the whole U-shaped "wreath" pictures (W01-W10, Nano Banana, images/borders/suites/, 25 Dec 2026) into one
// see-through picture each, for the wreath borders (a card with the flowers climbing both sides and a bow at its foot).
//
// Why Recraft's cut-out (10 units each, `generate-border.mjs remove-bg`, saved beside the picture as <name>-no-bg.webp
// in images/recraft-drafts/suites/): white anemones, ivory roses and pale bows are as bright as the paper, so a
// colour-based "white goes see-through" cut (suite-lilies.mjs) eats them. Recraft's cut keeps every petal solid.
// Recraft also removes the soft shadow that made the art look cut from paper, so a new one is baked in here: a wide
// soft shadow and a tight contact shadow, both dark and see-through so they work on any page colour.
// Pieces (W06 only so far): the picture can also be cut apart, so a layout can move the top sprigs to the card's top corners
// and the bow to the top centre (polygons below, in fractions of the finished whole picture; see REF). Each piece gets its own
// shadow after it is cut and flipped, so the shadow always falls down and to the right.
//   node scripts/art/wreath-frame.mjs W06 [W04 ...]     (OUT=folder to write somewhere else)
import sharp from "sharp";

const SRC = "images/recraft-drafts/suites/";
const OUT = process.env.OUT ?? "public/art/frames/";
const NAMES = { W06: "wreath-dahlia", W04: "wreath-peony", W02: "wreath-lily", W03: "wreath-ivory", W05: "wreath-magnolia", W07: "wreath-orchid", W08: "wreath-lotus", W09: "wreath-gurans", W10: "wreath-blue", W01: "wreath-hydrangea" };
const OUT_W = 1200;                                // saved width: the card is at most 560 px wide, so sharp on a phone
const PAPER = 244;                                 // the pictures' paper is about this bright; soft edges have it taken out
const clamp = (x) => Math.max(0, Math.min(1, x));

// where the finished whole picture sits in the 1200-wide frame (printed by a run of the whole picture), so the polygons can
// be drawn on the finished picture and still cut the source
const REF = { W06: { x0: 48, y0: 148, w: 1114, h: 1412, frameH: 1600 } };
// polygons as [x%, y%] of the finished whole picture
const P = {
  W06: {
    topL: [[3, 0], [47, 0], [47, 21.8], [27.5, 21.8], [27.5, 18.4], [12, 18.4], [12, 15.3], [3, 15.3]],
    topR: [[68, 10], [100, 10], [100, 30], [91, 30], [91, 33.2], [68, 33.2]],
    bow: [[34.5, 72.4], [50, 70.9], [65.5, 72.4], [67.6, 76.5], [67.8, 85], [70.8, 88.8], [75, 97.5], [73, 100], [26, 100], [25.5, 97.5], [28.5, 92], [30.5, 88.8], [32.8, 85], [32.8, 76.5]],
  },
};
// each piece: polygons to take out (erase) or the only ones to keep (keep), and whether to turn it upside down
const PIECES = {
  W06: [
    { file: "wreath-dahlia-low", erase: ["topL", "topR"] },
    { file: "wreath-dahlia-nobow", erase: ["bow"] },
    { file: "wreath-dahlia-bare", erase: ["topL", "topR", "bow"] },
    { file: "wreath-dahlia-bow", keep: "bow" },
    { file: "wreath-dahlia-sprig-l", keep: "topL", flipY: true },
    { file: "wreath-dahlia-sprig-r", keep: "topR", flipY: true },
  ],
};
// takes out the tiny loose specks a cut leaves behind (anything smaller than 250 pixels; a berry is about 1,600)
function despeckle(a, SW, SH, min = 250) {
  const seen = new Uint8Array(SW * SH);
  const stack = [];
  for (let s0 = 0; s0 < SW * SH; s0++) {
    if (!a[s0] || seen[s0]) continue;
    const comp = []; stack.push(s0); seen[s0] = 1;
    while (stack.length) {
      const i = stack.pop(); comp.push(i);
      const x = i % SW, y = (i / SW) | 0;
      for (const j of [x > 0 ? i - 1 : -1, x < SW - 1 ? i + 1 : -1, y > 0 ? i - SW : -1, y < SH - 1 ? i + SW : -1]) if (j >= 0 && a[j] && !seen[j]) { seen[j] = 1; stack.push(j); }
    }
    if (comp.length < min) for (const i of comp) a[i] = 0;
  }
}
// extra rectangles [x0%, y0%, x1%, y1%] where ribbon-red slivers just outside the bow polygon belong to the bow
const Z = { W06: [[24, 83, 37, 93], [63, 83, 77, 93]] };
const inPoly = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };

// shadows, trimming and saving for one cut
async function bake(alpha, raw, SW, SH, file) {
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
    .webp({ quality: 78, alphaQuality: 80, effort: 6, smartSubsample: true }).toFile(OUT + file + ".webp");
  console.log("trim box in the 1200-wide frame: x0", x0, "y0", y0, "frame height", H);
  console.log(file + ".webp", info.width + "x" + info.height, Math.round(info.size / 1024) + " KB", `(aspect ${info.width} / ${info.height})`);
  return { x0, y0, w: info.width, h: info.height, frameH: H };
}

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
  await bake(alpha, raw, SW, SH, name);
  // the pieces (cut apart, turned over, then shaded again)
  const ref = REF[id];
  for (const piece of PIECES[id] ?? []) {
    // polygon -> source pixels
    const toSrc = (poly) => poly.map(([fx, fy]) => [((ref.x0 + (fx / 100) * ref.w) / OUT_W) * SW, ((ref.y0 + (fy / 100) * ref.h) / ref.frameH) * SH]);
    const poly = Object.fromEntries(Object.keys(P[id]).map((n) => [n, toSrc(P[id][n])]));
    // the bow is what is inside its polygon and not leaf-green, plus any ribbon-red left just outside it (its loop tips)
    const zones = (Z[id] ?? []).map(([a, b, c, d]) => toSrc([[a, b], [c, d]]));
    const isIn = (n, x, y, i) => {
      if (n !== "bow") return inPoly(poly[n], x, y);
      const r = raw[i * 3], g = raw[i * 3 + 1], b = raw[i * 3 + 2];
      const red = r > g * 1.25;                              // ribbon
      const bright = (r + g + b) / 3 > 190;                  // the pearl
      const gold = r > g * 1.08 && g > b * 1.25;             // the crossed gold wires
      return (inPoly(poly.bow, x, y) && (red || bright || gold)) || (red && r > g * 1.45 + 10 && zones.some(([[x0, y0], [x1, y1]]) => x >= x0 && x <= x1 && y >= y0 && y <= y1));
    };
    const erase = piece.erase ?? [];
    const keep = piece.keep ?? null;
    const a2 = Buffer.alloc(SW * SH);
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const i = y * SW + x;
      if (!alpha[i]) continue;
      if (keep && !isIn(keep, x, y, i)) continue;
      if (erase.some((n) => isIn(n, x, y, i))) continue;
      a2[i] = alpha[i];
    }
    despeckle(a2, SW, SH, piece.erase ? 1100 : 250);
    let aa = a2, rr = raw;
    if (piece.flipY) {
      aa = Buffer.alloc(SW * SH); rr = Buffer.alloc(SW * SH * 3);
      for (let y = 0; y < SH; y++) { a2.copy(aa, (SH - 1 - y) * SW, y * SW, (y + 1) * SW); raw.copy(rr, (SH - 1 - y) * SW * 3, y * SW * 3, (y + 1) * SW * 3); }
    }
    await bake(aa, rr, SW, SH, piece.file);
  }
}
