// Social clip: records the guest's first moment (envelope, then the page) as an upright
// 1080 x 1920 MP4 with no sound, for Reels, TikTok and Shorts (owner, 6 Dec 2026: no sound,
// the apps' own sounds are added there). Needs ffmpeg (set FFMPEG, or it looks on the PATH and
// in ~/in2min2-tools) and `npm run dev` (or the live site via BASE) running.
//
//   node scripts/dev/make-clip.mjs christmas [outDir]      -> clips/christmas.mp4
//
// Method: Chrome's screencast sends each frame with its time; the frames are written out and
// ffmpeg joins them keeping those times, then a short in2min2 end card follows.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const kind = process.argv[2] ?? "christmas";
const outDir = process.argv[3] ?? "clips";
const BASE = process.env.BASE ?? "http://localhost:3100";
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FFMPEG = process.env.FFMPEG ?? [join(homedir(), "in2min2-tools/ffmpeg"), "/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"].find(existsSync) ?? "ffmpeg";
if (spawnSync(FFMPEG, ["-version"]).status !== 0) { console.error("ffmpeg not found. Set FFMPEG=/path/to/ffmpeg"); process.exit(1); }

const work = join(outDir, `.${kind}-frames`);
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const port = 9300 + Math.floor(Math.random() * 600);
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${join(work, "profile")}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
let target;
for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page"); } catch { /* not up */ } }
if (!target) { chrome.kill(); throw new Error("Chrome didn't start"); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0; const waiting = new Map(); const frames = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
  if (m.method === "Page.screencastFrame") {
    frames.push({ t: m.params.metadata.timestamp, data: m.params.data });
    send("Page.screencastFrameAck", { sessionId: m.params.sessionId });
  }
});
const send = (method, params = {}) => new Promise((r) => { const n = ++id; waiting.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const run = async (expr) => (await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true })).result?.result?.value;

// 540 x 960 css pixels at 2x = 1080 x 1920
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 540, height: 960, deviceScaleFactor: 2, mobile: true });
await send("Page.navigate", { url: `${BASE}/studio/envelope?kind=${kind}` });
await sleep(3500); // fonts, pictures and the closed envelope
await run(`document.head.append(Object.assign(document.createElement("style"), { textContent: "nextjs-portal{display:none!important}" }))`); // the dev badge

await send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 });
await sleep(1800); // the closed envelope, sitting still
await run(`(document.querySelector(".op-penv") ?? document.body).click()`); // the guest taps
await sleep(7500); // seal, ribbon, flap, the card rising, then the page
// the page scrolls slowly, as a guest reading
await run(`new Promise((res) => { const el = document.scrollingElement; const max = Math.min(el.scrollHeight - innerHeight, 1400); const t0 = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0) / 5500); el.scrollTop = max * (k < .5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2) / 2); k < 1 ? requestAnimationFrame(step) : res(); }; requestAnimationFrame(step); })`);
await sleep(600);
await send("Page.stopScreencast");

// end card: a still, made in the same Chrome
const card = `<body style="margin:0;height:100vh;display:grid;place-items:center;background:#0f2a4a;color:#f4ead2;font:600 54px Georgia,serif;text-align:center"><div>Your invitation,<br>in two minutes.<div style="margin-top:56px;font:700 84px Georgia,serif;color:#d9b45a">in2min2.com</div></div></body>`;
await send("Page.navigate", { url: "data:text/html," + encodeURIComponent(card) });
await sleep(800);
const still = (await send("Page.captureScreenshot", { format: "jpeg", quality: 92 })).result.data;
ws.close(); chrome.kill();

if (frames.length < 10) throw new Error(`Only ${frames.length} frames came back; is the dev server running at ${BASE}?`);
const lines = [];
frames.forEach((f, i) => {
  const name = `f${String(i).padStart(5, "0")}.jpg`;
  writeFileSync(join(work, name), Buffer.from(f.data, "base64"));
  const next = frames[i + 1]?.t ?? f.t + 0.5;
  lines.push(`file '${name}'`, `duration ${Math.max(0.001, next - f.t).toFixed(4)}`);
});
writeFileSync(join(work, "end.jpg"), Buffer.from(still, "base64"));
lines.push(`file 'end.jpg'`, `duration 2.5`, `file 'end.jpg'`); // last line repeated, as concat requires
writeFileSync(join(work, "list.txt"), lines.join("\n"));
const out = join(outDir, `${kind}.mp4`);
const r = spawnSync(FFMPEG, ["-y", "-f", "concat", "-safe", "0", "-i", join(work, "list.txt"), "-vf", "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-movflags", "+faststart", "-an", out], { stdio: "inherit" });
if (r.status !== 0) process.exit(1);
rmSync(work, { recursive: true, force: true });
console.log(`Made ${out} from ${frames.length} frames (no sound).`);
