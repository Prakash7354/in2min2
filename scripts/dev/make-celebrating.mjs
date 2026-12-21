// Two social clips from the painted scenes: five pictures each, every one moving its own way, then
// three real cards fanning out. Each frame is drawn on a canvas in headless Chrome, so zooms are smooth.
//   node scripts/dev/make-celebrating.mjs            (needs `npx next dev -p 3100` for the cards)
import { join } from "node:path";
import { rmSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { browser, sleep, FFMPEG, OUT } from "./clip-kit.mjs";

// [picture, word, movement, focus x, focus y, sprinkle, change into it]
const VIDEOS = {
  "big-days": {
    scenes: [
      ["couple-dance-001", "First dances", "zoomIn", 1660, 900, "petals", "fade"],
      ["wedding-reception-001", "Weddings", "slide", 0, 0, "petals", "circle"],
      ["graduation-party-001", "Graduations", "print", 1500, 800, "confetti", "up"],
      ["village-hall-fun-day-001", "Fun days", "zoomOut", 1850, 1000, "", "push"],
      ["football-team-celebration-001", "Match days", "pullBack", 1400, 900, "confetti", "flash"],
    ],
    cards: ["crimson-dahlia", "blue-garden", "himalayan-blooms"],
  },
  "together": {
    scenes: [
      ["birthday-table", "Birthdays", "zoomIn", 1380, 800, "balloons", "fade"],
      ["raisiing-toast-001", "Cheers to friends", "print", 1350, 700, "", "up"],
      ["family-dinner-001", "Family dinners", "slide", 1, 0, "", "push"],
      ["christmas-living-room-001", "Christmas", "zoomOut", 900, 750, "snow", "circle"],
      ["newyear-family-party", "New Year", "pullBack", 1750, 650, "fireworks", "flash"],
    ],
    cards: ["bubbly-roses-blush", "lanterns-emerald", "marigold-cascade"],
  },
};
const FPS = 30, SCENE = 2.8, CARDS = 3.4, END = 2.4, CHANGE = 0.45;

// ---- runs inside Chrome ----
function setUp(CHANGE_) {
  const W = 1080, H = 1920;
  const canvas = (w = W, h = H) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const out = canvas(), from = canvas(), to = canvas();
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
  const mix = (a, b, p) => a + (b - a) * p;
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src; });
  const soft = (img) => {
    const c = canvas(), g = c.getContext("2d"), s = (H * 1.12) / img.height;
    g.filter = "blur(40px) brightness(0.5) saturate(1.2)";
    g.drawImage(img, W / 2 - (img.width * s) / 2, H / 2 - (img.height * s) / 2, img.width * s, img.height * s);
    return c;
  };
  // the whole picture at scale s, with point (fx, fy) in the middle of the screen, never showing a gap
  const look = (g, img, s, fx, fy) => {
    const w = img.width * s, h = img.height * s;
    const x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, W / 2 - fx * s));
    const y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, H / 2 - fy * s));
    g.drawImage(img, x, y, w, h);
  };
  const text = (g, words, y, size, colour = "#fdf8ee", alpha = 1) => {
    g.save();
    g.globalAlpha = alpha; g.textAlign = "center"; g.fillStyle = colour; g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 24;
    g.font = `bold ${size}px Georgia`;
    g.fillText(words, W / 2, y);
    g.restore();
  };
  const night = (g) => {
    const r = g.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H * 0.42, H * 0.62);
    r.addColorStop(0, "#2b3566"); r.addColorStop(1, "#0d1124");
    g.fillStyle = r; g.fillRect(0, 0, W, H);
  };
  const COLOURS = ["#f2c14e", "#e8546b", "#4fb6a8", "#f4f0e6", "#a97bd1", "#f08a4b"];

  const sprinkle = {
    petals(g, t) {
      for (let i = 0; i < 34; i++) {
        const y = ((rnd(i) * 2200 + t * (150 + rnd(i + 1) * 130)) % 2100) - 90;
        const x = rnd(i + 2) * W + Math.sin(t * 1.6 + i) * 60;
        g.save(); g.translate(x, y); g.rotate(t * (rnd(i + 3) - 0.5) * 3 + i);
        g.fillStyle = ["#f7c9d0", "#fbe3e4", "#e79aa8"][i % 3]; g.globalAlpha = 0.85;
        g.beginPath(); g.ellipse(0, 0, 18, 10, 0, 0, 7); g.fill(); g.restore();
      }
    },
    confetti(g, t) {
      for (let i = 0; i < 80; i++) {
        const y = ((rnd(i) * 2100 + t * (260 + rnd(i + 1) * 240)) % 2050) - 60;
        g.save(); g.translate(rnd(i + 2) * W + Math.sin(t * 2 + i) * 35, y); g.rotate(t * 3 + i);
        g.fillStyle = COLOURS[i % COLOURS.length]; g.fillRect(-9, -5 * Math.cos(t * 5 + i), 18, 10 * Math.cos(t * 5 + i)); g.restore();
      }
    },
    snow(g, t) {
      for (let i = 0; i < 130; i++) {
        const y = (rnd(i) * 2000 + t * (60 + rnd(i + 1) * 110)) % 1960 - 20;
        g.fillStyle = `rgba(255,255,255,${0.35 + rnd(i + 4) * 0.55})`;
        g.beginPath(); g.arc(rnd(i + 2) * W + Math.sin(t + i) * 30, y, 2 + rnd(i + 3) * 6, 0, 7); g.fill();
      }
    },
    fireworks(g, t) {
      g.save(); g.globalCompositeOperation = "lighter";
      [[250, 430, 0.1], [830, 320, 0.6], [540, 560, 1.2], [180, 260, 1.7], [900, 600, 2.1]].forEach(([x, y, at], b) => {
        const p = (t - at) / 1.2;
        if (p <= 0 || p >= 1) return;
        const reach = 250 * (1 - (1 - p) ** 3);
        for (let i = 0; i < 42; i++) {
          const a = (i / 42) * Math.PI * 2, r = reach * (0.55 + rnd(b * 50 + i) * 0.45);
          const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r + p * p * 90;
          g.strokeStyle = COLOURS[b % COLOURS.length]; g.globalAlpha = 1 - p; g.lineWidth = 5; g.lineCap = "round";
          g.beginPath(); g.moveTo(px - Math.cos(a) * 26 * (1 - p), py - Math.sin(a) * 26 * (1 - p)); g.lineTo(px, py); g.stroke();
        }
      });
      g.restore();
    },
    // tied bunches drifting up both sides, swaying right and left
    balloons(g, t) {
      [[95, 1780, 0], [185, 1900, 1], [60, 2000, 2], [985, 1840, 3], [890, 1990, 4], [1030, 2080, 5]].forEach(([x, y0, i]) => {
        const y = y0 - t * 230, sway = Math.sin(t * 2.2 + i * 1.7), bx = x + sway * 34;
        g.save(); g.translate(bx, y); g.rotate(sway * 0.09);
        g.strokeStyle = "rgba(255,240,220,.8)"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(0, 92); g.bezierCurveTo(-sway * 50, 180, sway * 50, 260, -sway * 20, 360); g.stroke();
        const r = g.createRadialGradient(-24, -34, 6, 0, 0, 105);
        r.addColorStop(0, "#fff6ea"); r.addColorStop(0.18, COLOURS[i % COLOURS.length]); r.addColorStop(1, "#3b1a2c");
        g.fillStyle = r; g.beginPath(); g.ellipse(0, 0, 68, 86, 0, 0, 7); g.fill();
        g.fillStyle = COLOURS[i % COLOURS.length]; g.beginPath(); g.moveTo(0, 82); g.lineTo(-12, 100); g.lineTo(12, 100); g.fill();
        g.restore();
      });
    },
  };

  const move = {
    zoomIn(g, { img, fx, fy }, p) { look(g, img, mix(1.26, 1.62, p), mix(img.width / 2, fx, ease(p * 1.3)), mix(img.height / 2, fy, p)); },
    zoomOut(g, { img, fx, fy }, p) { look(g, img, mix(1.85, 1.27, ease(p)), mix(fx, img.width / 2, ease(p) * 0.45), fy); },
    slide(g, { img, fx, back }, p) {
      g.drawImage(back, 0, 0);
      const s = 1300 / img.height, spare = img.width * s - W, along = fx ? 1 - p : p;
      g.drawImage(img, -spare * (0.06 + 0.88 * along), 330, img.width * s, 1300);
    },
    // starts close and pulls back to show nearly all of the wide picture
    pullBack(g, { img, fx, fy, back }, p) {
      const q = ease((p - 0.08) / 0.72);
      g.drawImage(back, 0, 0);
      look(g, img, Math.exp(mix(Math.log(1.5), Math.log((W * 1.3) / img.width), q)), mix(fx, img.width / 2, q), mix(fy, img.height / 2, q));
    },
    // a printed photo dropping on to the table
    print(g, { img, fx, back }, p, t) {
      g.drawImage(back, 0, 0);
      const drop = 1 - (1 - clamp(t / 0.6)) ** 3;
      const w = 920, h = 1080, sh = img.height, sw = (sh * w) / h, sx = Math.max(0, Math.min(img.width - sw, fx - sw / 2));
      g.save();
      g.translate(W / 2, mix(780, 915, drop)); g.rotate(mix(-0.2, -0.045, drop) + p * 0.02);
      const s = mix(1.35, 1, drop) * (1 + p * 0.035); g.scale(s, s);
      g.globalAlpha = clamp(t / 0.25);
      g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 60; g.shadowOffsetY = 30;
      g.fillStyle = "#fbf6ea"; g.fillRect(-w / 2 - 28, -h / 2 - 28, w + 56, h + 120);
      g.shadowColor = "transparent";
      g.drawImage(img, sx, 0, sw, sh, -w / 2, -h / 2, w, h);
      g.restore();
    },
  };

  let parts = [];
  const draw = (c, part, t) => {
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    if (part.kind === "scene") {
      move[part.move](g, part, clamp(t / (part.hold + CHANGE_)), t);
      if (part.sprinkle) sprinkle[part.sprinkle](g, t);
      const a = ease((t - 0.15) / 0.4);
      text(g, part.word, 270 - (1 - a) * 30, 84, "#fdf8ee", a);
      text(g, "in2min2.com", 1640, 48, "#f0cd7c");
    } else if (part.kind === "cards") {
      night(g);
      text(g, "Make yours", 300, 84);
      // left and right first, the middle one lands on top
      [[0, -255, -0.16, 0.05], [2, 255, 0.16, 0.45], [1, 0, 0, 0.85]].forEach(([n, x, turn, at]) => {
        const p = 1 - (1 - clamp((t - at) / 0.7)) ** 3;
        if (!p) return;
        const img = part.cards[n], w = n === 1 ? 580 : 500, h = (w * img.height) / img.width;
        g.save();
        g.translate(W / 2 + x * p, mix(2500, n === 1 ? 1030 : 1070, p) + Math.sin(t * 1.5 + n) * 7);
        g.rotate(turn * p);
        g.shadowColor = "rgba(0,0,0,.65)"; g.shadowBlur = 50; g.shadowOffsetY = 25;
        g.fillStyle = "#000"; g.fillRect(-w / 2, -h / 2, w, h);
        g.shadowColor = "transparent";
        g.drawImage(img, -w / 2, -h / 2, w, h);
        g.restore();
      });
      text(g, "in2min2.com", 1720, 48, "#f0cd7c");
    } else {
      night(g);
      sprinkle.confetti(g, t * 0.45);
      text(g, "Whatever you’re", 800, 92); text(g, "celebrating", 915, 92);
      text(g, "Invitations your guests", 1050, 46, "#f0cd7c"); text(g, "open and reply to", 1112, 46, "#f0cd7c");
      text(g, "in2min2.com", 1300, 62);
    }
  };

  window.clip = {
    async start(spec, holds) {
      parts = [];
      for (const s of spec.scenes) {
        const img = await load(s.src);
        parts.push({ ...s, kind: "scene", img, back: soft(img), hold: holds.scene });
      }
      parts.push({ kind: "cards", change: "up", hold: holds.cards, cards: await Promise.all(spec.cards.map(load)) });
      parts.push({ kind: "end", change: "fade", hold: holds.end });
      return parts.reduce((a, p) => a + p.hold, 0);
    },
    frame(time) {
      let i = 0, at = 0;
      while (i < parts.length - 1 && time >= at + parts[i].hold) at += parts[i++].hold;
      const t = time - at, g = out.getContext("2d");
      draw(to, parts[i], t);
      if (!i || t >= CHANGE_) { g.drawImage(to, 0, 0); return out.toDataURL("image/jpeg", 0.94); }
      draw(from, parts[i - 1], parts[i - 1].hold + t);
      const p = ease(t / CHANGE_), how = parts[i].change;
      g.save();
      if (how === "push") { g.drawImage(from, -W * p, 0); g.drawImage(to, W * (1 - p), 0); }
      else if (how === "up") { g.drawImage(from, 0, -H * p * 0.3); g.drawImage(to, 0, H * (1 - p)); }
      else if (how === "circle") { g.drawImage(from, 0, 0); g.beginPath(); g.arc(W / 2, H / 2, p * 1110, 0, 7); g.clip(); g.drawImage(to, 0, 0); }
      else if (how === "flash") {
        g.drawImage(p < 0.5 ? from : to, 0, 0);
        g.fillStyle = `rgba(255,246,225,${1 - Math.abs(p - 0.5) * 2})`; g.fillRect(0, 0, W, H);
      } else { g.drawImage(from, 0, 0); g.globalAlpha = p; g.drawImage(to, 0, 0); }
      g.restore();
      return out.toDataURL("image/jpeg", 0.94);
    },
  };
}

