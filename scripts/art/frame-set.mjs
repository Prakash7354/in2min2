// Cuts the full-frame flower pictures (F01-F10, Nano Banana, images/borders/suites/, 28 Dec 2026) into a TOP piece and a
// BOTTOM piece for the "full frame" borders: a garland and bow across the top with vines down both sides, and a wreath with
// a bow at the foot, the whole middle left empty for the words. The picture is cut at its empty middle row.
//
// Recraft's cut-out (10 units, `generate-border.mjs remove-bg`, saved as <name>-no-bg.webp in images/recraft-drafts/suites/)
// keeps white and ivory petals solid, but it also removes the soft shadow, so a new one is baked in: a wide soft shadow and a
// tight contact shadow, dark and see-through, so they work on any page colour (the same as wreath-frame.mjs).
// Both pieces keep the picture's full width (so they line up at 100 % of the card's width) and are cut only along the row.
//   node scripts/art/frame-set.mjs F01 [F02 ...]       (OUT=folder to write somewhere else)
import sharp from "sharp";

const SRC = "images/recraft-drafts/suites/";
const OUT = process.env.OUT ?? "public/art/frames/";
const NAMES = { F01: "dahlia", F02: "blush", F03: "champagne", F04: "marigold", F05: "gurans", F06: "sunflower", F07: "poinsettia", F08: "hydrangea", F09: "lily", F10: "jasmine", F11: "peachlily", F12: "blossom", F13: "peony", F14: "lunar", F15: "valentine", F16: "springbouquet", F17: "daffodil", F18: "vaisakhi", F19: "eid", F20: "nowruz", F21: "frangipani" };
const OUT_W = 1200;                                // saved width: the card is at most 560 px wide, so sharp on a phone
const PAPER = 244;                                 // the pictures' paper is about this bright; soft edges have it taken out
const clamp = (x) => Math.max(0, Math.min(1, x));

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
  const wide = await shade(SW * 0.007, Math.round(SW * 0.004), Math.round(SW * 0.009));
  const tight = await shade(SW * 0.0022, Math.round(SW * 0.0015), Math.round(SW * 0.0035));
  const out = Buffer.alloc(SW * SH * 4);
  for (let i = 0; i < SW * SH; i++) {
    const a = alpha[i] / 255;
    const sa = 1 - (1 - (wide[i] / 255) * 0.26) * (1 - (tight[i] / 255) * 0.30);
    const oa = a + sa * (1 - a);
    if (oa < 0.02) continue;
    const un = (v) => (a >= 0.98 ? v : clamp((v - PAPER * (1 - a)) / Math.max(a, 0.05) / 255) * 255);
    const sr = 58, sg = 42, sb = 40;
    out[i * 4] = Math.round((un(raw[i * 3]) * a + sr * sa * (1 - a)) / oa);
    out[i * 4 + 1] = Math.round((un(raw[i * 3 + 1]) * a + sg * sa * (1 - a)) / oa);
    out[i * 4 + 2] = Math.round((un(raw[i * 3 + 2]) * a + sb * sa * (1 - a)) / oa);
    out[i * 4 + 3] = Math.round(oa * 255);
  }
  return out;
}

