// Makes the pictures for the "Christmas bow" border, the first flagship design (6 Dec 2026),
// from Recraft draft xbow-a-…-1 (REST API, paid units; prompt beside it in
// images/recraft-drafts/festive/). The white paper is made see-through and the draft's own
// thin red frame is taken out: the frame is drawn in CSS instead (.ev-cbRail), so it stays
// crisp and stretches to any card height, and the pine sits over it.
//   node scripts/art/christmas-bow-frame.mjs
import sharp from "sharp";

const SRC = "images/recraft-drafts/festive/xbow-a-1796569439071-1.webp", OUT = "public/art/frames/";
const W = 832;

const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// the draft's frame: side rails at x 18–24 and 808–813, bottom line at y 1256–1261 (mended below)

// fill the old frame line with a mirror of the pixels either side of it, so the pine it
// crossed carries on with its own texture (rubbing it out left pale streaks, and blending
// across it left smudges)
function mend(data, width, height, top) {
  const px = (x, y) => (y * width + x) * 3;
  const copy = (to, from) => { for (let c = 0; c < 3; c++) data[to + c] = data[from + c]; };
  const across = (x0, x1) => {
    const mid = (x0 + x1) / 2;
    for (let y = 0; y < height; y++) for (let x = x0; x <= x1; x++) {
      copy(px(x, y), px(x <= mid ? x0 - 1 - (x - x0) : x1 + 1 + (x1 - x), y));
    }
  };
  across(14, 29); across(803, 818);
  const y0 = 1251 - top, y1 = 1266 - top, mid = (y0 + y1) / 2;
  if (y0 > 16 && y1 < height - 17) for (let x = 0; x < width; x++) for (let y = y0; y <= y1; y++) {
    copy(px(x, y), px(x, y <= mid ? y0 - 1 - (y - y0) : y1 + 1 + (y1 - y)));
  }
}

async function piece(top, height, name) {
  const data = await sharp(SRC).extract({ left: 0, top, width: W, height }).removeAlpha().raw().toBuffer();
  mend(data, W, height, top);
  const out = Buffer.alloc(W * height * 4);
  for (let i = 0; i < W * height; i++) {
    const [r, g, b] = data.subarray(i * 3, i * 3 + 3);
    let a = sm(7, 60, 255 - Math.min(r, g, b));
    if (a < 0.05) a = 0;
    // take the white of the paper out of the soft edges, so no pale rim on ivory
    for (let c = 0; c < 3; c++) out[i * 4 + c] = a ? Math.round(clamp((data[i * 3 + c] - 255 * (1 - a)) / Math.max(a, 0.3) / 255) * 255) : 0;
    out[i * 4 + 3] = Math.round(a * 255);
  }
  const info = await sharp(out, { raw: { width: W, height, channels: 4 } })
    .webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(OUT + name);
  console.log(name, info.width, info.height, Math.round(info.size / 1024) + " KB");
}

await piece(0, 660, "christmas-bow-top.webp");
await piece(880, 400, "christmas-bow-bottom.webp");
