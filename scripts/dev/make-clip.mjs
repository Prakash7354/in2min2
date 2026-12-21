// Social clip: records the guest's first moment (envelope, then the page) as an upright
// 1080 x 1920 MP4 with no sound, for Reels, TikTok and Shorts (owner, 6 Dec 2026: no sound,
// the apps' own sounds are added there). Needs ffmpeg (set FFMPEG, or it looks on the PATH and
// in ~/in2min2-tools) and `npm run dev` (or the live site via BASE) running.
//
//   node scripts/dev/make-clip.mjs christmas [outDir]      -> clips/christmas.mp4
//   node scripts/dev/make-clip.mjs blush-rose              -> clips/blush-rose.mp4   (the "kind" is a sample in lib/site-samples.ts kindDraft)
//   FX=confetti OPENING_ONLY=1 node scripts/dev/make-clip.mjs blush-rose   -> clips/blush-rose-confetti.mp4: just the opening,
//   with another effect than the design's own (sparkle, glow, petals, confetti; several with commas), to compare them
//   LEAD=hand node scripts/dev/make-clip.mjs blush-rose   -> clips/blush-rose-hand.mp4: starts on a hand holding the phone with
//   the envelope on its screen; the finger taps and the camera pushes into the screen (picture: run scripts/art/hand-phone.mjs first)
//
// Method: Chrome's screencast sends each frame with its time; the frames are written out and
// ffmpeg joins them keeping those times, and it stops as the page finishes (no end card, so it loops).

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const kind = process.argv[2] ?? "christmas";
const outDir = process.argv[3] ?? "clips";
const BASE = process.env.BASE ?? "http://localhost:3100";
const FX = process.env.FX ?? "";
const HOOK = process.env.HOOK;                  // HOOK="Your line 🥂": the line over the first seconds ("" for none)
const OPENING_ONLY = !!process.env.OPENING_ONLY;
const LEAD = process.env.LEAD ?? "";             // LEAD=hand: starts on a hand holding the phone (app/studio/envelope/lead-in.tsx)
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
await send("Page.navigate", { url: `${BASE}/studio/envelope?kind=${kind}${FX ? `&fx=${FX}` : ""}${LEAD ? `&lead=${LEAD}` : ""}${HOOK !== undefined ? `&hook=${encodeURIComponent(HOOK)}` : ""}` });
await sleep(3500); // fonts, pictures and the closed envelope
await run(`document.head.append(Object.assign(document.createElement("style"), { textContent: "nextjs-portal{display:none!important}" }))`); // the dev badge

await send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 });
if (LEAD) {
  if (!(await run(`typeof window.__leadTap === "function"`))) throw new Error("No lead-in on the page: run node scripts/art/hand-phone.mjs first");
  await sleep(1900); // the hand holds the phone; the hook line and the notification arrive and can be read
  globalThis.zoomFrom = frames.at(-1)?.t ?? 0;
  await run(`window.__leadTap()`); // the finger taps; resolves when the camera has landed inside the screen
  globalThis.zoomTo = frames.at(-1)?.t ?? 0;
  await sleep(150); // landed on the closed envelope: now open it, as in the plain clip
  await run(`(document.querySelector(".op-penv") ?? document.body).click()`);
  await sleep(3600);
} else {
  await sleep(1800); // the closed envelope, sitting still
  await run(`(document.querySelector(".op-penv") ?? document.body).click()`); // the guest taps
  await sleep(3600); // the envelope turns over, sparks, the card rises, then the page
}
if (OPENING_ONLY) await sleep(800);
else {
// the page scrolls up at one steady, unhurried speed (a short ease-in), and the video stops the moment it does,
// so a clip played over and over never makes anyone wait
await run(`new Promise((res) => { const el = document.scrollingElement; const max = Math.min(el.scrollHeight - innerHeight, 1500); const v = max / 6200; const t0 = performance.now(); const step = (t) => { const ms = t - t0; const ease = Math.min(1, ms / 500); el.scrollTop = Math.min(max, v * (ms - 250 * ease)); el.scrollTop >= max ? res() : requestAnimationFrame(step); }; requestAnimationFrame(step); })`);
}
await send("Page.stopScreencast");

ws.close(); chrome.kill();

if (process.env.GAPS) frames.forEach((f, i) => { const g = (frames[i + 1]?.t ?? f.t) - f.t; if (g > 0.1) console.log(`gap ${g.toFixed(2)} s after ${(f.t - frames[0].t).toFixed(2)} s`); }); // GAPS=1: where Chrome sent no frames
if (frames.length < 10) throw new Error(`Only ${frames.length} frames came back; is the dev server running at ${BASE}?`);
const lines = [];
frames.forEach((f, i) => {
  const name = `f${String(i).padStart(5, "0")}.jpg`;
  writeFileSync(join(work, name), Buffer.from(f.data, "base64"));
  const next = frames[i + 1]?.t ?? f.t + 0.5;
  lines.push(`file '${name}'`, `duration ${Math.max(0.001, next - f.t).toFixed(4)}`);
});
lines.push(`file '${`f${String(frames.length - 1).padStart(5, "0")}.jpg`}'`); // last line repeated, as concat requires
writeFileSync(join(work, "list.txt"), lines.join("\n"));
// motion blur on the lead-in's push-in only: each frame mixed with its neighbours (seconds from the first frame)
// only the fastest middle of the 1 s move (it starts 0.24 s after the tap); stronger mixing showed as double pictures
const z0 = globalThis.zoomFrom ? globalThis.zoomFrom - frames[0].t + 0.5 : 0, z1 = globalThis.zoomTo ? globalThis.zoomTo - frames[0].t - 0.3 : 0;
const blurZoom = LEAD && z1 > z0 ? `tmix=frames=3:weights='1 4 1':enable='between(t,${z0.toFixed(2)},${z1.toFixed(2)})',` : "";
const out = join(outDir, `${kind}${LEAD ? `-${LEAD}` : ""}${FX ? `-${FX.replace(/,/g, "-")}` : ""}.mp4`);
const r = spawnSync(FFMPEG, ["-y", "-f", "concat", "-safe", "0", "-i", join(work, "list.txt"), "-vf", `scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,fps=30,${blurZoom}scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`, "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-movflags", "+faststart", "-an", out], { stdio: "inherit" });
if (r.status !== 0) process.exit(1);
rmSync(work, { recursive: true, force: true });
console.log(`Made ${out} from ${frames.length} frames (no sound).`);
