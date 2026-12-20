// Panche baja and Banana garden borders (20 Dec 2026), from the owner's Nano Banana pictures in images/borders/set2/:
// cream made see-through, the S-shaped side horns left out, a rose and marigold vine drawn down Panche baja's sides,
// and a rose crest on Banana garden. Roses are cut from boho-001. Run from the repo root.
import sharp from "sharp";
const ramp = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
const K = 1530 / 1449;            // seen size -> real size
const px = (v) => Math.round(v * K);
async function load(file) {
  const { data, info } = await sharp("images/borders/set2/" + file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const p = [[], [], []];
  for (let y = H / 2 - 100; y < H / 2 + 100; y += 4) for (let x = W / 2 - 100; x < W / 2 + 100; x += 4) for (let c = 0; c < 3; c++) p[c].push(data[(y * W + x) * 3 + c]);
  const bg = p.map((v) => v.sort((a, b) => a - b)[v.length >> 1]);
  const far = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) far[i] = Math.max(...[0, 1, 2].map((c) => Math.abs(data[i * 3 + c] - bg[c])));
  const clear = new Uint8Array(W * H), seen = new Uint8Array(W * H), stack = new Int32Array(W * H);
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || far[s] >= 38) continue;
    let n = 0, plain = 0; const area = []; stack[n++] = s; seen[s] = 1;
    while (n) { const i = stack[--n]; area.push(i); if (far[i] < 16) plain++; const x = i % W;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !seen[j] && far[j] < 38) { seen[j] = 1; stack[n++] = j; } }
    if (area.length > 1500 && plain > area.length * 0.4) for (const i of area) clear[i] = 1;
  }
  const rgba = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const a = clear[i] ? ramp(far[i], 14, 40) : 1;
    for (let c = 0; c < 3; c++) rgba[i * 4 + c] = a > 0 && a < 1 ? Math.max(0, Math.min(255, Math.round(bg[c] + (data[i * 3 + c] - bg[c]) / a))) : data[i * 3 + c];
    rgba[i * 4 + 3] = Math.round(255 * a);
  }
  return { rgba, W, H };
}
const piece = async (s, x, y, w, h) => sharp(s.rgba, { raw: { width: s.W, height: s.H, channels: 4 } }).extract({ left: x, top: y, width: w, height: h }).png().toBuffer();
const save = async (buf, name) => { const r = await sharp(buf).resize(1248).webp({ quality: 84, alphaQuality: 90 }).toFile(`public/art/frames/${name}.webp`); console.log(name, r.width, r.height); };


// ── flowers taken from the pictures: a round piece with a soft edge ──
async function bloom(file, cx, cy, r, size, mod, key) {
  const d = Math.round(r * 2);
  let img = sharp("images/borders/set2/" + file).removeAlpha().extract({ left: Math.round(cx - r), top: Math.round(cy - r), width: d, height: d });
  const { data } = await img.raw().toBuffer({ resolveWithObject: true });
  const col = mod ? await sharp(data, { raw: { width: d, height: d, channels: 3 } }).modulate(mod).raw().toBuffer() : data;
  const out = Buffer.alloc(d * d * 4);
  for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
    const i = y * d + x, R = data[i*3], G = data[i*3+1], B = data[i*3+2];
    let a = ramp(r - Math.hypot(x - r, y - r), 0, r * 0.12);
    if (key === "green" && G > 90 && G > R * 1.12 && G > B * 1.12) a = 0;
    if (key === "cream") a *= ramp(Math.max(R, G, B) - Math.min(R, G, B), 45, 90);
    const spill = key === "green" && G > R && G > B;
    out[i*4] = col[i*3]; out[i*4+1] = spill ? Math.max(col[i*3], col[i*3+2]) : col[i*3+1]; out[i*4+2] = col[i*3+2]; out[i*4+3] = Math.round(255 * a);
  }
  return sharp(await sharp(out, { raw: { width: d, height: d, channels: 4 } }).png().toBuffer()).resize(size, size).png().toBuffer();
}
const RED = { hue: -18, saturation: 1.25, brightness: 0.92 };
const rose = (s) => bloom("boho-001.jpeg", 250 + 745, 402, 80, s, RED, "green");
const cream = (s) => bloom("boho-001.jpeg", 250 + 515, 297, 90, s, { saturation: 1.1 }, "green");
const gold = (s) => bloom("nepali-tradition-001.jpeg", px(724), px(402), px(30), s, null, "cream");
const GREENS = ["#3f6b34", "#5d8a45", "#7aa15a"];
const leaf = (x, y, len, ang, c) => `<g transform="translate(${x} ${y}) rotate(${ang})"><path d="M0 0 Q${len*.45} ${-len*.3} ${len} 0 Q${len*.45} ${len*.3} 0 0Z" fill="${GREENS[c]}"/><path d="M2 0 L${len*.8} 0" stroke="#e8e6c4" stroke-width="1.6" opacity=".7"/></g>`;
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);

