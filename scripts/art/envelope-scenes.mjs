// The scenes the portrait envelope sits on, one per kind of event, and what is tucked under
// its seal (flagship designs, 6 Dec 2026). Recraft REST API drafts (paid units) in
// images/recraft-drafts/; scenes enlarged with crisp-upscale, sprigs cut with remove-bg.
//   node scripts/art/envelope-scenes.mjs
import sharp from "sharp";

const D = "images/recraft-drafts/festive/", OUT = "public/art/scenes/";

// Christmas: a dark wooden table, pine, oranges, candle and sparkles round the edges
const scene = await sharp(D + "scene-xmas-1796572864299-2-crisp.webp").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(OUT + "christmas-table.webp");
console.log("christmas-table.webp", scene.width, scene.height, Math.round(scene.size / 1024) + " KB");

// without the little cast shadow under it (the bottom 7%)
const cut = await sharp(D + "sprig-xmas-1796572862950-2-no-bg.webp").trim().toBuffer({ resolveWithObject: true });
const sprig = await sharp(cut.data).extract({ left: 0, top: 0, width: cut.info.width, height: Math.round(cut.info.height * 0.93) }).trim()
  .resize(520, null, { kernel: "lanczos3" })
  .webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile(OUT + "christmas-sprig.webp");
console.log("christmas-sprig.webp", sprig.width, sprig.height, Math.round(sprig.size / 1024) + " KB");
