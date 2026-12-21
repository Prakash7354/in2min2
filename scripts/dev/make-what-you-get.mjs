// The "what you get" social clip, upright 1080 x 1920, no sound: the envelope opening (cut from
// clips/blush-rose.mp4: make it first with make-clip.mjs) then /studio/what-you-get.
// Needs `npx next dev -p 3100` running.   node scripts/dev/make-what-you-get.mjs

import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const BASE = process.env.BASE ?? "http://localhost:3100";
const FFMPEG = process.env.FFMPEG ?? join(homedir(), "in2min2-tools/ffmpeg");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const work = "clips/.what-you-get";
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const port = 9300 + Math.floor(Math.random() * 600);
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/in2min2-wyg-${port}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
let target;
for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page"); } catch { /* not up */ } }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0; const waiting = new Map(); const frames = [];
const send = (method, params = {}) => new Promise((r) => { const n = ++id; waiting.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
  if (m.method === "Page.screencastFrame") { frames.push({ t: m.params.metadata.timestamp, data: m.params.data }); send("Page.screencastFrameAck", { sessionId: m.params.sessionId }); }
});
const run = async (expr) => (await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
const open = async () => { await send("Page.navigate", { url: `${BASE}/studio/what-you-get` }); await sleep(9000); };

await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 540, height: 960, deviceScaleFactor: 2, mobile: true });

// the first part's line, on a see-through page
await open();
await run(`window.__label()`);
await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
await sleep(600);
writeFileSync(join(work, "label.png"), Buffer.from((await send("Page.captureScreenshot", { format: "png" })).result.data, "base64"));
await send("Emulation.setDefaultBackgroundColorOverride", {});

await open();
await send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 });
await run(`window.__play()`);
await send("Page.stopScreencast");
ws.close(); chrome.kill();

const lines = [];
frames.forEach((f, i) => {
  const name = `f${String(i).padStart(5, "0")}.jpg`;
  writeFileSync(join(work, name), Buffer.from(f.data, "base64"));
  lines.push(`file '${name}'`, `duration ${Math.max(0.001, (frames[i + 1]?.t ?? f.t + 0.8) - f.t).toFixed(4)}`);
});
lines.push(`file 'f${String(frames.length - 1).padStart(5, "0")}.jpg'`);
writeFileSync(join(work, "list.txt"), lines.join("\n"));

const out = "clips/what-you-get.mp4";
const r = spawnSync(FFMPEG, ["-v", "error", "-y", "-ss", "1", "-t", "6.2", "-i", "clips/blush-rose.mp4", "-i", join(work, "label.png"), "-f", "concat", "-safe", "0", "-i", join(work, "list.txt"),
  "-filter_complex", "[0:v]setpts=0.8*(PTS-STARTPTS),fps=30[a0];[a0][1:v]overlay=0:0,format=yuv420p,setsar=1[a];[2:v]scale=1080:1920,fps=30,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1[b];[a][b]concat=n=2:v=1:a=0[v]",
  "-map", "[v]", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-movflags", "+faststart", "-an", out], { stdio: "inherit" });
if (r.status !== 0) process.exit(1);
rmSync(work, { recursive: true, force: true });
console.log(`Made ${out} from ${frames.length} frames.`);
