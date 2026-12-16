// Draws the pictures for the premium border "Dhaka frame" (16 Dec 2026): solid Dhaka corners in stepped temple
// shapes, a jewelled crest top and bottom, gold curls, and a side chain that repeats. All drawn here in code
// (no AI art), after a design of the owner's. The fine gold frame round it is CSS (.ev-dkfRail).
//   node scripts/art/dhaka-jewel-frame.mjs
import { writeFileSync } from "node:fs";
const OUT = "public/art/frames/dhaka-frame-";
const C = { red: "#9E1B32", orange: "#C8602B", teal: "#1F6F78", navy: "#14264A", gold: "url(#g)" };
const W = 390, TOP = 132, TILE = 100, CHAIN = 26;
const poly = (pts, fill, extra = "") => `<polygon points="${pts.map((p) => p.map((n) => +n.toFixed(2)).join(",")).join(" ")}" fill="${fill}" ${extra}/>`;
function step(cx, cy, r, n, fill) {   // a stepped (woven) diamond
  const q = [];
  for (let i = 0; i < n; i++) q.push([r * (i + 1) / n, -r + r * i / n], [r * (i + 1) / n, -r + r * (i + 1) / n]);
  q[0] = [r / n, -r];
  const pts = [...q, ...[...q].reverse().map(([x, y]) => [x, -y]), ...q.map(([x, y]) => [-x, -y]), ...[...q].reverse().map(([x, y]) => [-x, y])];
  return poly(pts.map(([x, y]) => [cx + x, cy + y]), fill);
}
const jewel = (x, y, r, a, b) => step(x, y, r, 4, C.gold) + step(x, y, r * 0.72, 3, a) + step(x, y, r * 0.4, 2, C.gold) + step(x, y, r * 0.2, 1, b);
const diamond = (x, y, r, fill, extra) => poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], fill, extra);
const curl = (x, y, sx, sy, k = 1) => `<g transform="translate(${x} ${y}) scale(${sx * k} ${sy * k})" fill="none" stroke="url(#g)" stroke-linecap="round"><path d="M0 0C14 2 24 10 24 22C24 31 16 35 11 31C6 27 9 19 15 21C18 22 18 26 16 27" stroke-width="1.5"/><path d="M-4 5C8 8 15 14 17 20" stroke-width=".8"/><path d="M4 -3C20 -2 34 6 36 16" stroke-width=".7"/></g>`;
function corner(x0, sx) {
  const c = 28, N = 3;
  const stair = (pad) => { let d = `M0 0H${N * c + pad}`; for (let k = N; k > 0; k--) d += `V${(N - k + 1) * c + pad}H${(k - 1) * c + pad}`; return d + "H0Z"; };
  let g = `<path d="${stair(0)}" fill="${C.navy}"/>`;
  for (let i = 0; i < N; i++) for (let j = 0; i + j < N; j++) {
    const x = i * c + c / 2, y = j * c + c / 2, odd = (i + j) % 2;
    g += diamond(x, y, c / 2, odd ? C.teal : C.red) + diamond(x, y, c / 2, "none", `stroke="url(#g)" stroke-width="1.1"`) + jewel(x, y, c * 0.34, C.navy, odd ? C.red : C.orange);
  }
  for (let i = 1; i < N; i++) for (let j = 1; i + j <= N; j++) g += step(i * c, j * c, 6.5, 3, C.gold) + step(i * c, j * c, 3, 2, C.orange);
  g += `<path d="${stair(0)}" fill="none" stroke="url(#g)" stroke-width="1.3"/><path d="${stair(4)}" fill="none" stroke="url(#g)" stroke-width=".7"/>`;
  return `<g transform="translate(${x0} 16) scale(${sx} 1)">${g}</g>`;
}
function end() {   // the top end; the bottom is the same, turned over
  let s = corner(16, 1) + corner(W - 16, -1);
  s += curl(104, 22, 1, 1) + curl(W - 104, 22, -1, 1) + curl(46, 104, 1, 1, 0.7) + curl(W - 46, 104, -1, 1, 0.7);
  let g = `<path d="M-62 -6C-40 -6 -34 22 0 34C34 22 40 -6 62 -6" fill="none" stroke="url(#g)" stroke-width="1"/>` + jewel(0, 2, 18, C.red, C.teal) + jewel(0, 24, 7, C.teal, C.red);
  for (const sx of [-1, 1]) g += jewel(sx * 24, 0, 10, C.teal, C.red) + jewel(sx * 14, 17, 5, C.orange, C.navy) + jewel(sx * 41, -1, 6.5, C.red, C.orange) + jewel(sx * 54, -2, 4, C.orange, C.navy);
  return s + `<g transform="translate(${W / 2} 20)">${g}</g>`;
}
function chain() {   // two links of the side chain: it repeats down the card
  const x = CHAIN / 2, L = TILE / 2;
  let s = "";
  for (const ph of [1, -1]) s += `<path d="M${x} 0C${x + ph * 11} ${L * 0.3} ${x + ph * 11} ${L * 0.7} ${x} ${L}C${x + ph * 11} ${L * 1.3} ${x + ph * 11} ${L * 1.7} ${x} ${TILE}" fill="none" stroke="url(#g)" stroke-width="1.3"/>`;
  s += jewel(x, L / 2, 8.5, C.red, C.orange) + jewel(x, L * 1.5, 6.5, C.teal, C.red);
  for (const y of [0, L, TILE]) s += step(x, y, 3, 2, C.gold);
  return s;
}
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${h}">${["#8C6A24", "#E6C878", "#A67F2E", "#D9B866", "#8C6A24"].map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join("")}</linearGradient></defs>${body}</svg>\n`;
writeFileSync(OUT + "top.svg", svg(W, TOP, end()));
writeFileSync(OUT + "bottom.svg", svg(W, TOP, `<g transform="translate(0 ${TOP}) scale(1 -1)">${end()}</g>`));
writeFileSync(OUT + "side.svg", svg(CHAIN, TILE, chain()));
