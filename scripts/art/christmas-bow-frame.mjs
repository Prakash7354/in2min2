// Makes the pictures for the "Christmas bow" border, the first flagship design (6 Dec 2026),
// from Recraft draft xbow-a-…-1 (REST API, paid units; prompt beside it in
// images/recraft-drafts/festive/), enlarged by Recraft's crisp upscale (…-1-crisp, 4 units)
// worked at twice the draft's size, lightly sharpened and saved at 1.5 times, so it stays crisp on phone screens.
// The white paper is made see-through and the draft's own thin red frame is covered with a
// copy of the pine beside it: the frame is drawn in CSS instead (.ev-cbRail), so it
// stays sharp and stretches to any card height.
//   node scripts/art/christmas-bow-frame.mjs            (add --stars to print where the gold stars are)
import sharp from "sharp";

const SRC = "images/recraft-drafts/festive/xbow-a-1796569439071-1-crisp.webp", OUT = "public/art/frames/";
const K = 2;                      // the draft was 832 × 1280; everything below is in draft pixels × K
const W = 832 * K, H = 1280 * K;

const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// the draft's frame: side rails at x 18–24 and 808–813, bottom line at y 1256–1261
function mend(data, width, height, top) {
  const px = (x, y) => (y * width + x) * 3;
  const copy = (to, from) => { for (let c = 0; c < 3; c++) data[to + c] = data[from + c]; };
  // copy the pine from just beside the band, shifted (a mirror made zig-zags)
  const across = (x0, x1, dir) => {
    const bw = x1 - x0 + 1;
    for (let y = 0; y < height; y++) for (let x = x0; x <= x1; x++) copy(px(x, y), px(x + dir * bw, y));
  };
  across(14 * K, 29 * K + 1, 1); across(803 * K, 818 * K + 1, -1);
  const y0 = 1251 * K - top, y1 = 1266 * K + 1 - top, bh = y1 - y0 + 1;
  if (y0 > 40 && y1 < height - 40) for (let x = 0; x < width; x++) for (let y = y0; y <= y1; y++) copy(px(x, y), px(x, y - bh));
}

const big = await sharp(SRC).resize(W, H, { kernel: "lanczos3" }).removeAlpha().toBuffer();

async function piece(top, height, name) {
  const data = await sharp(big).extract({ left: 0, top: top * K, width: W, height: height * K })
    .sharpen({ sigma: 0.7, m1: 0.6, m2: 1.2 }).raw().toBuffer();
  const h = height * K;
  mend(data, W, h, top * K);
  const out = Buffer.alloc(W * h * 4);
  for (let i = 0; i < W * h; i++) {
    let a = sm(7, 60, 255 - Math.min(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]));
    if (a < 0.05) a = 0;
    // take the white of the paper out of the soft edges, so no pale rim on ivory
    for (let c = 0; c < 3; c++) out[i * 4 + c] = a ? Math.round(clamp((data[i * 3 + c] - 255 * (1 - a)) / Math.max(a, 0.3) / 255) * 255) : 0;
    out[i * 4 + 3] = Math.round(a * 255);
  }
  // saved 1248 px wide: sharp on a phone's screen (the card is at most 560 px), about half the weight of 1664
  const info = await sharp(out, { raw: { width: W, height: h, channels: 4 } }).resize(1248, null, { kernel: "lanczos3" })
    .webp({ quality: 66, alphaQuality: 70, effort: 6, smartSubsample: true }).toFile(OUT + name);
  console.log(name, info.width, info.height, Math.round(info.size / 1024) + " KB");
  return { data, h };
}

const top = await piece(0, 660, "christmas-bow-top.webp");
const bottom = await piece(880, 400, "christmas-bow-bottom.webp");

// the small painted gold stars, as per cent across and down each picture, for the twinkles
// (ChristmasBow in components/event/borders.tsx)
if (process.argv.includes("--stars")) {
  for (const [label, { data, h }] of [["top", top], ["bottom", bottom]]) {
    const gold = (i) => { const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2]; return r > 150 && g > 110 && b < 0.8 * g && r - b > 60 && r < 245 && Math.abs(r - g) < 70; };
    const seen = new Uint8Array(W * h), found = [];
    for (let s = 0; s < W * h; s++) {
      if (seen[s] || !gold(s)) continue;
      const part = [s]; seen[s] = 1;
      for (let k = 0; k < part.length; k++) {
        const i = part[k], x = i % W;
        for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * h && !seen[j] && gold(j)) { seen[j] = 1; part.push(j); }
      }
      if (part.length < 60 || part.length > 2500) continue;
      let sx = 0, sy = 0, minX = W, maxX = 0, minY = h, maxY = 0;
      for (const i of part) { const x = i % W, y = (i - x) / W; sx += x; sy += y; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
      const bw = maxX - minX, bh = maxY - minY;
      if (bw < 8 || bh < 8 || bw > 3 * bh || bh > 3 * bw || part.length > 0.6 * bw * bh) continue; // stars are thin crosses, not blobs
      found.push([+(sx / part.length / W * 100).toFixed(1), +(sy / part.length / h * 100).toFixed(1), Math.max(bw, bh)]);
    }
    console.log(label, JSON.stringify(found));
  }
}
