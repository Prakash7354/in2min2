/* eslint-disable */
// Shared drawing for programme mock-ups 4 and 5. A5 page = 420 x 594, so 10 mm = 28.
const W = 420, H = 594, M = 28;
const art = "../../public/art/frames/";

const rect = (m, c, w) => `<rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
// draws one corner and mirrors it into the other three
const corners = (inner) => ["", `translate(${W},0) scale(-1,1)`, `translate(0,${H}) scale(1,-1)`, `translate(${W},${H}) scale(-1,-1)`].map((t) => `<g transform="${t}">${inner}</g>`).join("");
// calls draw(x, y, angle) along the four sides at distance m from the edge
function along(m, step, skip, draw) {
  let out = "";
  const sides = [[m, m, 1, 0, W - 2 * m, 0], [W - m, m, 0, 1, H - 2 * m, 90], [W - m, H - m, -1, 0, W - 2 * m, 180], [m, H - m, 0, -1, H - 2 * m, 270]];
  for (const [x, y, dx, dy, len, a] of sides) {
    const n = Math.floor((len - 2 * skip) / step), s = (len - 2 * skip) / n;
    for (let i = 0; i <= n; i++) { const d = skip + i * s; out += draw(x + dx * d, y + dy * d, a, i); }
  }
  return out;
}

const BORDERS = {
  double: (c) => rect(M, c, 1.6) + rect(M + 6, c, 0.7),
  beads: (c) => rect(M, c, 1.4) + rect(M + 12, c, 0.7) + along(M + 6, 9, 6, (x, y, a, i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1 : 2}" fill="${c}"/>`),
  vine: (c) => rect(M, c, 1.3) + rect(M + 17, c, 0.7)
    + along(M + 8.5, 17, 12, (x, y, a, i) => `<g transform="translate(${x},${y}) rotate(${a})" fill="${c}"><path d="M-9 0 Q 0 ${i % 2 ? 3 : -3} 9 0" fill="none" stroke="${c}" stroke-width=".8"/><path d="M0 0 C 1 -4 5 -7 9 -6 C 8 -2 4 0 0 0 Z"/><path d="M-4 0 C -3 4 1 7 5 6 C 4 2 0 0 -4 0 Z" opacity=".75"/></g>`)
    + corners(`<circle cx="${M + 8.5}" cy="${M + 8.5}" r="4" fill="${c}"/>`),
  scroll: (c) => rect(M, c, 1.3) + corners(`<g fill="none" stroke="${c}" stroke-width="1.3" stroke-linecap="round" transform="translate(${M},${M})">
      <path d="M7 92 C 7 50 10 22 22 14 C 34 6 46 16 40 26 C 35 34 22 28 28 20"/><path d="M92 7 C 50 7 22 10 14 22 C 6 34 16 46 26 40 C 34 35 28 22 20 28"/>
      <path d="M7 70 C 14 60 24 60 26 66 C 28 72 18 76 17 68" stroke-width=".9"/><path d="M70 7 C 60 14 60 24 66 26 C 72 28 76 18 68 17" stroke-width=".9"/>
      <circle cx="12" cy="12" r="2.6" fill="${c}"/></g>`)
    + `<g fill="${c}">` + [[W / 2, M], [W / 2, H - M]].map(([x, y]) => `<path d="M${x - 14} ${y} L${x} ${y - 4} L${x + 14} ${y} L${x} ${y + 4} Z"/>`).join("") + "</g>",
  deco: (c) => corners(`<g fill="none" stroke="${c}" transform="translate(${M},${M})">
      <path stroke-width="1.5" d="M0 300 V30 H10 V20 H20 V10 H30 V0 H200"/><path stroke-width=".7" d="M6 300 V36 H16 V26 H26 V16 H36 V6 H200"/>
      <path stroke-width="1" d="M0 0 L22 0 M0 0 L0 22 M0 0 L15 15"/><rect x="13" y="13" width="7" height="7" transform="rotate(45 16.5 16.5)" fill="${c}"/></g>`),
};

const border = (kind, c) => `<svg class="b" viewBox="0 0 ${W} ${H}">${BORDERS[kind](c)}</svg>`;

