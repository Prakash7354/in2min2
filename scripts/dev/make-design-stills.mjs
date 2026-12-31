// Still pictures of the invitation designs for search engines and social posts (owner, 31 Dec 2026): each card on a glow in its own colours,
// as the studio's clip stage draws it. Writes public/gallery/{id}.webp (1080 x 1350) and {id}-s.webp (540 x 675).
// Needs `npx next dev -p 3100` and ffmpeg.   node scripts/dev/make-design-stills.mjs [id ...]   (no id = every id in lib/design-stills.ts)
import { mkdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { browser, sleep, FFMPEG } from "./clip-kit.mjs";

const ids = process.argv.length > 2 ? process.argv.slice(2) : [...readFileSync("lib/design-stills.ts", "utf8").matchAll(/"([a-z0-9-]+(?:-[a-z0-9_]+)*)"/g)].map((m) => m[1]).filter((s) => /^[a-z]+(-[a-z0-9_]+)+$/.test(s) && !s.startsWith("@"));
mkdirSync("public/gallery", { recursive: true });
mkdirSync("clips/.stills", { recursive: true });
const b = await browser(540, 675);   // x2 scale = 1080 x 1350
let n = 0;
for (const id of ids) {
  await b.open(`/studio/clip?w=540&h=675&design=${encodeURIComponent(id)}`, 8000);
  await b.run(`document.head.append(Object.assign(document.createElement("style"), { textContent: "nextjs-portal{display:none!important}" }))`);
  await sleep(900);
  const png = `clips/.stills/${id}.png`;
  await b.shot(png);
  for (const [out, w, q] of [[`public/gallery/${id}.webp`, 1080, 80], [`public/gallery/${id}-s.webp`, 540, 78]]) {
    const r = spawnSync(FFMPEG, ["-v", "error", "-y", "-i", png, "-vf", `scale=${w}:-1`, "-c:v", "libwebp", "-quality", String(q), out], { stdio: "inherit" });
    if (r.status !== 0) throw new Error("ffmpeg failed");
  }
  n++;
  console.log(id, Math.round(statSync(`public/gallery/${id}.webp`).size / 1024) + " KB /", Math.round(statSync(`public/gallery/${id}-s.webp`).size / 1024) + " KB");
}
b.close();
rmSync("clips/.stills", { recursive: true, force: true });
console.log(`Made ${n} stills in public/gallery`);
