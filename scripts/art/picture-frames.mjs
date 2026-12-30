// Picture borders from the owner's Nano Banana pictures (17 Dec 2026), on flat green or magenta (or cream).
// The flat colour is made see-through and each picture is cut into a top, a side rail (stretched
// between them on the card) and a bottom. "fade" softens the cut edge of the top and bottom pieces
// when there is no rail (the side vines then fade away instead of stopping in a straight line).
//   node scripts/art/picture-frames.mjs            (all)
//   node scripts/art/picture-frames.mjs eid-arch   (only the frames named)
import sharp from "sharp";

const ramp = (v, from, to) => Math.max(0, Math.min(1, (v - from) / (to - from)));
// name, picture (in images/borders), flat colour, rows [from, to] of each piece, options:
//   fade: rows to fade out at the cut edge when there is no rail
//   lo, hi: how strong the flat colour must be to start, and to finish, being see-through
//   despill: fine gold lines and chains drawn over magenta keep no pink cast (a pink or salmon edge
//            pixel is turned back to gold at its own brightness)
const FRAMES = [
  ["diwali-diyas", "festive/diwali-001.jpeg", "magenta", { top: [0, 520], rail: [520, 2330], bottom: [2330, 2720] }],
  ["peacock-diyas", "festive/tihar-002.jpeg", "green", { top: [0, 900], bottom: [2230, 2720] }, { fade: 220 }],
  ["eid-mosaic", "festive/eid-002.jpeg", "green", { top: [0, 1040], rail: [1040, 2200], bottom: [2200, 2720] }],
  ["eid-jali", "festive/eid-003.jpeg", "magenta", { top: [0, 850], rail: [850, 2280], bottom: [2280, 2720] }, { lo: 25, hi: 230, despill: true }],
  ["eid-jasmine", "festive/eid-004.jpeg", "magenta", { top: [0, 950], rail: [950, 2120], bottom: [2120, 2720] }],
  ["mithila-band", "traditional/mithila-003.jpeg", "magenta", { top: [0, 520], rail: [520, 2220], bottom: [2220, 2720] }],
  ["helping-hands", "traditional/charity-001.jpeg", "magenta", { top: [0, 680], rail: [680, 2100], bottom: [2100, 2720] }],
  ["deco-fans", "traditional/corporate-001.jpeg", "green", { top: [0, 300], rail: [300, 2420], bottom: [2420, 2720] }],
  ["deco-arches", "traditional/corporate-002.jpeg", "green", { top: [0, 380], rail: [380, 2310], bottom: [2310, 2720] }],
  ["baby-elephants", "traditional/baby-namin-002.jpeg", "magenta", { top: [0, 620], rail: [620, 2130], bottom: [2130, 2720] }],
  ["moon-blossoms", "traditional/baby-naming-001.jpeg", "magenta", { top: [0, 590], rail: [590, 2140], bottom: [2140, 2720] }],
  // Second batch (17 Dec 2026, traditional/): anniversary-001, buddha-jayanti-001 (near-twins) and engagement-002 (words baked in) left out.
  ["lovebirds", "traditional/anniversary-002.jpeg", "green", { top: [0, 730], rail: [730, 2270], bottom: [2270, 2720] }],
  ["rocking-horses", "traditional/baby-shower-001.jpeg", "magenta", { top: [0, 590], rail: [590, 2210], bottom: [2210, 2720] }],
  ["cloud-teddies", "traditional/baby-shower-002.jpeg", "magenta", { top: [0, 590], rail: [590, 2210], bottom: [2210, 2720] }],
  ["phulkari", "traditional/baishaki-001.jpeg", "magenta", { top: [0, 500], rail: [500, 2225], bottom: [2225, 2720] }],
  ["lotus-flags", "traditional/buddha-jayanti-002.jpeg", "magenta", { top: [0, 610], rail: [610, 2280], bottom: [2280, 2720] }],
  ["dashain-toran", "traditional/dashain-001.jpeg", "magenta", { top: [0, 530], rail: [530, 2430], bottom: [2430, 2720] }],
  ["rose-arch", "traditional/engagement-001.jpeg", "magenta", { top: [0, 610], rail: [610, 2375], bottom: [2375, 2720] }],
  ["laurel-scroll", "traditional/graduation-001.jpeg", "green", { top: [0, 445], rail: [445, 2235], bottom: [2235, 2720] }],
  ["house-toran", "traditional/house-warming-001.jpeg", "magenta", { top: [0, 985], rail: [985, 2445], bottom: [2445, 2720] }],
  ["plum-lanterns", "traditional/lunar-newyear-001.jpeg", "green", { top: [0, 560], rail: [560, 2175], bottom: [2175, 2720] }],
  ["mithila-pond", "traditional/mithila-wedding-004.jpeg", "magenta", { top: [0, 710], rail: [710, 2170], bottom: [2170, 2720] }],
  ["newari-arch", "traditional/newari-paubha-001.jpeg", "green", { top: [0, 620], rail: [620, 2205], bottom: [2205, 2720] }],
  ["sayapatri", "traditional/sayepatri-001.jpeg", "magenta", { top: [0, 460], rail: [460, 2225], bottom: [2225, 2720] }],
  ["engagement-rings", "traditional/engagement-ring-003.jpeg", "magenta", { top: [0, 830], rail: [830, 2070], bottom: [2070, 2720] }],
  ["teej-bangles", "traditional/teej-001.jpeg", "magenta", { top: [0, 490], rail: [490, 2265], bottom: [2265, 2720] }],
  // Art set 2, batch 2 (20 Dec 2026, set2/).
  ["boho-pampas", "set2/boho-001.jpeg", "green", { top: [0, 940], rail: [940, 1930], bottom: [1930, 2720] }],
  ["olive-arches", "set2/modern-001.jpeg", "magenta", { top: [0, 780], rail: [780, 2000], bottom: [2000, 2720] }],
  ["tropical-orchids", "set2/tropical-001.jpeg", "magenta", { top: [0, 1220], bottom: [1600, 2720] }, { fade: 290 }],
  ["pressed-flowers", "set2/pressed-001.jpeg", "magenta", { top: [0, 930], rail: [930, 1850], bottom: [1850, 2720] }],
  ["lemon-tiles", "set2/mediterranean-001.jpeg", "magenta", { top: [0, 1090], rail: [1090, 1930], bottom: [1930, 2595] }],
  // Art set 2, batches 3 and 4 (21 Dec 2026, set2/).
  ["celestial-night", "set2/celestial-001.jpeg", "green", { top: [0, 990], rail: [990, 1794], bottom: [1794, 2720] }],
  ["disco-lights", "set2/disco-001.jpeg", "green", { top: [0, 940], rail: [940, 1850], bottom: [1850, 2720] }],
  ["fun-run", "set2/funrun-001.jpeg", "magenta", { top: [0, 694], rail: [694, 1783], bottom: [1783, 2720] }],
  ["lantern-garden", "set2/garden-001.jpeg", "magenta", { top: [0, 930], rail: [930, 1944], bottom: [1944, 2720] }],
  ["harvest-home", "set2/harvest-001.jpeg", "magenta", { top: [0, 1113], rail: [1113, 1813], bottom: [1813, 2720] }],
  ["misty-hills", "set2/hills-001.jpeg", "green", { top: [0, 827], rail: [827, 2121], bottom: [2121, 2720] }],
  ["jungle-friends", "set2/safari-001.jpeg", "magenta", { top: [0, 960], rail: [960, 1697], bottom: [1697, 2720] }],
  ["under-the-sea", "set2/sea-001.jpeg", "magenta", { top: [0, 989], rail: [989, 1756], bottom: [1756, 2720] }],
  ["space-rocket", "set2/space-001.jpeg", "green", { top: [0, 953], rail: [953, 1761], bottom: [1761, 2720] }],
  // Art set 2, batches 5 and 6 (21 Dec 2026, set2/).
  ["dino-jungle", "set2/dinosaur-001.jpeg", "magenta", { top: [0, 900], rail: [900, 1950], bottom: [1950, 2720] }],
  ["unicorn-rainbow", "set2/unicorn-001.jpeg", "magenta", { top: [0, 850], rail: [850, 1880], bottom: [1880, 2720] }],
  ["explorer-map", "set2/explorer-001.jpeg", "magenta", { top: [0, 830], rail: [830, 1930], bottom: [1930, 2720] }],
  ["awards-night", "set2/awards-001.jpeg", "magenta", { top: [0, 1050], rail: [1050, 1730], bottom: [1730, 2720] }],
  ["snow-village", "set2/village-001.jpeg", "magenta", { top: [0, 850], rail: [850, 1900], bottom: [1900, 2720] }, { unpink: true }],
  ["holi-colours", "set2/holi-002.jpeg .jpeg", "cream", { top: [0, 870], rail: [870, 1450], bottom: [1840, 2720] }],
  ["cranes-peonies", "set2/eastasian-001.jpeg", "magenta", { top: [0, 1000], rail: [1000, 1700], bottom: [1700, 2720] }],
  ["cricket-green", "set2/cricket-001.jpeg", "magenta", { top: [0, 720], rail: [720, 2100], bottom: [2100, 2720] }],
  ["doves-candles", "set2/dove-001.jpeg", "magenta", { top: [0, 820], rail: [820, 1920], bottom: [1920, 2720] }],
  ["hanukkah-lights", "set2/hanukkah-001.jpeg", "magenta", { top: [0, 700], rail: [700, 1990], bottom: [1990, 2720] }],
  // Set 11 (30 Dec 2026, suites/N01 to N04): fireworks and night-sky cards.
  ["skyline-fireworks", "suites/N01.jpeg", "green", { top: [0, 560], rail: [560, 2060], bottom: [2060, 2720] }],
  ["sparklers", "suites/N02.jpeg", "green", { top: [0, 640], rail: [640, 2050], bottom: [2050, 2720] }],
  ["disco-confetti", "suites/N03.jpeg", "green", { top: [0, 700], rail: [700, 2090], bottom: [2090, 2720] }],
  ["lantern-sky", "suites/N04.jpeg", "green", { top: [0, 780], rail: [780, 1930], bottom: [1930, 2720] }],
];

