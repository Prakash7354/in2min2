// Puts a real invitation card on the screen of a stock photo of a person holding a phone (2 Jan 2027).
//   node scripts/dev/phone-proof.mjs <photo.png> <card.png> <out.png> <white|green|dark> <seedX,seedY> [inset px]
// The screen is found from the photo itself (its white, green or black area, flood-filled from the seed), its four edges are fitted
// as straight lines, and the card is warped onto them with rounded corners. Card pictures come from /studio/screen (see images/social-proof).
// Prints the screen's shape (height / width) so the card can be drawn the same shape.
import sharp from "sharp";

const [photo, card, out, kind, seed, insetArg, boxArg, roundArg] = process.argv.slice(2);
// optional: a box x0,y0,x1,y1 the screen must stay inside (a dark screen against a dark wall), and the corner roundness (share of the card's width)
const box = boxArg && boxArg !== "-" ? boxArg.split(",").map(Number) : [0, 0, 1e9, 1e9];
const [sx, sy] = seed.split(",").map(Number);
const inset = Number(insetArg ?? 1.5);

const img = await sharp(photo).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = img.info;
const px = img.data;
const lum = (i) => 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
const is = {
  white: (i) => lum(i) > 226 && Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]) < 22,
  green: (i) => px[i + 1] > 140 && px[i + 1] > px[i] + 45 && px[i + 1] > px[i + 2] + 45,
  dark: (i) => lum(i) < 40,
}[kind];

// flood fill from the seed
const inside = new Uint8Array(W * H);
const stack = [sy * W + sx];
if (!is((sy * W + sx) * 3)) throw new Error("the seed is not on the screen");
inside[stack[0]] = 1;
while (stack.length) {
  const p = stack.pop(), x = p % W, y = (p / W) | 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= W || ny >= H || nx < box[0] || nx > box[2] || ny < box[1] || ny > box[3]) continue;
    const q = ny * W + nx;
    if (!inside[q] && is(q * 3)) { inside[q] = 1; stack.push(q); }
  }
}
// bounds
let x0 = W, x1 = 0, y0 = H, y1 = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inside[y * W + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }

// fit a line through points by least squares: v = a*u + b
function fit(pts) {
  let n = pts.length, su = 0, sv = 0, suu = 0, suv = 0;
  for (const [u, v] of pts) { su += u; sv += v; suu += u * u; suv += u * v; }
  const a = (n * suv - su * sv) / (n * suu - su * su || 1);
  return [a, (sv - a * su) / n];
}
const lo = (a, b) => [Math.round(a + (b - a) * 0.2), Math.round(a + (b - a) * 0.8)];
const L = [], R = [], T = [], B = [];
const [ya, yb] = lo(y0, y1), [xa, xb] = lo(x0, x1);
for (let y = ya; y <= yb; y++) {
  let l = -1, r = -1;
  for (let x = x0; x <= x1; x++) if (inside[y * W + x]) { if (l < 0) l = x; r = x; }
  if (l >= 0) { L.push([y, l]); R.push([y, r + 1]); }
}
for (let x = xa; x <= xb; x++) {
  let t = -1, b = -1;
  for (let y = y0; y <= y1; y++) if (inside[y * W + x]) { if (t < 0) t = y; b = y; }
  if (t >= 0) { T.push([x, t]); B.push([x, b + 1]); }
}
const fl = fit(L), fr = fit(R), ft = fit(T), fb = fit(B);   // x = a*y + b (sides), y = a*x + b (top, bottom)
const cross = (side, tb) => { // intersect x = a1*y + b1 with y = a2*x + b2
  const [a1, b1] = side, [a2, b2] = tb;
  const x = (a1 * b2 + b1) / (1 - a1 * a2);
  return [x, a2 * x + b2];
};
let q = [cross(fl, ft), cross(fr, ft), cross(fl, fb), cross(fr, fb)];   // TL TR BL BR
// pull the corners in a little so the card never touches the phone's edge
const cx = q.reduce((s, p) => s + p[0], 0) / 4, cy = q.reduce((s, p) => s + p[1], 0) / 4;
q = q.map(([x, y]) => { const d = Math.hypot(x - cx, y - cy); return [x + ((cx - x) / d) * inset, y + ((cy - y) / d) * inset]; });
const wTop = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), hLeft = Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]);
console.log(`screen corners ${q.map((p) => p.map((v) => v.toFixed(1)).join(",")).join("  ")}  width ${wTop.toFixed(0)} height ${hLeft.toFixed(0)}  shape ${(hLeft / wTop).toFixed(3)}`);

