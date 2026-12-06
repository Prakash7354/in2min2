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

import { useEffect, useRef, type ReactNode } from "react";

export type LeadPicture = {
  src: string;                                   // public/_studio/… (git-ignored, Canva Pro)
  w: number; h: number;                          // the picture's size
  screen: { x: number; y: number; w: number; h: number; r: number };
  tap: { x: number; y: number } | null;          // where the finger touches the screen
};

const FW = 540, FH = 960;                        // the frame, in css pixels (1080 x 1920 at 2x)
const ZOOM_MS = 1000;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function LeadIn({ pic, backdrop, children }: { pic: LeadPicture; backdrop?: string; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const ripple = useRef<HTMLSpanElement>(null);

  // the picture's screen, in frame units: as tall as the frame, centred
  const f = FH / pic.screen.h;                   // frame units per picture pixel
  const winW = pic.screen.w * f;
  const side = (FW - winW) / 2;                  // how much of each side the phone's screen hides
  const left = side - pic.screen.x * f, top = -pic.screen.y * f;
  // The camera at the start: the screen's middle just above the frame's middle, the screen about
  // 62% of the frame's height, so the hand's cut-off wrist sits near the bottom. While the hand
  // waits, the camera drifts in a little (DRIFT), so the shot is alive. At scale 1 it is the plain clip.
  const c0 = 0.62, DRIFT = 0.025, Y0 = 0.48;
  const cam = (c: number) => {
    const y = FH / 2 - (FH / 2 - FH * Y0) * (1 - c) / (1 - c0);   // where the screen's middle is
    return `translate(${(FW / 2) * (1 - c)}px, ${y - (FH / 2) * c}px) scale(${c})`;
  };
  const tap = pic.tap ? { x: left + pic.tap.x * f, y: top + pic.tap.y * f } : { x: FW / 2, y: FH * 0.8 };

  useEffect(() => {
    // A phone browser zooms out to fit anything wider than the screen (the ribbon slides off past the
    // edge as the envelope opens); the video must never zoom.
    const vp = document.querySelector('meta[name="viewport"]');
    if (vp) vp.setAttribute("content", "width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1");
    const fr = frame.current!, w = world.current!, s = screen.current!, p = photo.current!, b = back.current!, r = ripple.current!;
    const clip = (k: number) => {                // k 0: the phone's screen; 1: the whole frame
      const inset = side * (1 - k), round = pic.screen.r * f * (1 - k);
      s.style.clipPath = `inset(0 ${inset}px round ${round}px)`;
    };
    let c = c0 - DRIFT, drifting = true;
    const t00 = performance.now();
    const drift = (t: number) => {
      if (!drifting) return;
      c = c0 - DRIFT * (1 - Math.min(1, (t - t00) / 2400));
      w.style.transform = cam(c);
      requestAnimationFrame(drift);
    };
    w.style.transform = cam(c);
    requestAnimationFrame(drift);
    clip(0);
    // The recorder (scripts/dev/make-clip.mjs) calls this when the finger should tap.
    (window as unknown as { __leadTap: () => Promise<void> }).__leadTap = () => new Promise((done) => {
      r.dataset.on = "";
      w.animate([{ translate: "0 0" }, { translate: "0 3px" }, { translate: "0 0" }], { duration: 220, easing: "ease-out" });
      setTimeout(() => {
        (document.querySelector(".op-tap") as HTMLElement | null)?.click(); // the envelope starts to open as the camera moves in
        drifting = false;
        const from = c, t0 = performance.now();
        const step = (t: number) => {
          const k = Math.min(1, (t - t0) / ZOOM_MS), e = ease(k);
          w.style.transform = cam(from + (1 - from) * e);
          const late = Math.max(0, (e - 0.6) / 0.4); // the last part: the phone fades away, the screen opens to the frame
          clip(late);
          p.style.opacity = String(1 - late);
          b.style.opacity = String(1 - late);
          if (k < 1) requestAnimationFrame(step);
          else {
            // the plain clip from here on: nothing transformed or clipped, the page scrolls
            w.style.transform = "none"; w.style.height = "auto";
            fr.style.overflowY = "visible"; fr.style.height = "auto"; // sideways it stays clipped: the ribbon slides off past the edge
            s.style.clipPath = "none"; s.style.height = "auto"; s.style.overflow = "visible";
            p.style.display = "none"; b.style.display = "none";
            done();
          }
        };
        requestAnimationFrame(step);
      }, 260);
    });
    // React (in development) sets things up twice: the first drift must stop, or it keeps moving the camera
    return () => { drifting = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once: a re-render must never put the camera back

  return (
    <>
      <div ref={back} className="lead-back" style={backdrop ? { backgroundImage: `url(${backdrop})` } : undefined} />
      {/* clips the zoomed picture to the frame: anything sticking out would make the phone-sized page zoom out */}
      <div ref={frame} className="lead-frame">
      <div ref={world} className="lead-world">
        <div ref={screen} className="lead-screen">{children}</div>
        {/* eslint-disable-next-line @next/next/no-img-element -- a studio-only picture, drawn at an exact size */}
        <img ref={photo} className="lead-photo" src={pic.src} alt="" style={{ left, top, width: pic.w * f, height: pic.h * f }} />
        <span ref={ripple} className="lead-ripple" style={{ left: tap.x, top: tap.y }} />
      </div>
      </div>
      <style>{`
        html, body { background: #120a0d; overflow-x: clip; }
        .lead-back { position: fixed; inset: 0; z-index: 0; background: radial-gradient(ellipse at 50% 40%, #4a2030, #120a0d 75%) center / cover;
          filter: blur(14px) brightness(0.55) saturate(1.1); transform: scale(1.1); }
        .lead-frame { position: relative; z-index: 1; width: ${FW}px; height: ${FH}px; overflow: clip; }
        .lead-world { position: relative; z-index: 1; width: ${FW}px; height: ${FH}px; transform-origin: 0 0; will-change: transform; }
        .lead-screen { position: relative; width: ${FW}px; height: ${FH}px; overflow: hidden; background: #000; }
        .lead-photo { position: absolute; z-index: 100; pointer-events: none; max-width: none; will-change: opacity;
          -webkit-mask-image: linear-gradient(to bottom, #000 76.5%, transparent 79.2%); mask-image: linear-gradient(to bottom, #000 76.5%, transparent 79.2%); }
        .lead-ripple { position: absolute; z-index: 101; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%;
          border: 2.5px solid rgb(255 255 255 / 0.95); box-shadow: 0 0 14px rgb(255 255 255 / 0.7); opacity: 0; pointer-events: none; }
        .lead-ripple[data-on] { animation: lead-ripple 0.7s ease-out forwards; }
        @keyframes lead-ripple { 0% { opacity: 0; transform: scale(0.3); } 20% { opacity: 1; } 100% { opacity: 0; transform: scale(2.6); } }
        .lead-world .op-hand { display: none; } /* the real finger taps, not the drawn hand */
      `}</style>
    </>
  );
}
