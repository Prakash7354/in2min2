"use client";

// The social clips' lead-in (owner, 6 Dec 2026): someone holds a phone that has just received the
// invitation, the finger taps, and the camera pushes into the screen until it fills the video,
// so the clip needs no editing before it is uploaded. Studio only (/studio/envelope?lead=hand).
//
// How: the real envelope and page (children) are laid out at the full 540 x 960 frame, exactly as
// in the plain clip. The hand picture is placed around them so its see-through screen sits over
// that frame (cropped at the sides, as the phone's screen is taller), and the whole "world" is
// shrunk by a camera transform. Zooming the camera back to 1 lands on the plain clip with no jump;
// then every transform is taken off, so the page scrolls as normal.
// The world's transform also makes it the box the envelope's fixed overlay fills, so the envelope
// stays inside the phone's screen while the camera is out.
//
// Made to look real and catch the eye (owner, 6 Dec 2026, "1 to 6"):
//  1. a hook line over the first second, and a notification dropping onto the phone;
//  2. a handheld sway (as if someone is breathing) and a small press as the finger taps;
//  3. a glass sheen on the screen that slides as the camera moves;
//  4. a little motion blur at the fastest part of the push-in (added by the recorder's ffmpeg step:
//     a live blur made headless Chrome drop the push-in's frames);
//  5. warm light on the hands from the scene (baked into the picture by scripts/art/hand-phone.mjs),
//     and a soft vignette;
//  6. a faint in2min2.com from the landing to the end.
// Every one of them is gone by the time the camera lands, so the plain clip carries on untouched.

import { useEffect, useRef, type ReactNode } from "react";

export type LeadPicture = {
  src: string;                                   // public/_studio/… (git-ignored, Canva Pro)
  w: number; h: number;                          // the picture's size
  bottom: number;                                // its lowest solid row (where the wrist is cut off)
  screen: { x: number; y: number; w: number; h: number; r: number };
  tap: { x: number; y: number } | null;          // where the finger touches the screen
};