for (const id of process.argv.slice(2)) {
  const name = NAMES[id];
  if (!name) { console.error("Unknown picture", id); continue; }
  const rgb = sharp(SRC + id + ".jpeg").removeAlpha();
  const { width: SW, height: SH } = await rgb.clone().metadata();
  const raw = await rgb.raw().toBuffer();
  const cut = await sharp(SRC + id + "-no-bg.webp").ensureAlpha().resize(SW, SH).extractChannel(3).raw().toBuffer();
  const alpha = Buffer.alloc(SW * SH);
  for (let i = 0; i < SW * SH; i++) alpha[i] = Math.round(clamp((cut[i] / 255 - 0.34) / 0.56) * 255);
  // Paper left behind: Recraft's cut keeps faint, half see-through pale pixels (the picture's soft shadows) around leaves and
  // vines, which glow as a pale haze on a deep background. Any edge pixel that is only partly solid AND close to the paper's
  // white is faded out in proportion to how white it is; solid pixels (the petals themselves) are never touched.
  let faded = 0;
  for (let i = 0; i < SW * SH; i++) {
    if (alpha[i] === 0 || alpha[i] >= 250) continue;
    const m = Math.min(raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2]);
    const keep = clamp((248 - m) / 50);
    if (keep < 1) { alpha[i] = Math.round(alpha[i] * keep); faded++; }
  }
  console.log(id, "pale half-see-through pixels faded:", faded);
  // Known limit (28 Dec 2026): where stems nearly enclose a patch of the picture's soft cast shadow, Recraft keeps it as a solid
  // pale patch. It is invisible on cream and blush paper but shows on deep colours, and shadow and white petal cannot be told
  // apart by colour (a flood-fill that tried it bit chunks out of the anemones). So the pictures must have NO cast shadows
  // (see docs/NANO-BANANA-PROMPTS-7.md) and until they do the frames are light-colours-only (LIGHT_ONLY_BORDERS).
  // the cut row: the middle of the longest run of rows with nothing drawn, between 35 % and 60 % of the height
  let best = { len: 0, start: 0 }, run = 0, start = 0;
  for (let y = Math.floor(SH * 0.35); y < Math.floor(SH * 0.6); y++) {
    let any = false;
    for (let x = 0; x < SW && !any; x += 2) if (alpha[y * SW + x] > 30) any = true;
    if (any) run = 0; else { if (run === 0) start = y; run++; if (run > best.len) best = { len: run, start }; }
  }
  // Set 10 (30 Dec 2026): these pictures were drawn with the side vines running most of the way round, so no row is empty. Then the
  // cut goes where there is least drawn (between 40 % and 56 %) and each piece fades out over its last 6 % so the vines dissolve
  // instead of ending in a hard slice.
  let fade = 0;
  if (best.len < 8) {
    let least = Infinity, row = Math.floor(SH * 0.48);
    for (let y = Math.floor(SH * 0.40); y < Math.floor(SH * 0.56); y++) {
      let ink = 0;
      for (let x = 0; x < SW; x += 2) if (alpha[y * SW + x] > 30) ink++;
      if (ink < least) { least = ink; row = y; }
    }
    best = { len: 9, start: row - 4 };
    fade = Math.round(SH * 0.06);
    console.log(id, "no empty row: cut at the row with least drawn", row, `(${(row / SH * 100).toFixed(1)} %), fade ${fade} rows`);
  }
  // the same row (44 %) for every design when it is empty there, so all designs share one layout; otherwise the middle of the gap
  const SAME = Math.round(SH * 0.44);
  const cutY = SAME >= best.start + 2 && SAME <= best.start + best.len - 2 ? SAME : best.start + Math.floor(best.len / 2);
  console.log(id, `${SW}x${SH}`, "empty rows", best.start, "to", best.start + best.len, "(", (best.len / SH * 100).toFixed(1), "% of the height ), cut at", cutY, `(${(cutY / SH * 100).toFixed(1)} %)`);
  const baked = await bake(alpha, raw, SW, SH);
  if (fade) for (let y = Math.max(0, cutY - fade); y < Math.min(SH, cutY + fade); y++) {
    const t = Math.min(1, Math.abs(y - cutY) / fade);   // 0 at the cut, 1 at the end of the fade
    const f = 1 - t; const keep = 1 - f * f * (3 - 2 * f);   // smooth: nothing left at the cut
    for (let x = 0; x < SW; x++) baked[(y * SW + x) * 4 + 3] = Math.round(baked[(y * SW + x) * 4 + 3] * keep);
  }
  for (const [piece, y0, y1] of [["top", 0, cutY], ["bottom", cutY, SH]]) {
    const h = y1 - y0;
    const outH = Math.round(h * (OUT_W / SW));
    const info = await sharp(baked, { raw: { width: SW, height: SH, channels: 4 } })
      .extract({ left: 0, top: y0, width: SW, height: h })
      .resize(OUT_W, outH, { kernel: "lanczos3" }).sharpen({ sigma: 0.5 })
      .webp({ quality: 78, alphaQuality: 80, effort: 6, smartSubsample: true }).toFile(`${OUT}frame-${name}-${piece}.webp`);
    console.log(`frame-${name}-${piece}.webp`, `${info.width}x${info.height}`, Math.round(info.size / 1024) + " KB", `(aspect ${info.width} / ${info.height})`);
  }
}
