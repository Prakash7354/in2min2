"use client";

// A fireworks display for greeting cards (owner, 31 Dec 2026: "wow", not the small page effect). Rockets climb with a
// gold trail, burst into sparks that fall and fade, in gold, champagne, silver and a little rose. Drawn on one canvas that
// ignores touches; it starts the moment the envelope is gone, opens with a volley, goes on gently, ends with a finale and
// then stops (about 32 seconds). Never runs for people who asked their phone for less motion; a quiet button plays it again.

import { useCallback, useEffect, useRef, useState } from "react";

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; colour: string; drag: number; glow: boolean };
type Rocket = { x: number; y: number; vx: number; vy: number; targetY: number; colour: string };

const COLOURS = ["#FFE9A8", "#F5C85C", "#FFE08A", "#E8B64A", "#FFF1C2", "#F9D77E", "#CFD9EC", "#FFB0C0"];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

export default function FireworksShow({ label = "Watch the fireworks again" }: { label?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const run = useRef(0);                       // which run is current: a replay cancels the one before
  const [state, setState] = useState<"waiting" | "playing" | "done">("waiting");

  const play = useCallback(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const me = ++run.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const fit = () => { cv.width = Math.round(window.innerWidth * dpr); cv.height = Math.round(window.innerHeight * dpr); };
    fit();
    window.addEventListener("resize", fit);
    const W = () => cv.width / dpr, H = () => cv.height / dpr;
    const rockets: Rocket[] = [], sparks: Spark[] = [];
    const t0 = performance.now();
    let nextLaunch = 0, finale = false, last = t0;
    setState("playing");

    const launch = (spread = 0.7) => {
      const w = W(), h = H();
      const x = w * (0.5 + (Math.random() - 0.5) * spread);
      rockets.push({ x, y: h + 8, vx: (Math.random() - 0.5) * 0.6, vy: -(h * 0.0011 + Math.random() * h * 0.0004) * 16, targetY: h * (0.14 + Math.random() * 0.34), colour: pick(COLOURS) });
    };
    const burst = (x: number, y: number, colour: string) => {
      const kind = Math.random();
      const n = kind < 0.25 ? 46 : 64 + Math.floor(Math.random() * 32);
      const base = pick(COLOURS), two = Math.random() < 0.4 ? pick(COLOURS) : colour;
      const power = 2.2 + Math.random() * 1.8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.1;
        // a ring, or a full ball with a ragged edge, or a willow that hangs long
        const v = kind < 0.25 ? power * 1.25 : power * (0.35 + Math.random() * 0.75);
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: kind > 0.82 ? 120 + Math.random() * 40 : 60 + Math.random() * 40, size: 1 + Math.random() * 1.4, colour: i % 3 ? base : two, drag: kind > 0.82 ? 0.985 : 0.972, glow: Math.random() < 0.3 });
      }
      sparks.push({ x, y, vx: 0, vy: 0, life: 0, max: 10, size: 2.2, colour: "#FFF1C2", drag: 0.9, glow: false });   // the flash of the burst
    };

    const frame = (now: number) => {
      if (run.current !== me) { window.removeEventListener("resize", fit); return; }
      const t = now - t0, dt = Math.min(2.2, (now - last) / 16.7);
      last = now;
      // launches: a volley at the start, a steady one, a finale near the end
      if (t >= nextLaunch && t < 25000) {
        if (t < 2600) { launch(0.8); nextLaunch = t + 340; }
        else { launch(); if (Math.random() < 0.35) launch(); nextLaunch = t + 1000 + Math.random() * 900; }
      }
      if (t >= 25000 && !finale) { finale = true; for (let i = 0; i < 9; i++) window.setTimeout(() => { if (run.current === me) launch(0.9); }, i * 260); }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.2)";   // trails: each frame fades the last
      ctx.fillRect(0, 0, W(), H());
      ctx.globalCompositeOperation = "lighter";

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx * dt; r.y += r.vy * dt; r.vy *= 0.992;
        ctx.fillStyle = "#FFE9A8"; ctx.beginPath(); ctx.arc(r.x, r.y, 1.6, 0, 7); ctx.fill();
        if (Math.random() < 0.8) sparks.push({ x: r.x, y: r.y, vx: (Math.random() - 0.5) * 0.4, vy: 0.5 + Math.random() * 0.6, life: 0, max: 18, size: 1, colour: "#F5C85C", drag: 0.95, glow: false });
        if (r.y <= r.targetY || r.vy > -1.2) { burst(r.x, r.y, r.colour); rockets.splice(i, 1); }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt; s.vx *= s.drag; s.vy = s.vy * s.drag + 0.03 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        const k = 1 - s.life / s.max;
        if (k <= 0) { sparks.splice(i, 1); continue; }
        const twinkle = s.glow ? 0.6 + 0.4 * Math.sin(s.life * 1.3) : 1;
        ctx.globalAlpha = Math.max(0, k) * twinkle;
        ctx.fillStyle = s.colour;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.size * (0.4 + k * 0.6), 0, 7); ctx.fill();
        if (s.glow) { ctx.globalAlpha = Math.max(0, k) * 0.12; ctx.beginPath(); ctx.arc(s.x, s.y, s.size * 2.6, 0, 7); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      if (t > 32000 && !rockets.length && !sparks.length) { ctx.clearRect(0, 0, W(), H()); window.removeEventListener("resize", fit); setState("done"); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { const t = window.setTimeout(() => setState("done"), 0); return () => window.clearTimeout(t); }
    const token = run;
    // wait for the envelope to go (it is gone at once when it was opened before)
    let started = false;
    const check = () => {
      if (started || document.querySelector(".op")) return;
      started = true; window.clearInterval(timer); window.setTimeout(play, 250);
    };
    const timer = window.setInterval(check, 200);
    check();
    return () => { window.clearInterval(timer); token.current++; };
  }, [play]);

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 40 }} />
      {state === "done" && (
        <p className="m-0 px-4 pb-6 pt-2 text-center">
          <button type="button" onClick={play} className="cursor-pointer rounded-full border border-[#c9a24a] bg-transparent px-5 py-2 text-sm font-semibold text-[#e8c774]">✨ {label}</button>
        </p>
      )}
    </>
  );
}
