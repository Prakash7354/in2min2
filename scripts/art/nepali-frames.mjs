// Makes the pictures for the two Nepali premium borders (9 Dec 2026), from Recraft drafts made
// from words only (REST API, paid units; prompts beside them in images/recraft-drafts/nepali/):
//   Marigold cascade (Pasni): marigold-m1-…-2 - a lush corner of marigolds, pink lotus, ferns and
//     leaves in the top-left that flows down the left edge into a strand with a gold tassel, and a
//     curved garland of the same sweeping along the bottom and up the right edge (owner, 9 Dec 2026:
//     "a little modern, not a straight horizontal toran: curve, mix flowers with leaves"). The first
//     draft, marigold-a-…-1 (a straight garland across the top and two strands down the sides), is kept
//     in the drafts folder but no longer used.
//   Marigold toran (Pasni, a second Marigold border, owner, 9 Dec 2026: "close to a toran look"):
//     toran-t1-…-1 - two looping garlands with crimson rhododendron, pink lotus and ferns in the top
//     corners, strands with gold tassels and bells down both sides, and a bouquet of marigolds round a
//     pink lotus with ferns and round leaves in each bottom corner. Cut straight across the empty middle.
//     (Spare draft: toran-t2-…-2, a pointed-arch toran with a gold pendant and bead drapes.)
//   Himalayan blooms (Lhosar): lhosar-c-…-2 - two strings of prayer flags high across the top, a big
//     blue poppy and rhododendron truss in the top-left corner, a matching cluster bottom-right.
// Each was enlarged by Recraft's crisp upscale (4 units) and cut out by its background removal (10 units).
// Recraft's cut-out of the Marigold picture kept only the bottom-right cluster, so its top 64 % was
// cut out again on its own ("-crisptop-no-bg", 10 units) and the two are merged (the larger see-through
// value wins).
// The cut-out is trusted (no wide "near-white becomes see-through" step): the white flags, jasmine
// buds and pale poppies must stay solid on a dark page. Only the purest paper white (255 down to 246)
// is made see-through, which clears the slivers of paper that Recraft's cut leaves trapped between
// flowers; the white flags and buds are creamier than that (about 240), so they stay.
// Both are cut in a step: the left cluster runs far down, the right one starts low. Nothing is in both pieces.
//   node scripts/art/nepali-frames.mjs
import sharp from "sharp";

const OUT = "public/art/frames/";
const W = 1248;
const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Clears tiny loose specks that a cut-out leaves behind (a hairline wisp, a few stray pixels): any separate
// piece smaller than about 22 x 22 px. Looked at on a quarter-size copy; petals and small flowers are far bigger.
function despeckle(buf, w, h) {
  const S = 4, gw = Math.floor(w / S), gh = Math.floor(h / S), lab = new Int32Array(gw * gh);
  const solid = (x, y) => buf[(y * S * w + x * S) * 4 + 3] >= 60;
  let id = 0, cleared = 0;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    if (lab[y * gw + x] || !solid(x, y)) continue;
    const members = [[x, y]]; lab[y * gw + x] = ++id;
    for (let k = 0; k < members.length; k++) {
      const [cx, cy] = members[k];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= gw || ny >= gh || lab[ny * gw + nx] || !solid(nx, ny)) continue;
        lab[ny * gw + nx] = id; members.push([nx, ny]);
      }
    }
    if (members.length < 30) {
      cleared++;
      for (const [cx, cy] of members) for (let yy = cy * S - 2; yy < cy * S + S + 2; yy++) for (let xx = cx * S - 2; xx < cx * S + S + 2; xx++)
        if (xx >= 0 && yy >= 0 && xx < w && yy < h) buf[(yy * w + xx) * 4 + 3] = 0;
    }
  }
  return cleared;
}