// A picture painted on cream: big joined-up areas of near-cream become see-through (as cream-frames.mjs),
// so soft powder fades away gently while pale flowers inside their outlines stay solid.
function creamOut(data, W, H) {
  const LO = 5, HI = 38;
  const patch = [[], [], []];
  for (let y = H / 2 - 100; y < H / 2 + 100; y += 4) for (let x = W / 2 - 100; x < W / 2 + 100; x += 4)
    for (let c = 0; c < 3; c++) patch[c].push(data[(y * W + x) * 3 + c]);
  const bg = patch.map((v) => v.sort((a, b) => a - b)[v.length >> 1]);
  const far = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) far[i] = Math.max(...[0, 1, 2].map((c) => Math.abs(data[i * 3 + c] - bg[c])));
  const clear = new Uint8Array(W * H), seen = new Uint8Array(W * H), stack = new Int32Array(W * H);
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || far[s] >= HI) continue;
    let n = 0, plain = 0; const area = [];
    stack[n++] = s; seen[s] = 1;
    while (n) {
      const i = stack[--n]; area.push(i); if (far[i] < 10) plain++;
      const x = i % W;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W])
        if (j >= 0 && j < W * H && !seen[j] && far[j] < HI) { seen[j] = 1; stack[n++] = j; }
    }
    if (area.length > 1500 && plain > area.length * 0.4) for (const i of area) clear[i] = 1;
  }
  const out = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const a = clear[i] ? ramp(far[i], LO, HI) : 1;
    for (let c = 0; c < 3; c++) out[i * 4 + c] = a > 0 && a < 1 ? Math.max(0, Math.min(255, Math.round(bg[c] + (data[i * 3 + c] - bg[c]) / a))) : data[i * 3 + c];
    out[i * 4 + 3] = Math.round(255 * a);
  }
  return out;
}