// homography from the card rectangle to the quad, then sample backwards
const cardImg = await sharp(card).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const CW = cardImg.info.width, cd = cardImg.data;
// a card taller than the screen shows its top part, as a page does before it is scrolled
const CH = Math.min(cardImg.info.height, Math.round((CW * hLeft) / wTop));
const src = [[0, 0], [CW, 0], [0, CH], [CW, CH]];
function solve(A, b) { // gaussian elimination
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; }
  return x;
}
function homography(from, to) {   // maps from -> to
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = from[i], [u, v] = to[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  return [...solve(A, b), 1];
}
const Hm = homography(q, src);   // photo -> card
const radius = CW * Number(roundArg ?? 0.095);
const sample = (u, v) => {   // bilinear, u v in card pixels
  const x = Math.min(Math.max(u - 0.5, 0), CW - 1.001), y = Math.min(Math.max(v - 0.5, 0), CH - 1.001);
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, o = (j * CW + i) * 4;
  return [0, 1, 2].map((c) => cd[o + c] * (1 - fx) * (1 - fy) + cd[o + 4 + c] * fx * (1 - fy) + cd[o + CW * 4 + c] * (1 - fx) * fy + cd[o + CW * 4 + 4 + c] * fx * fy);
};
const roundCov = (u, v) => {   // 0..1 coverage of a rounded rectangle, soft at its edge
  const dx = Math.max(radius - u, u - (CW - radius), 0), dy = Math.max(radius - v, v - (CH - radius), 0);
  const d = Math.hypot(dx, dy) - radius;   // negative inside
  const ex = Math.min(u, CW - u), ey = Math.min(v, CH - v);
  const edge = Math.min(ex, ey);
  const inCorner = dx > 0 && dy > 0;
  return Math.min(1, Math.max(0, inCorner ? 0.5 - d * (CW / 300) * 0.35 : 0.5 + edge * 0.7));
};
const keyAt = (x, y) => { const i = (y * W + x) * 3; const g = px[i + 1] - Math.max(px[i], px[i + 2]); return Math.min(1, Math.max(0, (g - 12) / 32)); };
const res = Buffer.from(px);
const SS = 2;
const room = kind === "green" ? 20 : 2;   // green beside the notch lies just outside the fitted edge
for (let y = Math.floor(Math.min(...q.map((p) => p[1]))) - room; y <= Math.ceil(Math.max(...q.map((p) => p[1]))) + room; y++) {
  for (let x = Math.floor(Math.min(...q.map((p) => p[0]))) - room; x <= Math.ceil(Math.max(...q.map((p) => p[0]))) + room; x++) {
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    let acc = [0, 0, 0], cov = 0;
    for (let a = 0; a < SS; a++) for (let b = 0; b < SS; b++) {
      const X = x + (a + 0.5) / SS, Y = y + (b + 0.5) / SS;
      const w = Hm[6] * X + Hm[7] * Y + 1, u = (Hm[0] * X + Hm[1] * Y + Hm[2]) / w, v = (Hm[3] * X + Hm[4] * Y + Hm[5]) / w;
      if (kind !== "green" && (u < 0 || v < 0 || u > CW || v > CH)) continue;
      const c = kind === "green" ? keyAt(Math.floor(X), Math.floor(Y)) : roundCov(u, v);
      if (c <= 0) continue;
      const s = kind === "green" && (v < 0 || u < 0 || u > CW) ? sample(CW * 0.3, CH * 0.22) : sample(u, v);   // beside the notch: plain paper, not a smeared edge
      acc[0] += s[0] * c; acc[1] += s[1] * c; acc[2] += s[2] * c; cov += c;
    }
    if (!cov) continue;
    const alpha = cov / (SS * SS), i = (y * W + x) * 3;
    for (let c = 0; c < 3; c++) res[i + c] = Math.round((acc[c] / cov) * alpha + px[i + c] * (1 - alpha));
  }
}
await sharp(res, { raw: { width: W, height: H, channels: 3 } }).png().toFile(out);
console.log("wrote", out);
