// Cuts the two "Suites" lily pictures (Nano Banana, images/borders/suites/, 24 Dec 2026) into a top and a bottom piece
// each, for the borders "Lily white" and "Lily peach". The art is on near-white paper, so (as for Blush rose) plain
// paper-white is made see-through and the white is taken out of the soft edges; the petals keep their own shading.
// A1 has a slightly grey paper grain, so it is flattened to white first.
//   node scripts/art/suite-lilies.mjs [lily-white] [lily-peach] [lily-relief] [dahlia-relief] [peony-relief]  (OUT=folder to write somewhere else)
import sharp from "sharp";

const SRC = "images/borders/suites/";
const OUT = process.env.OUT ?? "public/art/frames/";
const SPLIT = 0.55;
const JOBS = {
  "lily-white": { file: "A1-lily-white.jpeg", flatten: true },
  "lily-peach": { file: "A2-lily-peach.jpeg", flatten: false },
  // paper-relief lilies on pure white (A1-002): white petals must stay solid, so only white connected to the picture's edge is see-through
  "dahlia-relief": { file: "R09.jpeg", flatten: true, flood: true, floodMin: 205, split: 1020 / 1664, topW: 0.72, bottomX: 0.48 },
  // pink paper peonies (R01): two clusters named by rectangles (fractions of the picture), each trimmed to what is drawn
  "peony-relief": { file: "R01.jpeg", flatten: true, flood: true, floodMin: 205, outW: 1000,
    rects: { top: [0.02, 0.0, 0.8, 0.64], bottom: [0.46, 0.6, 0.97, 1.0] } },
  // whole U-shaped wreaths (W01-W10, Nano Banana, 25 Dec 2026): one piece each, trimmed to what is drawn
  "wreath-dahlia": { file: "W06_burgundy_dahlias_anemones.jpeg", flatten: true, flood: true, floodMin: 205, outW: 1200, patches: [[0.5, 0.45], [0.92, 0.05], [0.08, 0.95]], rects: { whole: [0, 0, 1, 1] } },
  "wreath-peony": { file: "W04_pink_peonies.jpeg", flatten: true, flood: true, floodMin: 205, outW: 1200, patches: [[0.5, 0.45], [0.92, 0.05], [0.08, 0.95]], rects: { whole: [0, 0, 1, 1] } },
  "lily-relief": { file: "A1-lily-white-002.jpeg", flatten: false, flood: true, floodMin: 234 },
};
const clamp = (x) => Math.max(0, Math.min(1, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const want = process.argv.slice(2);

for (const [name, job] of Object.entries(JOBS)) {
  if (want.length && !want.includes(name)) continue;
  const img = sharp(SRC + job.file).removeAlpha();
  const { width: SW, height: SH } = await img.clone().metadata();
  const raw = await img.raw().toBuffer();
  // paper colour: the middle of the picture is empty paper
  // paper colour varies a little across the picture (A1 is darker towards the bottom): fit a plane through
  // three empty patches (top right, bottom left, middle) and divide it out
  const patch = (fx, fy) => {
    const s = [0, 0, 0]; let n = 0;
    for (let y = Math.round(SH * fy) - 30; y < Math.round(SH * fy) + 30; y++) for (let x = Math.round(SW * fx) - 30; x < Math.round(SW * fx) + 30; x++) {
      const o = (y * SW + x) * 3; s[0] += raw[o]; s[1] += raw[o + 1]; s[2] += raw[o + 2]; n++;
    }
    return s.map((v) => v / n);
  };
  const spots = job.patches ?? [[0.85, 0.5], [0.9, 0.08], [0.1, 0.92]]; // three empty bits of paper (fractions of the picture)
  const P = job.flatten || job.flood ? spots.map(([fx, fy]) => [fx, fy, patch(fx, fy)]) : null;
  const paper = (x, y, c) => {
    // plane v = a + b*fx + c*fy through the three patches
    const [[x1, y1, v1], [x2, y2, v2], [x3, y3, v3]] = P;
    const d = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1);
    const b = ((v2[c] - v1[c]) * (y3 - y1) - (v3[c] - v1[c]) * (y2 - y1)) / d;
    const cc = ((x2 - x1) * (v3[c] - v1[c]) - (x3 - x1) * (v2[c] - v1[c])) / d;
    return v1[c] + b * (x / SW - x1) + cc * (y / SH - y1);
  };
  let bg = null;
  if (job.flood) {
    bg = new Uint8Array(SW * SH);
    const stack = [];
    const near = (i) => {
      const r = raw[i * 3], g = raw[i * 3 + 1], b = raw[i * 3 + 2], x = i % SW, y = (i / SW) | 0;
      if (job.floodBand) return Math.max(r, g, b) - Math.min(r, g, b) < 14 && Math.abs((r + g + b) / 3 - (paper(x, y, 0) + paper(x, y, 1) + paper(x, y, 2)) / 3) <= job.floodBand;
      return Math.min(r, g, b) >= (job.floodMin ?? 250);
    };
    const push = (i) => { if (!bg[i] && near(i)) { bg[i] = 1; stack.push(i); } };
    for (let x = 0; x < SW; x++) { push(x); push((SH - 1) * SW + x); }
    for (let y = 0; y < SH; y++) { push(y * SW); push(y * SW + SW - 1); }
    while (stack.length) {
      const i = stack.pop(), x = i % SW, y = (i / SW) | 0;
      if (x > 0) push(i - 1); if (x < SW - 1) push(i + 1); if (y > 0) push(i - SW); if (y < SH - 1) push(i + SW);
    }
  }
  let shadow = null;
  if (job.flood) {
    // the soft contact shadow round the art: neutral grey pixels within a few pixels of the background.
    // They are turned into a real shadow (dark, see-through) so they work on any page colour.
    shadow = new Uint8Array(SW * SH);
    let frontier = [];
    for (let i = 0; i < SW * SH; i++) if (bg[i]) { shadow[i] = 1; frontier.push(i); }
    const reach = job.shadowReach ?? 12;
    for (let d = 0; d < reach; d++) {
      const next = [];
      for (const i of frontier) {
        const x = i % SW, y = (i / SW) | 0;
        for (const j of [x > 0 ? i - 1 : -1, x < SW - 1 ? i + 1 : -1, y > 0 ? i - SW : -1, y < SH - 1 ? i + SW : -1]) {
          if (j < 0 || shadow[j]) continue;
          const r = raw[j * 3], g = raw[j * 3 + 1], b = raw[j * 3 + 2];
          if (Math.max(r, g, b) - Math.min(r, g, b) < 16 && (r + g + b) / 3 < (job.floodBand ? (paper(j % SW, (j / SW) | 0, 0) + paper(j % SW, (j / SW) | 0, 1) + paper(j % SW, (j / SW) | 0, 2)) / 3 - job.floodBand - 3 : 214)) { shadow[j] = 1; next.push(j); }
        }
      }
      frontier = next;
    }
  }
  const out = Buffer.alloc(SW * SH * 4);
  for (let i = 0; i < SW * SH; i++) {
    let r = raw[i * 3], g = raw[i * 3 + 1], b = raw[i * 3 + 2];
    if (job.flatten) { const x = i % SW, y = (i / SW) | 0; r = Math.min(255, r * 255 / paper(x, y, 0)); g = Math.min(255, g * 255 / paper(x, y, 1)); b = Math.min(255, b * 255 / paper(x, y, 2)); }
    if (shadow && shadow[i]) {
      const x = i % SW, y = (i / SW) | 0;
      const pap = job.flatten ? 255 : (paper(x, y, 0) + paper(x, y, 1) + paper(x, y, 2)) / 3;
      const dark = clamp(1 - ((r + g + b) / 3) / pap);
      const sa = clamp((dark - 0.05) * 1.5);
      if (sa < 0.04) continue;
      out[i * 4] = 62; out[i * 4 + 1] = 48; out[i * 4 + 2] = 44; out[i * 4 + 3] = Math.round(sa * 255);
      continue;
    }
    let a = 1 - sm(job.flatten ? 246 : 240, job.flatten ? 254 : 251, Math.min(r, g, b));
    a = clamp((a - 0.12) / 0.88);
    if (bg && !bg[i]) a = 1; // inside the art: solid
    if (a < (job.flatten ? 0.38 : 0.12)) continue;
    const un = (v) => (a >= 0.98 ? v : Math.round(clamp((v - 255 * (1 - a)) / a / 255) * 255));
    out[i * 4] = un(r); out[i * 4 + 1] = un(g); out[i * 4 + 2] = un(b); out[i * 4 + 3] = Math.round(a * 255);
  }
  const W = job.outW ?? 1248;
  const H = Math.round(SH * (W / SW));
  let art = sharp(out, { raw: { width: SW, height: SH, channels: 4 } }).resize(W, H, { kernel: "lanczos3" }).sharpen({ sigma: 0.6 });
  let whole = await art.raw().toBuffer();
  const cut = Math.round(H * (job.split ?? SPLIT));
  // optional trimming to the flowers only: the top piece keeps the left topW of the width, the bottom piece the right part from bottomX
  const piece = async (y0, y1, file, x0 = 0, x1 = W) => {
    const rows = [];
    for (let y = y0; y < y1; y++) rows.push(whole.subarray((y * W + x0) * 4, (y * W + x1) * 4));
    const info = await sharp(Buffer.concat(rows), { raw: { width: x1 - x0, height: y1 - y0, channels: 4 } })
      .webp({ quality: 74, alphaQuality: 70, effort: 6, smartSubsample: true }).toFile(OUT + file);
    console.log(file, info.width + "x" + info.height, Math.round(info.size / 1024) + " KB");
  };
  if (job.rects) {
    // each named rectangle, then trimmed to the pixels that are drawn (alpha over 10), with a small margin
    for (const [part, [fx0, fy0, fx1, fy1]] of Object.entries(job.rects)) {
      const x0 = Math.round(W * fx0), x1 = Math.round(W * fx1), y0 = Math.round(H * fy0), y1 = Math.round(H * fy1);
      let bx0 = x1, bx1 = x0, by0 = y1, by1 = y0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (whole[(y * W + x) * 4 + 3] > 10) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      const m = 4;
      await piece(Math.max(y0, by0 - m), Math.min(y1, by1 + m + 1), `${name}-${part}.webp`, Math.max(x0, bx0 - m), Math.min(x1, bx1 + m + 1));
    }
    continue;
  }
  await piece(0, cut, `${name}-top.webp`, 0, job.topW ? Math.round(W * job.topW) : W);
  await piece(cut, H, `${name}-bottom.webp`, job.bottomX ? Math.round(W * job.bottomX) : 0, W);
  console.log(`${name}: whole ${W} x ${H}, top ${cut}, bottom ${H - cut}`);
}
