// SUPERSEDED 24 Dec 2026: the app icons now come ready-made from images/brand/in2min2-brand-assets-v1 (public/pwa/icon-*.png). Kept for history.// Makes every app icon and the tab icon from the in2min2 Mini mark (8 Dec 2026), replacing the
// old ticket icon (scripts/art/app-icons.swift). Each icon is the dark Mini mark on a navy tile,
// drawn by headless Chrome. The "maskable" one (Android may crop it to a circle) keeps the mark
// inside the middle 60%.
//   node scripts/art/app-icons-from-mark.mjs
// Writes app/icon.png (512, browser tab), app/apple-icon.png (180), public/pwa/ (icon-192,
// icon-512, icon-maskable-512, apple-touch-180) and public/brand/icon-512.png. If a file's name
// changes, also change public/app.webmanifest, app/new/layout.tsx and public/sw.js.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const NAVY = "#0F2A52";
const svg = readFileSync("images/brand/in2min2-mark-mini-dark.svg", "utf8")
  .replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"');
const dir = mkdtempSync(join(tmpdir(), "icons-"));

function make(finalSize, scale, out) {
  const size = 512; // headless Chrome will not make windows much smaller, so draw big and shrink
  const html = `<html><body style="margin:0;background:${NAVY};width:100vw;height:100vh;display:flex;align-items:center;justify-content:center"><div style="width:${size * scale}px;height:${size * scale}px">${svg}</div></body></html>`;
  const f = join(dir, `i${size}-${scale}.html`);
  writeFileSync(f, html);
  // Chrome's headless window comes out taller than asked, so the middle square is cropped out (the mark is centred in the whole window).
  const r = spawnSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", `--window-size=${size},${size + 120}`, `--screenshot=${out}`, `file://${f}`], { encoding: "utf8" });
  if (!existsSync(out)) { console.error(r.stderr); process.exit(1); }
  spawnSync("sips", ["--cropToHeightWidth", String(size), String(size), out]);
  if (finalSize !== size) spawnSync("sips", ["-z", String(finalSize), String(finalSize), out]);
  console.log("wrote", out);
}
make(512, 0.84, "app/icon.png");
make(180, 0.84, "app/apple-icon.png");
make(512, 0.84, "public/pwa/icon-512-rose.png");
make(192, 0.84, "public/pwa/icon-192-rose.png");
make(180, 0.84, "public/pwa/apple-touch-180-rose.png");
make(512, 0.6, "public/pwa/icon-maskable-512-rose.png");
make(512, 0.84, "public/brand/icon-512.png");
