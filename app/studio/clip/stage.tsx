"use client";

// The stage the social clips and stills are recorded from (30 Dec 2026): one card, or several that
// cross-fade, framed on a soft glow in the design's own colours. Only opacity and transform move
// (never a filter or mask: headless Chrome then drops frames). The recording script drives it:
//   window.__swap(i)                      show slide i
//   window.__zoom(scale, "x% y%", ms)     slow push-in on a point of the card
import { useEffect, useRef, useState, type ReactNode } from "react";

export type ClipSlide = { name: string; glow: string; deep: string; accent: string; node: ReactNode };
const W = 300;   // the card is laid out at this width, then scaled; its own sizes follow the width
const DOTS = [[8, 10, 5], [88, 8, 7], [14, 40, 4], [92, 46, 5], [6, 74, 6], [86, 82, 4], [50, 5, 4], [72, 92, 6], [28, 94, 4]];

export function ClipStage({ slides, width, height, hook, caption }: { slides: ClipSlide[]; width: number; height: number; hook?: string; caption: boolean }) {
  const [on, setOn] = useState(0);
  const [tall, setTall] = useState(W * 2);
  const card = useRef<HTMLDivElement>(null);
  const zoom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const w = window as unknown as { __swap?: (i: number) => void; __zoom?: (z: number, at: string, ms: number) => void };
    w.__swap = (i) => setOn(i);
    w.__zoom = (z, at, ms) => {
      const el = zoom.current;
      if (!el) return;
      el.style.transition = ms ? `transform ${ms}ms cubic-bezier(.45,0,.2,1)` : "none";
      el.style.transformOrigin = at;
      el.style.transform = `scale(${z})`;
    };
    const el = card.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setTall(el.offsetHeight || W * 2));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const top = hook ? Math.round(height * 0.1) : 24, bottom = caption ? Math.round(height * 0.09) : 24;
  const room = height - top - bottom;
  const s = Math.min(room / tall, (width - 60) / W);
  const w = W * s, h = tall * s;

  return (
    <div style={{ position: "relative", width, height, overflow: "hidden", background: slides[0]!.deep, fontFamily: "Georgia, serif" }}>
      <style>{`@keyframes cs-tw{0%,100%{opacity:.15}50%{opacity:.9}}`}</style>
      {slides.map((sl, i) => (
        <div key={i} style={{ position: "absolute", inset: 0, opacity: i === on ? 1 : 0, transition: "opacity .9s ease", background: `radial-gradient(circle at 50% 46%, ${sl.glow}, ${sl.deep} 78%)` }}>
          {DOTS.map(([x, y, d], k) => <i key={k} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: d, height: d, borderRadius: "50%", background: sl.accent, animation: `cs-tw ${3 + (k % 3)}s ease-in-out ${k * 0.4}s infinite` }} />)}
          {caption && <div style={{ position: "absolute", left: 0, right: 0, bottom: Math.round(bottom * 0.22), textAlign: "center", color: sl.accent, fontSize: 22, letterSpacing: ".18em", textTransform: "uppercase" }}>{sl.name}</div>}
        </div>
      ))}
      {hook && <div style={{ position: "absolute", left: 20, right: 20, top: Math.round(top * 0.3), textAlign: "center", color: "#fdf8ee", fontSize: 30, fontWeight: 700, lineHeight: 1.15 }}>{hook}</div>}
      <div ref={zoom} style={{ position: "absolute", left: (width - w) / 2, top: top + (room - h) / 2, width: w, height: h, boxShadow: "0 18px 50px rgba(0,0,0,.55)", borderRadius: 10 * s }}>
        <div style={{ width: W, transform: `scale(${s})`, transformOrigin: "0 0", position: "relative" }}>
          {/* the card is laid out once, for measuring; the slides sit exactly on top of it */}
          <div ref={card} style={{ visibility: "hidden" }}>{slides[0]!.node}</div>
          {slides.map((sl, i) => <div key={i} style={{ position: "absolute", inset: 0, opacity: i === on ? 1 : 0, transition: "opacity .9s ease" }}>{sl.node}</div>)}
        </div>
      </div>
    </div>
  );
}