const FW = 540, FH = 960;                        // the frame, in css pixels (1080 x 1920 at 2x)
const ZOOM_MS = 1050;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function LeadIn({ pic, backdrop, hook, title, children }: { pic: LeadPicture; backdrop?: string; hook?: string; title: string; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLSpanElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const hookEl = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const ripple = useRef<HTMLSpanElement>(null);

  // the picture's screen, in frame units: as tall as the frame, centred
  const f = FH / pic.screen.h;                   // frame units per picture pixel
  const winW = pic.screen.w * f;
  const side = (FW - winW) / 2;                  // how much of each side the phone's screen hides
  const left = side - pic.screen.x * f, top = -pic.screen.y * f;
  const pw = pic.w * f, ph = pic.h * f;
  // The camera at the start: the screen's middle at Y0 of the frame and small enough that the cut-off
  // wrist reaches the frame's bottom (so the hands come in from below, as in a real shot).
  const Y0 = 0.52;
  const below = ((pic.bottom ?? pic.h) - (pic.screen.y + pic.screen.h / 2)) * f;   // screen middle to the wrist, at scale 1
  const c0 = Math.min(0.64, Math.max(0.5, (FH * (1 - Y0) + 6) / below));
  const DRIFT = 0.025;
  const SC = { x: FW / 2, y: FH / 2 };           // the screen's middle, in world units
  const cam = (c: number, tilt = 0, dx = 0, dy = 0, press = 1) => {
    const y = FH / 2 - (FH / 2 - FH * Y0) * (1 - c) / (1 - c0);   // where the screen's middle is in the frame
    return `translate(${(FW / 2) * (1 - c) + dx}px, ${y - (FH / 2) * c + dy}px) scale(${c * press}) `
      + `translate(${SC.x}px, ${SC.y}px) rotate(${tilt}deg) translate(${-SC.x}px, ${-SC.y}px)`;
  };
  const tap = pic.tap ? { x: left + pic.tap.x * f, y: top + pic.tap.y * f } : { x: FW / 2, y: FH * 0.8 };

  useEffect(() => {
    // A phone browser zooms out to fit anything wider than the screen (the ribbon slides off past the
    // edge as the envelope opens); the video must never zoom.
    const vp = document.querySelector('meta[name="viewport"]');
    if (vp) vp.setAttribute("content", "width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1");
    const fr = frame.current!, w = world.current!, s = screen.current!, p = photo.current!, b = back.current!;
    const sh = shade.current!, g = glass.current!, n = note.current!, hk = hookEl.current, mk = mark.current!, r = ripple.current!;
    const clip = (k: number) => {                // k 0: the phone's screen; 1: the whole frame
      const inset = side * (1 - k), round = pic.screen.r * f * (1 - k);
      s.style.clipPath = `inset(0 ${inset}px round ${round}px)`;
    };
    // the handheld sway: slow waves that never quite repeat
    const sway = (t: number) => ({
      tilt: 0.55 * Math.sin(t / 900) + 0.2 * Math.sin(t / 370 + 1),
      dx: 2.2 * Math.sin(t / 1100 + 0.5), dy: 1.6 * Math.sin(t / 820 + 2),
    });
    let c = c0 - DRIFT, live = true, press = 1;
    const t00 = performance.now();
    const drift = (t: number) => {
      if (!live) return;
      const k = Math.min(1, (t - t00) / 2600);
      c = c0 - DRIFT * (1 - k);
      const sw = sway(t - t00);
      w.style.transform = cam(c, sw.tilt, sw.dx, sw.dy, press);
      g.style.setProperty("--g", String(k * 0.35)); // the sheen creeps across as the camera drifts
      requestAnimationFrame(drift);
    };
    requestAnimationFrame(drift);
    clip(0);
    // the notification drops onto the phone a moment after the shot starts
    const noteIn = setTimeout(() => { n.dataset.on = ""; }, 450);

    // The recorder (scripts/dev/make-clip.mjs) calls this when the finger should tap.
    (window as unknown as { __leadTap: () => Promise<void> }).__leadTap = () => new Promise((done) => {
      r.dataset.on = "";
      // the press: the phone gives a little under the finger, then springs back
      const p0 = performance.now();
      const pressStep = (t: number) => { const k = (t - p0) / 240; press = k >= 1 ? 1 : 1 - 0.012 * Math.sin(Math.PI * k); if (k < 1) requestAnimationFrame(pressStep); };
      requestAnimationFrame(pressStep);
      setTimeout(() => {
        (document.querySelector(".op-tap") as HTMLElement | null)?.click(); // the envelope starts to open as the camera moves in
        n.dataset.off = "";
        hk?.setAttribute("data-off", "");
        live = false;
        const from = c, t0 = performance.now(), sw0 = sway(t0 - t00);
        const step = (t: number) => {
          const k = Math.min(1, (t - t0) / ZOOM_MS), e = ease(k);
          const calm = 1 - e;                    // the sway fades out as the camera lands
          w.style.transform = cam(from + (1 - from) * e, sw0.tilt * calm, sw0.dx * calm, sw0.dy * calm);
          const late = Math.max(0, (e - 0.6) / 0.4); // the last part: the phone fades away, the screen opens to the frame
          clip(late);
          p.style.opacity = String(1 - late);
          b.style.opacity = String(1 - late);
          sh.style.opacity = String(1 - e);
          g.style.setProperty("--g", String(0.35 + 0.65 * e));
          g.style.opacity = String(1 - late);
          if (k < 1) requestAnimationFrame(step);
          else {
            // the plain clip from here on: nothing transformed, clipped or blurred; the page scrolls
            w.style.transform = "none"; w.style.height = "auto";
            fr.style.overflowY = "visible"; fr.style.height = "auto"; // sideways it stays clipped: the ribbon slides off past the edge
            s.style.clipPath = "none"; s.style.height = "auto"; s.style.overflow = "visible";
            for (const el of [p, b, sh, g, n, r]) el.style.display = "none";
            mk.dataset.on = "";
            done();
          }
        };
        requestAnimationFrame(step);
      }, 240);
    });
    // React (in development) sets things up twice: the first drift must stop, or it keeps moving the camera
    return () => { live = false; clearTimeout(noteIn); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once: a re-render must never put the camera back

  return (
    <>
      <div ref={back} className="lead-back" style={backdrop ? { backgroundImage: `url(${backdrop})` } : undefined} />
      {/* clips the zoomed picture to the frame: anything sticking out would make the phone-sized page zoom out */}
      <div ref={frame} className="lead-frame">
      <div ref={world} className="lead-world">
        <div ref={screen} className="lead-screen">{children}</div>
        {/* the glass: a faint reflection and a sheen band, over the screen and under the finger */}
        <span ref={glass} className="lead-glass" style={{ left: side, width: winW, borderRadius: pic.screen.r * f }} />
        {/* the notification that has just arrived */}
        <div ref={note} className="lead-note" style={{ left: side + 16, width: winW - 32 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- studio only */}
          <img src="/brand/icon-512.png" alt="" />
          <span><b>in2min2 <i>now</i></b>{title} · You’re invited 💌</span>
        </div>
        {/* the hands (already lit warm and faded at the wrist by scripts/art/hand-phone.mjs) */}
        <div ref={photo} className="lead-photo" style={{ left, top, width: pw, height: ph }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a studio-only picture, drawn at an exact size */}
          <img src={pic.src} alt="" />
        </div>
        <span ref={ripple} className="lead-ripple" style={{ left: tap.x, top: tap.y }} />
      </div>
      </div>
      <div ref={shade} className="lead-vignette" />
      {hook ? <div ref={hookEl} className="lead-hook">{hook}</div> : null}
      <div ref={mark} className="lead-mark">in2min2.com</div>
      <style>{`
        html, body { background: #120a0d; overflow-x: clip; }
        .lead-back { position: fixed; inset: 0; z-index: 0; background: radial-gradient(ellipse at 50% 40%, #4a2030, #120a0d 75%) center / cover;
          filter: blur(16px) brightness(0.5) saturate(1.15); transform: scale(1.12); }
        .lead-frame { position: relative; z-index: 1; width: ${FW}px; height: ${FH}px; overflow: clip; }
        .lead-world { position: relative; z-index: 1; width: ${FW}px; height: ${FH}px; transform-origin: 0 0; will-change: transform; }
        .lead-screen { position: relative; width: ${FW}px; height: ${FH}px; overflow: hidden; background: #000; }
        .lead-photo { position: absolute; z-index: 100; pointer-events: none; will-change: opacity; }
        .lead-photo img { display: block; width: 100%; height: 100%; max-width: none; }
        .lead-glass { position: absolute; top: 0; height: ${FH}px; z-index: 60; pointer-events: none; overflow: hidden; --g: 0;
          background: linear-gradient(160deg, rgb(255 255 255 / 0.10), rgb(255 255 255 / 0) 30%); }
        .lead-glass::after { content: ""; position: absolute; top: -30%; bottom: -30%; width: 38%;
          left: calc(-45% + var(--g) * 150%); transform: skewX(-18deg);
          background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.13) 45%, rgb(255 255 255 / 0.2) 50%, rgb(255 255 255 / 0.13) 55%, transparent); }
        .lead-note { position: absolute; top: 22px; z-index: 70; display: flex; gap: 16px; align-items: center; padding: 18px 20px;
          border-radius: 28px; background: rgb(250 247 244 / 0.88); color: #1d1416; box-shadow: 0 10px 28px -10px rgb(0 0 0 / 0.6);
          font: 500 25px/1.25 -apple-system, "SF Pro Text", system-ui, sans-serif;
          transform: translateY(-130%); opacity: 0; transition: transform 0.55s cubic-bezier(0.2, 1.3, 0.4, 1), opacity 0.3s ease; }
        .lead-note[data-on] { transform: none; opacity: 1; }
        .lead-note[data-off] { transform: translateY(-130%); opacity: 0; transition: transform 0.35s ease-in, opacity 0.3s ease-in; }
        .lead-note img { width: 64px; height: 64px; border-radius: 15px; flex: none; }
        .lead-note b { display: flex; justify-content: space-between; font-weight: 700; font-size: 20px; color: #6b5a5e; letter-spacing: 0.02em; }
        .lead-note b i { font-style: normal; font-weight: 500; }
        .lead-note span { display: grid; gap: 1px; min-width: 0; flex: 1; }
        .lead-ripple { position: absolute; z-index: 101; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%;
          border: 2.5px solid rgb(255 255 255 / 0.95); box-shadow: 0 0 14px rgb(255 255 255 / 0.7); opacity: 0; pointer-events: none; }
        .lead-ripple[data-on] { animation: lead-ripple 0.7s ease-out forwards; }
        @keyframes lead-ripple { 0% { opacity: 0; transform: scale(0.3); } 20% { opacity: 1; } 100% { opacity: 0; transform: scale(2.6); } }
        .lead-vignette { position: fixed; inset: 0; z-index: 150; pointer-events: none;
          background: radial-gradient(ellipse 75% 62% at 50% 48%, transparent 55%, rgb(10 3 6 / 0.62) 100%); }
        /* the hook: inside the apps' safe area (their own top bar is above it) */
        .lead-hook { position: fixed; left: 24px; right: 24px; top: 104px; z-index: 200; text-align: center; pointer-events: none;
          color: #fff; font: 600 35px/1.15 var(--f-cormorant, Georgia), Georgia, serif; letter-spacing: 0.01em;
          text-shadow: 0 2px 14px rgb(0 0 0 / 0.75); animation: lead-hook-in 0.6s ease-out 0.15s both; }
        .lead-hook[data-off] { animation: none; opacity: 0; transform: translateY(-8px); transition: opacity 0.3s ease-in, transform 0.3s ease-in; }
        @keyframes lead-hook-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        /* the mark: small and faint, upper left, inside the safe area */
        .lead-mark { position: fixed; left: 22px; top: 112px; z-index: 200; pointer-events: none; opacity: 0;
          color: rgb(255 255 255 / 0.92); font: 700 13px/1 system-ui, sans-serif; letter-spacing: 0.04em;
          padding: 6px 10px; border-radius: 999px; background: rgb(0 0 0 / 0.28);
          transition: opacity 0.6s ease 0.3s; }
        .lead-mark[data-on] { opacity: 0.85; }
        .lead-world .op-hand { display: none; } /* the real finger taps, not the drawn hand */
      `}</style>
    </>
  );
}