// ── the side vine: a slim waving branch, roses and marigolds with air between ──
async function vine() {
  const W = 240, T = 760, cx = 112, A = 30;
  const X = (y) => cx + A * Math.sin(2 * Math.PI * y / T);
  let body = "";
  for (const o of [-T, 0, T]) {
    let d = ""; for (let y = -10; y <= T + 10; y += 10) d += (d ? "L" : "M") + X(y).toFixed(1) + " " + (y + o);
    body += `<path d="${d}" fill="none" stroke="#6f7f3d" stroke-width="5" stroke-linecap="round"/>`;
    for (let k = 0; k < 9; k++) { const y = k * T / 9 + 30, side = k % 2 ? 1 : -1; body += leaf(X(y), y + o, 52 + (k % 3) * 8, side > 0 ? 35 : 145, k % 3); }
    for (const y of [170, 545]) body += [0, 1, 2].map((i) => `<circle cx="${X(y) + 30 + i * 12}" cy="${y + o - 14 + (i % 2) * 20}" r="6.5" fill="#fbf7ea" stroke="#b98d3c" stroke-width="1.5"/>`).join("");
  }
  const items = [[await rose(128), 80, 128], [await gold(70), 270, 70], [await cream(96), 460, 96], [await gold(70), 650, 70]];
  const layers = [{ input: svg(W, T * 3, `<g transform="translate(0 ${T})">${body}</g>`), left: 0, top: 0 }];
  for (const o of [0, T, 2 * T]) for (const [img, y, s] of items) layers.push({ input: img, left: Math.round(X(y) - s / 2), top: Math.round(y + o - s / 2) });
  const tall = await sharp({ create: { width: W, height: T * 3, channels: 4, background: "#0000" } }).composite(layers).png().toBuffer();
  return { tile: await sharp(tall).extract({ left: 0, top: T, width: W, height: T }).png().toBuffer(), W, T };
}

// ── the crest at the top of Banana garden ──
async function crest() {
  const W = 560, H = 260, cx = 280, cy = 122;
  let body = "";
  for (const s of [-1, 1]) {
    const at = (dx) => cx + s * dx, turn = (a) => (s > 0 ? a : 180 - a);
    body += `<path d="M${at(40)} ${cy+10} Q${at(150)} ${cy+40} ${at(255)} ${cy-10}" fill="none" stroke="#6f7f3d" stroke-width="4"/>`;
    body += leaf(at(105), cy - 2, 122, turn(-28), 0) + leaf(at(108), cy + 26, 112, turn(20), 1) + leaf(at(150), cy + 24, 80, turn(-40), 2) + leaf(at(170), cy + 26, 66, turn(28), 0) + leaf(at(225), cy + 8, 52, turn(-20), 1);
    body += [[205, 30], [222, 42], [262, -14]].map(([dx, dy]) => `<circle cx="${at(dx)}" cy="${cy+dy}" r="7" fill="#fbf7ea" stroke="#b98d3c" stroke-width="1.5"/>`).join("");
  }
  const items = [[await gold(62), cx - 150, cy + 12, 62], [await gold(62), cx + 150, cy + 12, 62], [await cream(108), cx - 90, cy + 14, 108], [await cream(108), cx + 90, cy + 14, 108], [await rose(164), cx, cy, 164]];
  return sharp({ create: { width: W, height: H, channels: 4, background: "#0000" } })
    .composite([{ input: svg(W, H, body), left: 0, top: 0 }, ...items.map(([input, x, y, s]) => ({ input, left: Math.round(x - s / 2), top: Math.round(y - s / 2) }))]).png().toBuffer();
}

// ── Panche baja ──
const a = await load("nepali-tradition-001.jpeg");
await save(await piece(a, 0, 0, a.W, px(748)), "panche-baja-top");
// bottom: cut above the banana leaves and rub out the horn tail and trunk that crossed them
const top = 1650, h = a.H - top;
const base = await piece(a, 0, top, a.W, h);
const poly = [[70,0],[262,0],[262,125],[225,158],[195,195],[180,225],[170,230],[168,178],[158,170],[148,190],[140,235],[135,245],[115,212],[92,172],[70,140]].map(([x, y]) => [x, Math.max(0, y - 100)]);
const pts = (m) => poly.map(([x, y]) => (m ? a.W - x : x) + "," + y).join(" ");
const hole = svg(a.W, h, `<polygon points="${pts(false)}" fill="#000"/><polygon points="${pts(true)}" fill="#000"/>`);
await save(await sharp(base).composite([{ input: hole, blend: "dest-out" }]).png().toBuffer(), "panche-baja-bottom");
const v = await vine();
const left = await sharp({ create: { width: a.W, height: v.T, channels: 4, background: "#0000" } })
  .composite([{ input: v.tile, left: 0, top: 0 }, { input: await sharp(v.tile).flop().png().toBuffer(), left: a.W - v.W, top: 0 }]).png().toBuffer();
await save(left, "panche-baja-rail");

// ── Banana garden ──
const b = await load("banana-trees-001.jpeg");
const bgTop = await piece(b, 0, 0, b.W, px(945));
await save(await sharp(bgTop).composite([{ input: await crest(), left: Math.round(b.W / 2 - 280), top: 0 }]).png().toBuffer(), "banana-garden-top");
await save(await piece(b, 0, px(1650), b.W, b.H - px(1650)), "banana-garden-bottom");
await save(await piece(b, 0, px(1000), b.W, px(600)), "banana-garden-rail");