// Flowers with one supporting line. over = the flowers break over the line.
function floral(name, over) {
  const w = W - 2 * M, bw = name === "crimson-dahlia" ? 0.74 : 1, tw = name === "crimson-dahlia" ? 0.8 : 1;
  return `<svg class="b" viewBox="0 0 ${W} ${H}">${rect(over ? M + 10 : M, "#9A7A32", 1.2)}</svg>
    <div class="box"><img src="${art + name}-top.webp" style="top:0;left:0;width:${w * tw}px"><img src="${art + name}-bottom.webp" style="bottom:0;right:0;width:${w * bw}px"></div>`;
}
// a small piece of the same flowers for the inside pages
const sprigs = (name) => `<div class="box"><div class="clip" style="top:0;left:0"><img src="${art + name}-top.webp" style="top:0;left:0"></div><div class="clip" style="bottom:0;right:0"><img src="${art + name}-bottom.webp" style="bottom:0;right:0"></div></div>`;

const qr = (c) => { let s = ""; const n = 21; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const f = (a, b) => x >= a && x < a + 7 && y >= b && y < b + 7; const eye = f(0, 0) ? [0, 0] : f(n - 7, 0) ? [n - 7, 0] : f(0, n - 7) ? [0, n - 7] : null;
  let on = (x * 7 + y * 13 + x * y) % 5 < 2; if (eye) { const dx = x - eye[0], dy = y - eye[1]; on = dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx > 1 && dx < 5 && dy > 1 && dy < 5); }
  if (on) s += `<rect x="${x}" y="${y}" width="1" height="1"/>`; } return `<svg viewBox="0 0 21 21" width="74" height="74" fill="${c}">${s}</svg>`; };

const swash = `<div class="sw"><svg viewBox="0 0 300 60"><path fill="currentColor" d="M8 36 C 38 50, 82 49, 120 33 C 84 45, 42 45, 8 36 Z"/><path fill="none" stroke="currentColor" d="M180 27 C 203 12, 244 9, 250 24 C 254 36, 232 40, 228 30 C 226 21, 256 17, 294 31"/></svg><span>and</span></div>`;
const orn = `<div class="orn"><i></i><b></b><i></i></div>`;

const CONTENT = {
  front: (s) => `<div class="kick">Welcome to the wedding of</div>`
    + (s === "script" ? `<div class="nm">Emma</div>${swash}<div class="nm">James</div>` : `<div class="cn">Emma</div><div class="amp">&amp;</div><div class="cn">James</div>`)
    + `<div class="date"><span>June</span><b>12</b><span>2027</span></div><div class="it">Saturday at 2pm</div><div class="kick" style="margin-top:10px">The Orchard House<br>Bath</div>`,
  programme: (s) => head(s, "Order of the Day") + [["2:00", "Guests arrive", "Drinks in the garden"], ["2:30", "The ceremony", "The Walled Garden"], ["3:30", "Photographs", ""], ["5:00", "Wedding breakfast", "The Long Barn"], ["6:30", "Speeches", ""], ["7:30", "First dance", ""], ["11:00", "Carriages", ""]]
    .map(([t, w, p]) => `<div class="item"><div class="t">${t} · ${w}</div>${p ? `<div class="it">${p}</div>` : ""}</div>`).join(""),
  menu: (s) => head(s, "Menu") + [["Starter", ["Roasted tomato soup", "Goat’s cheese tart"]], ["Main", ["Herb roast chicken", "Wild mushroom risotto", "Seasonal vegetables"]], ["Dessert", ["Lemon posset", "Chocolate torte"]], ["Drinks", ["Sparkling wine", "Elderflower pressé"]]]
    .map(([c, d]) => `<div class="course">${c}</div>${d.map((x) => `<div class="dish">${x}</div>`).join("")}`).join(""),
  back: (s) => `<img class="photo" src="../../public/site/w-mist-s.jpg">` + head(s, "With love")
    + `<div class="words">We are so happy you are here with us today. Thank you for sharing it with us.</div><div class="it" style="margin-top:6px">Emma &amp; James</div>${orn}<div class="share">${qr("#161616")}<div><b>Share your photos</b><br>Scan with your<br>phone’s camera</div></div>`,
};
const head = (s, t) => (s === "script" ? `<div class="head">${t}</div>` : `<div class="chead">${t}</div>${orn}`);

const page = (tag, { type = "script", main = "#161616", line = "#9A7A32", frame, body, cls = "" }) =>
  `<div><div class="tag">${tag}</div><div class="page ${cls}" style="--main:${main};--line:${line}">${frame}<div class="in">${body}</div></div></div>`;