const only = process.argv.slice(2);
for (const [name, file, key, pieces, opts = {}] of FRAMES) {
  const { fade = 0, despill = false, unpink = false } = opts;
  if (only.length && !only.includes(name)) continue;
  const { data, info } = await sharp("images/borders/" + file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  // how much like the flat colour a pixel is (white, grey and gold score 0)
  const excess = key === "green"
    ? (i) => data[i * 3 + 1] - Math.max(data[i * 3], data[i * 3 + 2])
    : (i) => Math.min(data[i * 3], data[i * 3 + 2]) - data[i * 3 + 1];
  const [lo, hi, edgeAt] = key === "green" ? [opts.lo ?? 50, opts.hi ?? 160, 150] : [opts.lo ?? 70, opts.hi ?? 190, 170];
  const K = key === "green" ? [0, 255, 0] : [255, 0, 255];
  const rgba = key === "cream" ? creamOut(data, W, H) : Buffer.alloc(W * H * 4);
  if (key !== "cream") for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    let edge = false;   // beside the background: take its colour cast out
    for (let dy = -2; dy <= 2 && !edge; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && xx < W && yy >= 0 && yy < H && excess(yy * W + xx) > edgeAt) { edge = true; break; }
    }
    let r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    const a = 1 - ramp(excess(i), lo, hi);
    if (a > 0.02 && a < 1) {   // part see-through: take the flat colour back out of the mix
      const un = (v, k) => Math.max(0, Math.min(255, (v - (1 - a) * k) / a));
      r = un(r, K[0]); g = un(g, K[1]); b = un(b, K[2]);
    }
    if (edge) { if (key === "green") g = Math.min(g, Math.max(r, b) + 10); else { r = Math.min(r, g + 10); b = Math.min(b, g + 10); } }
    if (despill && key === "magenta" && (a < 1 || edge) && (Math.min(r, b) - g > -40 || r - g > 65)) { r = Math.min(255, g + 45); b = Math.max(0, g - 60); }
    // pale smoke painted over magenta: turn its pink cast back to soft white
    if (unpink && Math.min(r, b) - g > 12 && r + g + b > 450) { r = g + 6; b = g + 10; }
    rgba[i * 4] = r; rgba[i * 4 + 1] = g; rgba[i * 4 + 2] = b;
    rgba[i * 4 + 3] = Math.round(255 * a);
  }
  if (fade && !pieces.rail) {
    const [, topEnd] = pieces.top, [botStart] = pieces.bottom;
    for (let y = 0; y < H; y++) {
      const k = y < H / 2 ? ramp(topEnd - y, 0, fade) : ramp(y - botStart, 0, fade);
      if (k < 1) for (let x = 0; x < W; x++) rgba[(y * W + x) * 4 + 3] = Math.round(rgba[(y * W + x) * 4 + 3] * k);
    }
  }
  for (const [piece, [y0, y1]] of Object.entries(pieces)) {
    const cut = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).extract({ left: 0, top: y0, width: W, height: y1 - y0 }).png().toBuffer();
    const r = await sharp(cut).resize(1248).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`public/art/frames/${name}-${piece}.webp`);
    console.log(name, piece, r.width, r.height, Math.round(r.size / 1024) + " KB");
  }
}