const JOBS = [
  { src: "images/recraft-drafts/nepali/marigold-m1-1796755605344-2", name: "marigold-cascade", topEnd: 0.61, bottomStart: 0.49, topCut: 0.64,
    inTop: (x, y, w, h) => y < h * 0.61 && (x < w * 0.5 || y < h * 0.16) },
  { src: "images/recraft-drafts/nepali/toran-t1-1796758874176-1", name: "marigold-toran", topEnd: 0.64, bottomStart: 0.64, keepSpecks: true, // the fine leaf strings are made of small pieces
   
    inTop: (x, y, w, h) => y < h * 0.64 },
  { src: "images/recraft-drafts/nepali/lhosar-c-1796754780563-2", name: "himalayan-blooms", topEnd: 0.585, bottomStart: 0.50,
    inTop: (x, y, w, h) => y < h * 0.585 && (x < w * 0.5 || y < h * 0.17) },
];

for (const job of JOBS) {
  const rgb = sharp(job.src + "-crisp.webp").removeAlpha();
  const { width: SW, height: SH } = await rgb.clone().metadata();
  const raw = await rgb.raw().toBuffer();
  const api = await sharp(job.src + "-crisp-no-bg.webp").ensureAlpha().extractChannel(3).raw().toBuffer();
  if (job.topCut) {
    const t = sharp(job.src + "-crisptop-no-bg.webp").ensureAlpha().extractChannel(3);
    const top = await t.raw().toBuffer();
    for (let i = 0; i < top.length; i++) api[i] = Math.max(api[i], top[i]);
  }
  const out = Buffer.alloc(SW * SH * 4);
  for (let i = 0; i < SW * SH; i++) {
    const a = (api[i] / 255) * (1 - sm(246, 252, Math.min(raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2])));
    if (a < 0.04) continue;
    const un = (v) => (a >= 0.98 ? v : Math.round(clamp((v - 255 * (1 - a)) / a / 255) * 255));
    out[i * 4] = un(raw[i * 3]); out[i * 4 + 1] = un(raw[i * 3 + 1]); out[i * 4 + 2] = un(raw[i * 3 + 2]);
    out[i * 4 + 3] = Math.round(a * 255);
  }
  const H = Math.round(SH * (W / SW));
  const whole = await sharp(out, { raw: { width: SW, height: SH, channels: 4 } })
    .resize(W, H, { kernel: "lanczos3" }).sharpen({ sigma: 0.6 }).raw().toBuffer();
  const topEnd = Math.round(H * job.topEnd), bottomStart = Math.round(H * job.bottomStart);
  const piece = async (y0, y1, mine, file) => {
    const buf = Buffer.alloc(W * (y1 - y0) * 4);
    for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
      if (!mine(x, y)) continue;
      const s = (y * W + x) * 4, d = ((y - y0) * W + x) * 4;
      whole.copy(buf, d, s, s + 4);
    }
    const specks = job.keepSpecks ? 0 : despeckle(buf, W, y1 - y0);
    const info = await sharp(buf, { raw: { width: W, height: y1 - y0, channels: 4 } })
      .webp({ quality: 78, alphaQuality: 84, effort: 6, smartSubsample: true }).toFile(OUT + file);
    console.log(file, info.width, info.height, Math.round(info.size / 1024) + " KB" + (specks ? `, ${specks} specks cleared` : ""));
  };
  await piece(0, topEnd, (x, y) => job.inTop(x, y, W, H), `${job.name}-top.webp`);
  await piece(bottomStart, H, (x, y) => !job.inTop(x, y, W, H), `${job.name}-bottom.webp`);
  console.log(`${job.name}: whole ${W} x ${H}; top ${W} / ${topEnd}, bottom ${W} / ${H - bottomStart}`);
}

// The flower bunch for the top middle of the Marigold toran (owner, 9 Dec 2026: "add a bunch of flowers in the
// top middle, break the total traditional toran design with modern style"). Recraft's own cut-out (4096 px,
// transparent) is trimmed to what is drawn and made 520 px wide: it is shown at about a quarter of the card.
{
  const src = "images/recraft-drafts/nepali/toran-mid-1796759117578-2-crisp-no-bg.webp";
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    if (data[(y * info.width + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  const out = await sharp(src).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
    .resize(520, null, { kernel: "lanczos3" }).sharpen({ sigma: 0.5 })
    .webp({ quality: 82, alphaQuality: 88, effort: 6, smartSubsample: true }).toFile(OUT + "marigold-toran-mid.webp");
  console.log("marigold-toran-mid.webp", out.width, out.height, Math.round(out.size / 1024) + " KB");
}
