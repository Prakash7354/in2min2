// Shared by the social clip scripts: a headless Chrome at phone size, its screencast, and ffmpeg
// joining the frames into an upright 1080 x 1920 MP4 with no sound. Needs `npx next dev -p 3100`.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

export const BASE = process.env.BASE ?? "http://localhost:3100";
export const FFMPEG = process.env.FFMPEG ?? join(homedir(), "in2min2-tools/ffmpeg");
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function browser(width = 540, height = 960) {
  const port = 9300 + Math.floor(Math.random() * 600);
  const profile = join(tmpdir(), `in2min2-clip-${port}`);
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
  let target;
  for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page"); } catch { /* not up */ } }
  if (!target) { chrome.kill(); throw new Error("Chrome didn't start"); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let id = 0; const waiting = new Map(); const frames = [];
  const send = (method, params = {}) => new Promise((r) => { const n = ++id; waiting.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
    if (m.method === "Page.screencastFrame") { frames.push({ t: m.params.metadata.timestamp, data: m.params.data }); send("Page.screencastFrameAck", { sessionId: m.params.sessionId }); }
  });
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1080 / width, mobile: true });
  const run = async (expr) => (await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true })).result?.result?.value;
  return {
    send, run, frames,
    open: async (path, wait = 4000) => { await send("Page.navigate", { url: path.startsWith("data:") ? path : BASE + path }); await sleep(wait); await run(`document.head.append(Object.assign(document.createElement("style"), { textContent: "nextjs-portal{display:none!important}" }))`); },
    shot: async (file) => writeFileSync(file, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).result.data, "base64")),
    record: () => send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 }),
    stop: () => send("Page.stopScreencast"),
    close: () => { ws.close(); chrome.kill(); },
  };
}

const OUT = ["-vf", "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,fps=30,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-movflags", "+faststart", "-an"];

// endAt (seconds since the epoch, same clock as the frames): when the clip stops, so the last picture holds only until then.
export function joinFrames(frames, out, work, endAt) {
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  const gaps = frames.slice(1).map((f, i) => f.t - frames[i].t);
  const worst = gaps.indexOf(Math.max(...gaps));
  console.log(`${frames.length} frames, longest gap ${gaps[worst].toFixed(2)}s at ${(frames[worst].t - frames[0].t).toFixed(1)}s in (a gap over 0.15s can look like a jump)`);
  const lines = [];
  frames.forEach((f, i) => {
    const name = `f${String(i).padStart(5, "0")}.jpg`;
    writeFileSync(join(work, name), Buffer.from(f.data, "base64"));
    lines.push(`file '${name}'`, `duration ${Math.max(0.001, (frames[i + 1]?.t ?? endAt ?? f.t + 1.5) - f.t).toFixed(4)}`);
  });
  lines.push(`file 'f${String(frames.length - 1).padStart(5, "0")}.jpg'`);
  writeFileSync(join(work, "list.txt"), lines.join("\n"));
  const r = spawnSync(FFMPEG, ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(work, "list.txt"), ...OUT, out], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("ffmpeg failed");
  rmSync(work, { recursive: true, force: true });
}
export { OUT };
