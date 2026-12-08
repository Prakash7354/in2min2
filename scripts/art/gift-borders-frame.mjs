// Makes the pictures for the two birthday "gift" borders (8 Dec 2026), from Recraft drafts
// balloons-a-…-2 and lanterns-a-…-1 (REST API, paid units; prompts beside them in
// images/recraft-drafts/wedding/), enlarged by Recraft's crisp upscale (4 units each) and cut
// out by Recraft's background removal (10 units each), the same way as Crimson dahlia
// (scripts/art/crimson-dahlia-frame.mjs): the cut-out keeps every part solid, only plain
// paper-white is made see-through, and the white is taken out of soft edges.
//   Gold balloons and gifts: the balloon cluster sweeps from the top-left down to about 45 % and
//   its ribbons hang to 80 % on the left; the second cluster starts at about 28 % on the right.
//   So the top piece is the whole width down to 28 %, then the left half down to 80 %; the
//   bottom piece is everything else from 28 % down. Nothing is in both.
//   Lanterns and gifts: a clean gap between 41 % and 54 %, so a straight cut at 47 %.
//   node scripts/art/gift-borders-frame.mjs
import sharp from "sharp";

const OUT = "public/art/frames/";
const W = 1248;
const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const JOBS = [
  { src: "images/recraft-drafts/wedding/balloons-a-1796742253944-2", name: "gold-balloons", flood: true, topEnd: 0.80, bottomStart: 0.28,
    inTop: (x, y, w, h) => y < h * 0.80 && (x < w * 0.5 || y < h * 0.28) },
  { src: "images/recraft-drafts/wedding/lanterns-a-1796742254615-1", name: "lanterns", topEnd: 0.47, bottomStart: 0.47,
    inTop: (x, y, w, h) => y < h * 0.47 },
];

for (const job of JOBS) {
  const rgb = sharp(job.src + "-crisp.webp").removeAlpha();
  const { width: SW, height: SH } = await rgb.clone().metadata();
  const raw = await rgb.raw().toBuffer();
  const api = await sharp(job.src + "-crisp-no-bg.webp").ensureAlpha().extractChannel(3).raw().toBuffer();
  const out = Buffer.alloc(SW * SH * 4);
  // Balloons (flood): white highlights INSIDE a balloon must stay solid on a dark page, so the
  // cut-out's own edge is trusted, and only the pale, colourless shadow and fringe that touch
  // the outside are removed, found by spreading in from the see-through background.
  const gone = new Uint8Array(SW * SH);
  if (job.flood) {
    const queue = new Int32Array(SW * SH); let qh = 0, qt = 0;
    const pale = (i) => { const r = raw[i * 3], g = raw[i * 3 + 1], b = raw[i * 3 + 2]; return Math.min(r, g, b) >= 196 && Math.max(r, g, b) - Math.min(r, g, b) <= 26; };
    for (let i = 0; i < SW * SH; i++) if (api[i] < 128) { gone[i] = 1; queue[qt++] = i; }
    while (qh < qt) {
      const i = queue[qh++], x = i % SW, y = (i - x) / SW;
      for (const j of [x > 0 ? i - 1 : -1, x < SW - 1 ? i + 1 : -1, y > 0 ? i - SW : -1, y < SH - 1 ? i + SW : -1]) {
        if (j >= 0 && !gone[j] && pale(j)) { gone[j] = 1; queue[qt++] = j; }
      }
    }
  }
  for (let i = 0; i < SW * SH; i++) {
    const r = raw[i * 3], g = raw[i * 3 + 1], b = raw[i * 3 + 2];
    let a;
    if (job.flood) a = gone[i] ? 0 : api[i] / 255;
    else a = (api[i] / 255) * (1 - sm(240, 251, Math.min(r, g, b)));
    if (a < 0.04) a = 0;
    if (a === 0) continue;
    const un = (v) => (a >= 0.98 ? v : Math.round(clamp((v - 255 * (1 - a)) / a / 255) * 255));
    out[i * 4] = un(r); out[i * 4 + 1] = un(g); out[i * 4 + 2] = un(b);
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
    const info = await sharp(buf, { raw: { width: W, height: y1 - y0, channels: 4 } })
      .webp({ quality: 78, alphaQuality: 84, effort: 6, smartSubsample: true }).toFile(OUT + file);
    console.log(file, info.width, info.height, Math.round(info.size / 1024) + " KB");
  };
  await piece(0, topEnd, (x, y) => job.inTop(x, y, W, H), `${job.name}-top.webp`);
  await piece(bottomStart, H, (x, y) => !job.inTop(x, y, W, H), `${job.name}-bottom.webp`);
  console.log(`${job.name}: whole ${W} x ${H}`);
}
