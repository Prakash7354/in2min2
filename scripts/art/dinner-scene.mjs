// The dinner table the portrait envelope sits on for the designs with no scene of their own
// (17 Dec 2026): walnut, champagne, a navy napkin and gold-rimmed plate, gold cutlery and orchids,
// two lit candles. The owner's Nano Banana picture (images/photos/painted/top-down-stationary-001.jpeg,
// 1080 x 1920, the middle left clear for the envelope).
//   node scripts/art/dinner-scene.mjs
import sharp from "sharp";

const out = await sharp("images/photos/painted/top-down-stationary-001.jpeg").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile("public/art/scenes/dinner-table.webp");
console.log("dinner-table.webp", out.width, out.height, Math.round(out.size / 1024) + " KB");
