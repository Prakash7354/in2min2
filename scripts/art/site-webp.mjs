// Turn the website's pictures in public/site from JPEG into WebP (smaller, same look).
//   node scripts/art/site-webp.mjs          converts every .jpg there, then deletes the .jpg
// Left alone on purpose: the two "see-before-send" pictures (the Canva phone photo has
// a pixel limit and its own rules, see docs/reference/site-images.md).
// Run it again after making new pictures (scripts/art/painted-photos.sh does).
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("../../public/site/", import.meta.url));
let before = 0, after = 0, n = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".jpg") && !f.startsWith("see-before-send"))) {
  const from = path.join(dir, f), to = from.replace(/\.jpg$/, ".webp");
  await sharp(from).webp({ quality: 80, effort: 6 }).toFile(to);
  before += fs.statSync(from).size; after += fs.statSync(to).size; n++;
  fs.unlinkSync(from);
}
console.log(`${n} pictures: ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB`);