const uri = (file, type) => `data:image/${type};base64,${readFileSync(file).toString("base64")}`;
const work = "clips/.celebrating";
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

const b = await browser(540, 960);
const shots = {};
for (const kind of Object.values(VIDEOS).flatMap((v) => v.cards)) {
  await b.open(`/studio/envelope?kind=${kind}`, Object.keys(shots).length ? 3500 : 9000);
  await b.run(`(document.querySelector(".op-penv") ?? document.body).click()`);
  await sleep(7000);
  await b.run(`document.head.append(Object.assign(document.createElement("style"), { textContent: ".op-music,.ev-effects,.ev-fx{display:none!important}" }))`);
  await sleep(300);
  shots[kind] = join(work, `${kind}.png`);
  await b.shot(shots[kind]);
}
await b.open("data:text/html,<body></body>", 500);
await b.run(`(${setUp})(${CHANGE})`);

for (const [name, v] of Object.entries(VIDEOS)) {
  const spec = {
    scenes: v.scenes.map(([file, word, movement, fx, fy, sprinkle, change]) => ({ src: uri(`images/photos/${file}.jpeg`, "jpeg"), word, move: movement, fx, fy, sprinkle, change })),
    cards: v.cards.map((k) => uri(shots[k], "png")),
  };
  const seconds = await b.run(`clip.start(${JSON.stringify(spec)}, ${JSON.stringify({ scene: SCENE, cards: CARDS, end: END })})`);
  const frames = join(work, name);
  mkdirSync(frames);
  for (let n = 0; n < Math.round(seconds * FPS); n++) {
    const data = await b.run(`clip.frame(${n / FPS})`);
    if (!data) throw new Error(`No picture at frame ${n}`);
    writeFileSync(join(frames, `f${String(n).padStart(5, "0")}.jpg`), Buffer.from(data.split(",")[1], "base64"));
  }
  const out = `clips/ready-to-post/celebrating-${name}-not-booked.mp4`;
  const vf = OUT.indexOf("-vf");
  const r = spawnSync(FFMPEG, ["-v", "error", "-y", "-framerate", String(FPS), "-i", join(frames, "f%05d.jpg"), ...OUT.slice(vf), out], { stdio: "inherit" });
  if (r.status !== 0) process.exit(1);
  console.log(`Made ${out} (${seconds.toFixed(1)} s)`);
}
b.close();
rmSync(work, { recursive: true, force: true });
