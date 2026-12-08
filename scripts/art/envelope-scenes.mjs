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

// Blush rose (flagship 2): a wine-velvet table with roses round the edges, and a rose sprig for the seal.
// The sprig's cast shadow is removed by the cut-out; the picture is trimmed to the flowers.
const W = "images/recraft-drafts/wedding/";
const scene2 = await sharp(W + "scene-blush-1796579069717-1-crisp.webp").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(OUT + "blush-table.webp");
console.log("blush-table.webp", scene2.width, scene2.height, Math.round(scene2.size / 1024) + " KB");
const cut2 = await sharp(W + "sprig-blush-1796579068456-2-no-bg.webp").trim().toBuffer({ resolveWithObject: true });
const sprig2 = await sharp(cut2.data).resize(520, null, { kernel: "lanczos3" })
  .webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile(OUT + "blush-sprig.webp");
console.log("blush-sprig.webp", sprig2.width, sprig2.height, Math.round(sprig2.size / 1024) + " KB");

// Crimson dahlia (flagship 3): a round walnut table with crimson dahlias, gold leaves and ferns round
// the edges and a candle, and a dahlia sprig tied with gold cord for the seal.
const scene3 = await sharp(W + "scene-dahlia-1796587352647-1-crisp.webp").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(OUT + "dahlia-table.webp");
console.log("dahlia-table.webp", scene3.width, scene3.height, Math.round(scene3.size / 1024) + " KB");
const cut3 = await sharp(W + "sprig-dahlia-1796587351320-1-no-bg.webp").trim().toBuffer({ resolveWithObject: true });
const sprig3 = await sharp(cut3.data).resize(520, null, { kernel: "lanczos3" })
  .webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile(OUT + "dahlia-sprig.webp");
console.log("dahlia-sprig.webp", sprig3.width, sprig3.height, Math.round(sprig3.size / 1024) + " KB");

// Blue garden (flagship 4): a midnight-blue velvet table with blue hydrangeas, delphinium, white
// anemones and eucalyptus round the edges and a candle, and a sprig tied with gold cord for the seal.
const scene4 = await sharp(W + "scene-bluegarden-1796591302869-1-crisp.webp").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(OUT + "bluegarden-table.webp");
console.log("bluegarden-table.webp", scene4.width, scene4.height, Math.round(scene4.size / 1024) + " KB");
const cut4 = await sharp(W + "sprig-bluegarden-1796591307375-1-no-bg.webp").trim().toBuffer({ resolveWithObject: true });
const sprig4 = await sharp(cut4.data).resize(520, null, { kernel: "lanczos3" })
  .webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile(OUT + "bluegarden-sprig.webp");
console.log("bluegarden-sprig.webp", sprig4.width, sprig4.height, Math.round(sprig4.size / 1024) + " KB");

// Birthday blooms (flagship 5): a plum velvet table with sunflowers, zinnias, dahlias and ranunculus
// round the edges, gold stars, confetti and ribbons, and a flower sprig with gold ribbons for the seal.
const scene5 = await sharp(W + "scene-birthday-1796592335099-2-crisp.webp").resize(1080, null, { kernel: "lanczos3" })
  .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(OUT + "birthday-table.webp");
console.log("birthday-table.webp", scene5.width, scene5.height, Math.round(scene5.size / 1024) + " KB");
const cut5 = await sharp(W + "sprig-birthday-1796592339161-1-no-bg.webp").trim().toBuffer({ resolveWithObject: true });
const sprig5 = await sharp(cut5.data).resize(520, null, { kernel: "lanczos3" })
  .webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile(OUT + "birthday-sprig.webp");
console.log("birthday-sprig.webp", sprig5.width, sprig5.height, Math.round(sprig5.size / 1024) + " KB");

// Birthday borders (8 Dec 2026): Peonies and bubbly, Roses and bubbly, Gold balloons, Lanterns.
// Each table has a birthday cake, gifts in glossy satin ribbons and its own flowers or lights;
// every candle and lamp is lit (cultural rule). The sprig carries a glossy ribbon bow.
for (const [name, scn, spr] of [
  ["peony", "scene-peony-1796749340960-2-crisp", "sprig-peony-1796749323657-2-no-bg"],
  ["rosebub", "scene-rosebub-1796749325882-1-crisp", "sprig-rosebub-1796749322306-2-no-bg"],
  ["balloons", "scene-balloons-1796749323631-1-crisp", "sprig-balloons-1796749323248-2-no-bg"],
  ["lanterns", "scene-lanterns-1796749324516-2-crisp", "sprig-lanterns-1796749365920-2-no-bg"],
]) {
  const s = await sharp(W + scn + ".webp").resize(1080, null, { kernel: "lanczos3" })
    .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(OUT + name + "-table.webp");
  console.log(name + "-table.webp", s.width, s.height, Math.round(s.size / 1024) + " KB");
  const c = await sharp(W + spr + ".webp").trim().toBuffer({ resolveWithObject: true });
  const p = await sharp(c.data).resize(520, null, { kernel: "lanczos3" })
    .webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile(OUT + name + "-sprig.webp");
  console.log(name + "-sprig.webp", p.width, p.height, Math.round(p.size / 1024) + " KB");
}

// Marigold borders (9 Dec 2026, redone with flowers in all four corners at the owner's request): Marigold cascade on a carved teak table (a marigold, lotus
// and ferns round a lit brass diya) and Marigold toran on teal silk (garlands, hanging bells, lotus,
// a lit diya). Both diyas are lit (cultural rule). Drafts in images/recraft-drafts/nepali/.
const N = "images/recraft-drafts/nepali/";
for (const [name, scn, spr] of [
  ["mgcascade", "scene4-mgcascade-1796761072226-1-crisp", "sprig-mgcascade-1796760267239-2-no-bg"],
  ["mgtoran", "scene4-mgtoran-1796761077059-1-crisp", "sprig-mgtoran-1796760272371-2-no-bg"],
  ["hmb", "scene-hmb-1796760798507-1-crisp", "sprig-hmb-1796760803711-2-no-bg"], // Himalayan blooms: slate table, a flower cluster in all four corners, a lit butter lamp
]) {
  const s = await sharp(N + scn + ".webp").resize(1080, null, { kernel: "lanczos3" })
    .webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(OUT + name + "-table.webp");
  console.log(name + "-table.webp", s.width, s.height, Math.round(s.size / 1024) + " KB");
  const c = await sharp(N + spr + ".webp").trim().toBuffer({ resolveWithObject: true });
  const p = await sharp(c.data).resize(520, null, { kernel: "lanczos3" })
    .webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile(OUT + name + "-sprig.webp");
  console.log(name + "-sprig.webp", p.width, p.height, Math.round(p.size / 1024) + " KB");
}
