// The ring round the days-to-go badge (9 Dec 2026): thin, one smooth colour gradient
// that moves a little every day (see countdownRing in lib/event-view.ts). A CSS conic
// gradient cut to a ring, with round dots at both ends. Sits inside a position:relative badge.

import type { CSSProperties } from "react";
import { countdownRing } from "@/lib/event-view";

export function CountdownRing({ days, thickness, inset }: { days: number; thickness: string; inset: string }) {
  const r = countdownRing(days);
  const mask = `radial-gradient(farthest-side, transparent calc(100% - ${thickness} - 1px), #000 calc(100% - ${thickness}))`;
  const layer: CSSProperties = { position: "absolute", inset: 0, borderRadius: "50%", WebkitMaskImage: mask, maskImage: mask };
  const dot = (c: string): CSSProperties => ({ position: "absolute", top: 0, left: "50%", width: thickness, height: thickness, marginLeft: `calc(${thickness} / -2)`, borderRadius: "50%", background: c });
  return (
    <span aria-hidden="true" style={{ position: "absolute", inset, pointerEvents: "none" }}>
      <span style={{ ...layer, background: "rgba(42,31,6,.14)" }} />
      <span style={{ ...layer, background: `conic-gradient(from 0deg, ${r.gradient}, transparent ${r.deg.toFixed(1)}deg)` }} />
      <i style={{ position: "absolute", inset: 0, display: "block" }}><b style={dot(r.start)} /></i>
      <i style={{ position: "absolute", inset: 0, display: "block", transform: `rotate(${r.deg.toFixed(1)}deg)` }}><b style={dot(r.end)} /></i>
    </span>
  );
}
