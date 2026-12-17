// The dinner table the portrait envelope sits on for the designs with no scene of their own
// (17 Dec 2026): walnut, champagne, a navy napkin and gold-rimmed plate, gold cutlery and orchids,
// two lit candles. The owner's Nano Banana picture (images/photos/painted/top-down-stationary-001.jpeg,
// 1080 x 1920, the middle left clear for the envelope).
//   node scripts/art/extra-scenes.mjs   (every table from the owner's own pictures)
import sharp from "sharp";

const out = await sharp("images/photos/painted/top-down-stationary-001.jpeg").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile("public/art/scenes/dinner-table.webp");
console.log("dinner-table.webp", out.width, out.height, Math.round(out.size / 1024) + " KB");

// The Pasni toran table without its bright marigold mala (owner's Nano Banana edit, 17 Dec 2026),
// replacing the Recraft one made by envelope-scenes.mjs (do not run that script's toran line again).
const toran = await sharp("images/photos/painted/pasni-toran-table-to-edit.jpeg").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile("public/art/scenes/mgtoran-table.webp");
console.log("mgtoran-table.webp", toran.width, toran.height, Math.round(toran.size / 1024) + " KB");

// Emerald velvet (white roses, orchids, gold plates, two lit candles) and the football table
// (trophy, ball, scarves, medals, whistle; no drink), the owner's Nano Banana pictures, 17 Dec 2026.
for (const [src, name] of [["emerald-velvet-table-001", "emerald-table"], ["football-table-001", "football-table"]]) {
  const o = await sharp(`images/photos/painted/${src}.jpeg`).resize(1080, null, { kernel: "lanczos3" })
    .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(`public/art/scenes/${name}.webp`);
  console.log(`${name}.webp`, o.width, o.height, Math.round(o.size / 1024) + " KB");
}

// Reunion: warm teak, old photographs, letters, a camera, tea and a lit lantern (owner's picture, 17 Dec 2026).
const reunion = await sharp("images/photos/painted/reunion-table-001.jpeg").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile("public/art/scenes/reunion-table.webp");
console.log("reunion-table.webp", reunion.width, reunion.height, Math.round(reunion.size / 1024) + " KB");

// Wide version of the Peonies and bubbly table for laptops and TVs (owner's Nano Banana picture, 17 Dec 2026).
const wide = await sharp("images/photos/painted/peony-table-wide-001.jpeg").resize(1920, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile("public/art/scenes/peony-table-wide.webp");
console.log("peony-table-wide.webp", wide.width, wide.height, Math.round(wide.size / 1024) + " KB");

// Wide versions of five more tables for laptops and TVs (owner's Nano Banana pictures, 17 Dec 2026,
// each made from its tall table with the surface named in the prompt).
for (const [src, name] of [["dahlia", "dahlia"], ["mgcascade", "mgcascade"], ["mgtoran", "mgtoran"], ["hmb", "hmb"], ["christmas", "christmas"]]) {
  const o = await sharp(`images/photos/painted/${src}-table-wide-002.jpeg`).resize(1920, null, { kernel: "lanczos3" })
    .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(`public/art/scenes/${name}-table-wide.webp`);
  console.log(`${name}-table-wide.webp`, o.width, o.height, Math.round(o.size / 1024) + " KB");
}

// Wide Gold balloons table (navy cloth, gold balloons, gifts, cake; owner's picture, 17 Dec 2026).
const balloonsWide = await sharp("images/photos/painted/balloons-table-wide-002.jpeg").resize(1920, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile("public/art/scenes/balloons-table-wide.webp");
console.log("balloons-table-wide.webp", balloonsWide.width, balloonsWide.height, Math.round(balloonsWide.size / 1024) + " KB");

// Wide Roses and bubbly (champagne satin) and Blush rose (wine velvet) tables, owner's pictures, 17 Dec 2026.
for (const name of ["rosebub", "blush"]) {
  const o = await sharp(`images/photos/painted/${name}-table-wide-002.jpeg`).resize(1920, null, { kernel: "lanczos3" })
    .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(`public/art/scenes/${name}-table-wide.webp`);
  console.log(`${name}-table-wide.webp`, o.width, o.height, Math.round(o.size / 1024) + " KB");
}

// Wide Blue garden, dinner, emerald, football and reunion tables, and the tall New Year table (owner's pictures, 17 Dec 2026).
for (const name of ["bluegarden", "dinner", "emerald", "football", "reunion"]) {
  const o = await sharp(`images/photos/painted/${name}-table-wide-002.jpeg`).resize(1920, null, { kernel: "lanczos3" })
    .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(`public/art/scenes/${name}-table-wide.webp`);
  console.log(`${name}-table-wide.webp`, o.width, o.height, Math.round(o.size / 1024) + " KB");
}
const ny = await sharp("images/photos/painted/newyear-table-001.jpeg").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile("public/art/scenes/newyear-table.webp");
console.log("newyear-table.webp", ny.width, ny.height, Math.round(ny.size / 1024) + " KB");
for (const [name, src] of [["birthday", "birthday-table-wide-003"], ["lanterns", "lanterns-table-wide-004"]]) {
  const o = await sharp(`images/photos/painted/${src}.jpeg`).resize(1920, null, { kernel: "lanczos3" })
    .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(`public/art/scenes/${name}-table-wide.webp`);
  console.log(`${name}-table-wide.webp`, o.width, o.height, Math.round(o.size / 1024) + " KB");
}
const linen = await sharp("images/photos/painted/ivory-linen-table-002.jpeg").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile("public/art/scenes/ivory-linen-table.webp");
console.log("ivory-linen-table.webp", linen.width, linen.height, Math.round(linen.size / 1024) + " KB");
const linenWide = await sharp("images/photos/painted/ivory-linen-table-wide-001.jpeg").resize(1920, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile("public/art/scenes/ivory-linen-table-wide.webp");
console.log("ivory-linen-table-wide.webp", linenWide.width, linenWide.height, Math.round(linenWide.size / 1024) + " KB");
const nyWide = await sharp("images/photos/painted/newyear-table-wide-002.jpeg").resize(1920, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile("public/art/scenes/newyear-table-wide.webp");
console.log("newyear-table-wide.webp", nyWide.width, nyWide.height, Math.round(nyWide.size / 1024) + " KB");
