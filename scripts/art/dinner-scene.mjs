// The dinner table the portrait envelope sits on for the designs with no scene of their own
// (17 Dec 2026): walnut, champagne, a navy napkin and gold-rimmed plate, gold cutlery and orchids,
// two lit candles. The owner's Nano Banana picture (images/photos/painted/top-down-stationary-001.jpeg,
// 1080 x 1920, the middle left clear for the envelope).
//   node scripts/art/dinner-scene.mjs
import sharp from "sharp";

const out = await sharp("images/photos/painted/top-down-stationary-001.jpeg").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile("public/art/scenes/dinner-table.webp");
console.log("dinner-table.webp", out.width, out.height, Math.round(out.size / 1024) + " KB");

// The Pasni toran table without its bright marigold mala (owner's Nano Banana edit, 17 Dec 2026),
// replacing the Recraft one made by envelope-scenes.mjs (do not run that script's toran line again).
const toran = await sharp("images/photos/painted/pasni-toran-table-to-edit.jpeg").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile("public/art/scenes/mgtoran-table.webp");
console.log("mgtoran-table.webp", toran.width, toran.height, Math.round(toran.size / 1024) + " KB");
