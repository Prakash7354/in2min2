// Borders and decorations for the invitation card and the top of the event
// page, drawn in code: in2min2 owns them outright, they stay sharp at any
// size, and they take the event's colours (CSS variables set by EventView:
// --ev-main, --ev-accent, --ev-leaf, --ev-c1 … --ev-c6).
//
// Every piece is positioned inside .ev-art (see event-view.css), which is a
// size container, so "cqi" here means 1% of the decorated area's width.
// Pure and deterministic: "random" confetti comes from a fixed seed, so the
// server and the phone draw exactly the same picture.

import { Vine } from "./dahlia-vine";
import type { ReactNode } from "react";
import { FRAME_IDS, FRAME_SETS, type BorderKey, type FrameId, type FrameSet } from "@/lib/catalog";

// ─────────────── geometry helpers ───────────────

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function starPath(cx: number, cy: number, r: number, points = 5, inner = 0.45): string {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    pts.push(`${r1(cx + rad * Math.cos(a))} ${r1(cy + rad * Math.sin(a))}`);
  }
  return `M${pts.join(" L")}Z`;
}

function sparklePath(cx: number, cy: number, r: number): string {
  const q = r * 0.16;
  return `M${cx} ${cy - r} Q${cx + q} ${cy - q} ${cx + r} ${cy} Q${cx + q} ${cy + q} ${cx} ${cy + r} Q${cx - q} ${cy + q} ${cx - r} ${cy} Q${cx - q} ${cy - q} ${cx} ${cy - r}Z`;
}

// A leaf lying along +x from the origin.
function leafPath(len: number, wid: number): string {
  return `M0 0 C${r1(len * 0.3)} ${r1(-wid)} ${r1(len * 0.72)} ${r1(-wid)} ${len} 0 C${r1(len * 0.72)} ${r1(wid)} ${r1(len * 0.3)} ${r1(wid)} 0 0Z`;
}

type Pt = { x: number; y: number };
function quad(p0: Pt, c: Pt, p2: Pt, t: number) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * c.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * c.y + t * t * p2.y,
    a: (Math.atan2(2 * u * (c.y - p0.y) + 2 * t * (p2.y - c.y), 2 * u * (c.x - p0.x) + 2 * t * (p2.x - c.x)) * 180) / Math.PI,
  };
}

const C = (i: number) => `ev-f${(i % 6) + 1}`; // one of the six party colours

// ─────────────── positioning wrappers ───────────────

function Svg({ vb, className, children }: { vb: string; className: string; children: ReactNode }) {
  return <svg viewBox={vb} className={`ev-svg ${className}`} aria-hidden="true" focusable="false">{children}</svg>;
}

// The same corner drawing in all four corners (mirrored), or just two.
function Corners({ vb, width, children, only }: { vb: string; width: string; children: ReactNode; only?: ("tl" | "tr" | "bl" | "br")[] }) {
  return (
    <>
      {(only ?? ["tl", "tr", "bl", "br"]).map((c) => (
        <span key={c} className={`ev-corner ev-${c}`} style={{ width }}>
          <svg viewBox={vb} className="ev-svg" aria-hidden="true" focusable="false">{children}</svg>
        </span>
      ))}
    </>
  );
}

// ─────────────── the borders ───────────────

function FineLine() {
  return (
    <>
      <span className="ev-lines" />
      <Corners vb="0 0 40 40" width="9cqi">
        <path d="M14 8 L20 14 L14 20 L8 14Z" className="ev-fa" />
      </Corners>
      <Svg vb="0 0 160 16" className="ev-topCentre ev-w30">
        <path d="M0 8 H66 M94 8 H160" className="ev-sa" strokeWidth="1" />
        <path d="M80 2 L86 8 L80 14 L74 8Z" className="ev-fa" />
        <circle cx="70" cy="8" r="1.6" className="ev-fa" />
        <circle cx="90" cy="8" r="1.6" className="ev-fa" />
      </Svg>
    </>
  );
}

// Executive lines (owner, 30 Nov 2026): a fine double gold frame with square
// corners, a heavier bracket and diamond at each corner, and a rule that
// fades out from a small diamond at the top and bottom, for dinners, awards
// and launches. Takes the event's accent colour.
function Executive() {
  // A rule that fades out towards its far end, drawn as a thin bar with a mask.
  const bar = (x: number, dir: "in" | "out") => (
    <rect x={x} y="7.5" width="84" height="1" style={{ fill: "var(--ev-accent)",
      maskImage: `linear-gradient(90deg, ${dir === "in" ? "transparent, #000" : "#000, transparent"})`,
      WebkitMaskImage: `linear-gradient(90deg, ${dir === "in" ? "transparent, #000" : "#000, transparent"})` }} />
  );
  const centre = (
    <>
      {bar(4, "in")}
      {bar(112, "out")}
      <path d="M100 2 L106 8 L100 14 L94 8Z" className="ev-fa" />
      <path d="M88 8 l2.6 -2.6 l2.6 2.6 l-2.6 2.6Z M107 8 l2.6 -2.6 l2.6 2.6 l-2.6 2.6Z" className="ev-fa" />
    </>
  );
  return (
    <>
      <span className="ev-lines ev-linesExec" />
      <Corners vb="0 0 40 40" width="12cqi">
        <path d="M10.7 30 V10.7 H30" className="ev-sa" strokeWidth="2.4" strokeLinecap="square" />
        <path d="M10.7 7.6 L13.8 10.7 L10.7 13.8 L7.6 10.7Z" className="ev-fa" />
      </Corners>
      <Svg vb="0 0 200 16" className="ev-topCentre ev-w46">{centre}</Svg>
      <Svg vb="0 0 200 16" className="ev-bottomCentre ev-w46">{centre}</Svg>
    </>
  );
}

const ORNATE_CORNER = (
  <g className="ev-sa" strokeLinecap="round" fill="none">
    <path d="M20 20 C20 34 30 41 40 35 C47 31 45 22 38 23 C33 24 34 30 38 29" strokeWidth="1.4" />
    <path d="M20 20 C34 20 41 30 35 40 C31 47 22 45 23 38 C24 33 30 34 29 38" strokeWidth="1.4" />
  </g>
);

function Ornate() {
  const flourish = (
    <>
      <path d="M80 18 C70 18 66 8 56 8 C48 8 46 15 51 16 C55 17 56 12 53 11" className="ev-sa" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M80 18 C90 18 94 8 104 8 C112 8 114 15 109 16 C105 17 104 12 107 11" className="ev-sa" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M80 12 L85 18 L80 24 L75 18Z" className="ev-fa" />
      <path d="M14 18 H44 M116 18 H146" className="ev-sa" strokeWidth="0.8" />
    </>
  );
  return (
    <>
      <span className="ev-lines ev-linesSingle" />
      <Corners vb="0 0 80 80" width="24cqi">
        {ORNATE_CORNER}
        <circle cx="20" cy="20" r="2.8" className="ev-fa" />
        <g transform="translate(44 23) rotate(-12)"><path d={leafPath(11, 3.2)} className="ev-fa" /></g>
        <g transform="translate(23 44) rotate(102)"><path d={leafPath(11, 3.2)} className="ev-fa" /></g>
      </Corners>
      <Svg vb="0 0 160 30" className="ev-topCentre ev-w34">{flourish}</Svg>
      <Svg vb="0 0 160 30" className="ev-bottomCentre ev-w34">{flourish}</Svg>
    </>
  );
}

// Royal frame (owner, 16 Nov 2026, from the community's favourite printed
// wedding cards): a double gold frame, filigree scrolls curling into each
// corner, and a lotus crest with scrolling arms at the top and bottom. Our
// own drawing, in the event's accent colour, so it suits any palette.
const ROYAL_CORNER = (
  <g className="ev-sa" strokeLinecap="round" fill="none">
    <path d="M24 24 C24 48 42 58 56 48 C66 40 60 28 50 32 C43 35 46 44 52 42" strokeWidth="1.5" />
    <path d="M24 24 C48 24 58 42 48 56 C40 66 28 60 32 50 C35 43 44 46 42 52" strokeWidth="1.5" />
  </g>
);
function Lotus({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-58, -30, 30, 58].map((a) => (
        <path key={a} d="M0 0 C-4 -6 -4 -13 0 -18 C4 -13 4 -6 0 0Z" transform={`rotate(${a}) scale(0.8)`} className="ev-fa" opacity="0.75" />
      ))}
      <path d="M0 0 C-5 -7 -5 -16 0 -22 C5 -16 5 -7 0 0Z" className="ev-fa" />
      <path d="M-9 2 H9" className="ev-sa" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="0" cy="5.5" r="1.6" className="ev-fa" />
    </g>
  );
}
function Royal() {
  const crest = (
    <>
      <path d="M100 30 C86 30 80 18 66 18 C56 18 54 27 60 28 C65 29 66 23 62 22" className="ev-sa" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M100 30 C114 30 120 18 134 18 C144 18 146 27 140 28 C135 29 134 23 138 22" className="ev-sa" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M14 30 H52 M148 30 H186" className="ev-sa" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="10" cy="30" r="1.8" className="ev-fa" />
      <circle cx="190" cy="30" r="1.8" className="ev-fa" />
      <Lotus x={100} y={27} s={0.9} />
    </>
  );
  return (
    <>
      <span className="ev-lines" />
      <Corners vb="0 0 100 100" width="26cqi">
        {ROYAL_CORNER}
        <path d="M24 18 L30 24 L24 30 L18 24Z" className="ev-fa" />
        <g transform="translate(47 24) rotate(-10)"><path d={leafPath(10, 3)} className="ev-fa" /></g>
        <g transform="translate(24 47) rotate(100)"><path d={leafPath(10, 3)} className="ev-fa" /></g>
      </Corners>
      <Svg vb="0 0 200 40" className="ev-topCentre ev-w46">{crest}</Svg>
      <Svg vb="0 0 200 40" className="ev-bottomCentre ev-w46">{crest}</Svg>
    </>
  );
}

// Crossed khukuris (owner, 16 Nov 2026: "keep the exact shape … the lines
// adaptive to the border colours"): the traditional emblem in its classic
// shape, from the picture the owner supplied (public/art/crossed-khukuris.png,
// made into a transparent mask), so its lines take the event's main colour at
// any size. Fine rules either side.
function Khukuri() {
  return (
    <>
      <span className="ev-lines ev-linesSingle ev-linesKhukuri" />
      <Svg vb="0 0 240 40" className="ev-topCentre ev-w46 ev-khukuriRules">
        {/* small diamonds where the frame's top line stops short of the khukuris */}
        <path d="M64 20 L68 16 L72 20 L68 24Z M168 20 L172 16 L176 20 L172 24Z" className="ev-fa" />
      </Svg>
      <span className="ev-topCentre ev-khukuriMark" />
      <Svg vb="0 0 240 20" className="ev-bottomCentre ev-w52">
        <path d="M30 10 H104 M136 10 H210" className="ev-sm" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M120 3 L127 10 L120 17 L113 10Z" className="ev-fa" />
      </Svg>
    </>
  );
}

// Picture borders (owner, 16 Nov 2026: "include these modern design border
// lines using their own names or numbers"): his four frames, cut into
// corner pieces in public/art/borders (b01…b04). The roses keep their own
// colours; the gold crown and golden leaves are masks in the event's accent
// colour, with a soft metallic shine.
type Corner = "tl" | "tr" | "bl" | "br";
function Pic({ id, corners, mirror = false }: { id: string; corners: Corner[]; mirror?: boolean }) {
  return (
    <>
      {corners.map((c) => <span key={c} className={`ev-pic ${mirror ? `ev-corner ev-${c}` : `ev-pic-${c}`} ev-${id}${mirror ? "" : `-${c}`}`} />)}
    </>
  );
}
function RedRoses() {
  return <><span className="ev-picFrame ev-b01-frame" /><Pic id="b01" corners={["tl", "tr", "bl", "br"]} /></>;
}
function WatercolourRoses() {
  return <Pic id="b02" corners={["tl", "tr", "bl", "br"]} />;
}
function GoldCrown() {
  return (
    <>
      <span className="ev-picFrame ev-b03-frame" />
      <Pic id="b03" corners={["tl", "tr", "bl", "br"]} mirror />
      <span className="ev-pic ev-b03-crown ev-b03-crownTop" />
      <span className="ev-pic ev-b03-crown ev-b03-crownBottom" />
    </>
  );
}
function GoldenLeaves() {
  return <><span className="ev-picFrame ev-b04-frame" /><Pic id="b04" corners={["tl", "br"]} /></>;
}

// Whole frames (B5–B8, owner's designs traced to single-colour SVG): the top
// half of the frame is pinned to the top of the card and the bottom half to
// the bottom, so corners never stretch, however tall the card. In the accent
// colour, with a soft shine.
function Frame({ file }: { file: string }) {
  const style = { ["--frame" as string]: `url(/art/frames/${file})` };
  return (
    <>
      <span className="ev-frame2 ev-frame2Top" style={style} />
      <span className="ev-frame2 ev-frame2Bottom" style={style} />
    </>
  );
}

// B9 Imperial gold (owner's art, 25 Nov 2026): real raised gold with pearls,
// shown as it is (not tinted). The picture is cut in two, so the top half
// hangs from the top of the card and the bottom half from the bottom; a
// plain double rail joins them when the card is tall.
function ImperialGold() {
  return (
    <>
      <span className="ev-gold2 ev-gold2Rail" />
      <span className="ev-gold2 ev-gold2Top" />
      <span className="ev-gold2 ev-gold2Bottom" />
    </>
  );
}

// Watercolour garden frame (owner's art, 1 Dec 2026): painted roses and fine gold lines,
// the colours softened and the wash taken off (scripts/art/watercolour-frame.mjs). Same idea
// as Imperial gold: the top half hangs from the top, the bottom half from the bottom, and a
// single fine gold rail joins them down both sides when the card is tall.
function WatercolourFrame() {
  return (
    <>
      <span className="ev-wf ev-wfRail" />
      <span className="ev-wf ev-wfTop" />
      <span className="ev-wf ev-wfBottom" />
    </>
  );
}

// Golden lotus (Recraft draft chosen by the owner, 3 Dec 2026; scripts/art/gold-lotus-frame.mjs):
// its own gold and red, not tinted. Built like the watercolour frame.
function GoldenLotus() {
  return (
    <>
      <span className="ev-gl ev-glRail" />
      <span className="ev-gl ev-glTop" />
      <span className="ev-gl ev-glBottom" />
    </>
  );
}

// Golden poinsettia, for Christmas (Recraft drafts A and C, chosen by the owner, 3 Dec 2026;
// scripts/art/gold-poinsettia-frame.mjs): its own red, green and gold, not tinted.
function GoldenPoinsettia() {
  return (
    <>
      <span className="ev-gp ev-gpRail" />
      <span className="ev-gp ev-gpMid" />
      <span className="ev-gp ev-gpTop" />
      <span className="ev-gp ev-gpBottom" />
    </>
  );
}

// Two Christmas scenes in opposite corners (the owner's choice of Recraft drafts, 3 Dec
// 2026; scripts/art/christmas-scene-frames.mjs) with little lights twinkling in the pine.
// Each light: across and down its picture, in per cent.
const XMAS_LIGHTS: Record<"presentsTop" | "presentsBottom" | "candlesTop" | "candlesBottom", [number, number][]> = {
  presentsTop: [[41,21],[7,86],[88,5],[6,50],[8,6],[65,5],[32,43],[14,27],[19,70],[28,6],[60,20],[47,8]],
  presentsBottom: [[53,73],[91,6],[8,92],[93,47],[36,95],[67,95],[82,25],[65,49],[29,80],[52,88],[20,91],[78,39]],
  candlesTop: [[65,16],[94,70],[5,3],[95,37],[95,3],[36,3],[76,49],[90,19],[75,3],[76,32],[94,54],[56,3],[22,10],[41,14],[86,42],[86,60]],
  candlesBottom: [[84,83],[5,9],[27,76],[5,48],[26,36],[48,71],[68,92]],
};

function Lights({ at }: { at: keyof typeof XMAS_LIGHTS }) {
  return (
    <>
      {XMAS_LIGHTS[at].map(([x, y], i) => (
        <i key={i} className="ev-xmLight" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `-${((i * 0.73) % 3.4).toFixed(2)}s`, animationDuration: `${2.4 + (i % 4) * 0.5}s` }} />
      ))}
    </>
  );
}

// Christmas bow, the first flagship design (Recraft draft chosen 6 Dec 2026;
// scripts/art/christmas-bow-frame.mjs): its own red, green and gold. The fine red frame is
// drawn here, so it stays sharp at any height; the garland and holly sit over it.
// A bright glint on each painted gold star, twinkling in turn (owner, 6 Dec 2026: "a little
// sparkling, sharper"). Found by `node scripts/art/christmas-bow-frame.mjs --stars`: across
// and down each picture in per cent, and 1 for the big stars.
const BOW_STARS: Record<"top" | "bottom", [number, number, 0 | 1][]> = {
  top: [[62.5,33.7,1],[75.3,43.6,0],[81.4,46.2,0],[21.5,46.9,0],[18.6,51.7,0],[33.9,57.8,1],[71.3,59.4,1],[85,64.9,0],[18.5,73.4,0],[13.1,75.5,0],[7.7,93.2,1],[92.6,96.7,1]],
  bottom: [[6.8,7.6,0],[93.8,7.7,0],[87.6,34.5,0],[82.7,47,1],[18.9,49.6,1],[78.5,57.3,0],[76.3,66.6,0],[24.2,69.2,0],[32.2,87.5,0],[67.7,88.6,1]],
};
// Blush rose: a few soft glints on the tips of the gold line-art leaves, found by eye on the two pictures.
const ROSE_GLINTS: Record<"top" | "bottom", [number, number, 0 | 1][]> = {
  top: [[64, 9, 0], [85, 3, 0], [95, 27, 0], [79, 41, 0], [93, 58, 0], [5, 70, 0], [8, 87, 0]],
  bottom: [[92.5, 3, 0], [98, 16, 0], [11, 34, 0], [18, 42, 0], [3.5, 58, 0], [36, 87, 0], [27, 80, 0]],
};
// gold glints on the dahlias' gold centres and the gold dots (percent of each piece)
const DAHLIA_GLINTS: Record<"top" | "bottom", [number, number, 0 | 1][]> = {
  top: [[16.5, 15.7, 1], [40.6, 6.7, 0], [56.5, 1.5, 0], [72.5, 12.5, 0], [60, 27, 0], [2.5, 93, 0]],
  bottom: [[89, 80, 1], [69, 94.3, 0], [96.8, 5.5, 0], [51.7, 79.4, 0], [84, 30, 0]],
};
function Glints({ at, set = BOW_STARS }: { at: keyof typeof BOW_STARS; set?: Record<"top" | "bottom", [number, number, 0 | 1][]> }) {
  return (
    <>
      {set[at].map(([x, y, big], i) => (
        <i key={i} className="ev-cbGlint" data-big={big ? "" : undefined}
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `-${((i * 1.37) % 4.2).toFixed(2)}s`, animationDuration: `${3.2 + (i % 3) * 0.7}s` }} />
      ))}
    </>
  );
}

function ChristmasBow() {
  return (
    <>
      <span className="ev-cb ev-cbRail" />
      <span className="ev-cb ev-cbTop"><Glints at="top" /></span>
      <span className="ev-cb ev-cbBottom"><Glints at="bottom" /></span>
    </>
  );
}

// Blush rose (flagship 2, owner, 6 Dec 2026): the frame, then the roses above it.
function BlushRose() {
  return (
    <>
      <span className="ev-bsr ev-bsrRail" />
      <span className="ev-bsr ev-bsrTop"><Glints at="top" set={ROSE_GLINTS} /></span>
      <span className="ev-bsr ev-bsrBottom"><Glints at="bottom" set={ROSE_GLINTS} /></span>
    </>
  );
}

// Hibiscus and gold filigree (owner's Ornate Gold Floral Filigree Collection-2, 9 Dec 2026; scripts/art/filigree-frame.mjs):
// red hibiscus, cream jasmine and gold scrolls in the corners over a fine gold frame, in its own colours.
function GoldFiligree() {
  return (
    <>
      <span className="ev-gfl ev-gflRail" />
      <span className="ev-gfl ev-gflTop" />
      <span className="ev-gfl ev-gflBottom" />
    </>
  );
}

// Crimson dahlia (flagship 3, owner, 6 Dec 2026): the frame, then the dahlias above it.
function CrimsonDahlia() {
  return (
    <>
      <span className="ev-cdh ev-cdhRail" />
      <span className="ev-cdh ev-cdhTop"><Glints at="top" set={DAHLIA_GLINTS} /></span>
      <span className="ev-cdh ev-cdhBottom"><Glints at="bottom" set={DAHLIA_GLINTS} /></span>
    </>
  );
}

// Dahlia relief (Suites, 24 Dec 2026): sculpted-paper dahlias cut from one Nano Banana picture (scripts/art/suite-lilies.mjs),
// laid out three ways from the same two pieces: diagonal, mirrored into four corners, and a centred crown. Soft shadows are in the art.
function DahliaRelief() {
  return (
    <>
      <Vine className="ev-drl ev-drlVine ev-drlVineA" />
      <Vine className="ev-drl ev-drlVine ev-drlVineB" />
      <span className="ev-drl ev-drlTop" />
      <span className="ev-drl ev-drlBottom" />
    </>
  );
}
function DahliaReliefCorners() {
  return (
    <>
      <Vine className="ev-drl ev-drlVine ev-drlVineC1" />
      <Vine className="ev-drl ev-drlVine ev-drlVineC2" />
      <Vine className="ev-drl ev-drlVine ev-drlVineC3" />
      <Vine className="ev-drl ev-drlVine ev-drlVineC4" />
      <span className="ev-drl ev-drlCTop" />
      <span className="ev-drl ev-drlCTop ev-drlFlip" />
      <span className="ev-drl ev-drlCBottom" />
      <span className="ev-drl ev-drlCBottom ev-drlFlip" />
    </>
  );
}
function DahliaReliefCrown() {
  return (
    <>
      <Vine className="ev-drl ev-drlVine ev-drlVineK1" />
      <Vine className="ev-drl ev-drlVine ev-drlVineK2" />
      <span className="ev-drl ev-drlKTop" />
      <span className="ev-drl ev-drlKTop ev-drlFlip" />
      <span className="ev-drl ev-drlKBottom" />
      <span className="ev-drl ev-drlKBottom ev-drlFlip" />
    </>
  );
}

// Peony wreath (Suites, 25 Dec 2026): the bottom-heavy layout from the owner's two reference cards. Pink paper peonies (R01, cut by
// scripts/art/suite-lilies.mjs peony-relief) climb both sides and meet at an organza bow with a pearl; sage branches, gold tendrils,
// two wedding rings at the top and a fine scalloped gold edge are drawn in code.
// Dahlia wreath (Suites, 25 Dec 2026): one whole picture (W06) or the same picture cut apart (scripts/art/wreath-frame.mjs):
// "whole" is the U of flowers with its bow at the foot; "corners" moves the two top sprigs to the card's top corners (turned over,
// so they hang); "bow" moves the bow to the top centre; "crown" does both. Each piece has its own soft shadow baked in.
// The scalloped gold edge is CSS.
function DahliaWreath({ v }: { v: "whole" | "corners" | "bow" | "crown" | "slim" | "twin" }) {
  return (
    <>
      <span className="ev-wr ev-wrScal ev-wrScalT" />
      <span className="ev-wr ev-wrScal ev-wrScalB" />
      <span className="ev-wr ev-wrScal ev-wrScalL" />
      <span className="ev-wr ev-wrScal ev-wrScalR" />
      {v === "slim"
        ? <span className="ev-wr ev-wrBase ev-wrBase-slim"><span className="ev-wr ev-wrHalfL" /><span className="ev-wr ev-wrHalfR" /><span className="ev-wr ev-wrBowFoot" /></span>
        : <span className={`ev-wr ev-wrBase ev-wrBase-${v}`} />}
      {(v === "corners" || v === "crown" || v === "twin") && <><span className="ev-wr ev-wrSprigL" /><span className="ev-wr ev-wrSprigR" /></>}
      {(v === "bow" || v === "crown" || v === "twin") && <span className="ev-wr ev-wrBowTop" />}
    </>
  );
}
const DahliaWreathWhole = () => <DahliaWreath v="whole" />;
const DahliaWreathCorners = () => <DahliaWreath v="corners" />;
const DahliaWreathBow = () => <DahliaWreath v="bow" />;
const DahliaWreathCrown = () => <DahliaWreath v="crown" />;
const DahliaWreathSlim = () => <DahliaWreath v="slim" />;
const DahliaWreathTwin = () => <DahliaWreath v="twin" />;

// Full paper-flower frame (Suites, 28 Dec 2026): one Nano Banana picture per design (F01, F02 ...), cut at its empty middle row
// into a top piece (garland, bow and vines) and a bottom piece (wreath and bow), both at the card's full width
// (scripts/art/frame-set.mjs). Every design in the set shares the same layout and sizes, so a new one is just two files.
function PaperFrame({ id }: { id: FrameId }) {
  const set: FrameSet = FRAME_SETS[id];
  const [th, bh] = set.cut ?? FRAME_CUT;
  // the edge: scallop is four rows of half-circles (as before); every other style is one box drawn by CSS (.ev-pfEdge-*)
  const vars = { "--wr-c": set.ink, "--pf-top": `url(/art/frames/frame-${id}-top.webp)`, "--pf-bottom": `url(/art/frames/frame-${id}-bottom.webp)`, "--pf-th": `${th}`, "--pf-bh": `${bh}` } as React.CSSProperties;
  return (
    <>
      {set.edge === "scallop" ? (
        <>
          <span className="ev-wr ev-wrScal ev-wrScalT" style={vars} />
          <span className="ev-wr ev-wrScal ev-wrScalB" style={vars} />
          <span className="ev-wr ev-wrScal ev-wrScalL" style={vars} />
          <span className="ev-wr ev-wrScal ev-wrScalR" style={vars} />
        </>
      ) : set.edge === "line" || set.edge === "double" || set.edge === "notch" ? (
        <span className={`ev-wr ev-pfEdge ev-pfEdge-${set.edge}`} style={vars} />
      ) : (
        <>
          <span className={`ev-wr ev-pfE ev-pfE-${set.edge} ev-pfET`} style={vars} />
          <span className={`ev-wr ev-pfE ev-pfE-${set.edge} ev-pfEB`} style={vars} />
          <span className={`ev-wr ev-pfE ev-pfE-${set.edge} ev-pfEL`} style={vars} />
          <span className={`ev-wr ev-pfE ev-pfE-${set.edge} ev-pfER`} style={vars} />
        </>
      )}
      <span className="ev-wr ev-pf ev-pfTop" style={vars} />
      <span className="ev-wr ev-pf ev-pfBottom" style={vars} />
    </>
  );
}
const FRAME_CUT: [number, number] = [1362, 1734];
const FRAME_ART = Object.fromEntries(FRAME_IDS.map((id) => [`frame_${id}`, () => <PaperFrame id={id} />])) as Record<`frame_${FrameId}`, () => ReactNode>;

// Blue garden (flagship 4, owner, 6 Dec 2026): the frame, then the garlands above it.
function BlueGarden() {
  return (
    <>
      <span className="ev-bgd ev-bgdRail" />
      <span className="ev-bgd ev-bgdTop" />
      <span className="ev-bgd ev-bgdBottom" />
    </>
  );
}

// Birthday blooms (flagship 5, owner, 6 Dec 2026): the frame, then the flowers above it.
function BirthdayBlooms() {
  return (
    <>
      <span className="ev-bbl ev-bblRail" />
      <span className="ev-bbl ev-bblTop" />
      <span className="ev-bbl ev-bblBottom" />
    </>
  );
}

// Marigold cascade (Pasni, owner, 9 Dec 2026): a lush corner of marigolds, pink lotus, ferns and leaves
// that flows down the left edge into a strand with a gold tassel, and a curved garland of the same
// sweeping along the bottom and up the right edge, cut in a step (scripts/art/nepali-frames.mjs); a
// fine gold frame is drawn here and the art sits above it. Glints twinkle on the tassel, the lotus
// stamens and the gold-edged leaf (percent of each piece).
const MARIGOLD_GLINTS: Record<"top" | "bottom", [number, number, 0 | 1][]> = {
  top: [[5.8, 92, 0], [22.6, 38.5, 0], [33, 36, 0]],
  bottom: [[85.7, 54, 0], [87, 76.5, 1]],
};
function MarigoldCascade() {
  return (
    <>
      <span className="ev-mgc ev-mgcRail" />
      <span className="ev-mgc ev-mgcTop"><Glints at="top" set={MARIGOLD_GLINTS} /></span>
      <span className="ev-mgc ev-mgcBottom"><Glints at="bottom" set={MARIGOLD_GLINTS} /></span>
    </>
  );
}

// Marigold toran (Pasni, owner, 9 Dec 2026: a second Marigold border "close to a toran look"): two looping
// marigold garlands with crimson rhododendron, pink lotus and ferns across the top, strands with gold
// tassels down both sides, and a bouquet of marigolds round a lotus in each bottom corner, cut in two
// pieces (scripts/art/nepali-frames.mjs); a fine gold frame is drawn here and the art sits above it.
// Glints twinkle on the bells, the strand tassels and the lotus centres (percent of each piece).
const TORAN_GLINTS: Record<"top" | "bottom", [number, number, 0 | 1][]> = {
  top: [[20.5, 14.3, 1], [79.5, 14.3, 1], [3.4, 78, 0], [96.6, 78, 0]],
  bottom: [[18, 74, 0], [82, 74, 0]],
};
// The bunch of flowers tied at the top middle, over the place the two garlands meet (owner, 9 Dec 2026: break
// the all-traditional toran with something modern): lotus, marigolds, rhododendron, jasmine and two strands of bells.
const TORAN_MID_GLINTS: [number, number, 0 | 1][] = [[48, 48, 1], [39.6, 93, 0], [58, 91, 0]];
function MarigoldToran() {
  return (
    <>
      <span className="ev-mgt ev-mgtRail" />
      <span className="ev-mgt ev-mgtTop"><Glints at="top" set={TORAN_GLINTS} /></span>
      <span className="ev-mgt ev-mgtMid"><Glints at="top" set={{ top: TORAN_MID_GLINTS, bottom: [] }} /></span>
      <span className="ev-mgt ev-mgtBottom"><Glints at="bottom" set={TORAN_GLINTS} /></span>
    </>
  );
}

// Himalayan blooms (Lhosar, owner, 9 Dec 2026): two strings of prayer flags high across the top (never
// low: flags are hung up high, out of respect), a blue poppy and a rhododendron truss in the top-left
// corner and a matching cluster bottom-right, cut in a step (scripts/art/nepali-frames.mjs); a fine gold
// frame is drawn here and the art sits above it. Glints on the poppies' gold stamens and the gold sprigs.
const HIMALAYAN_GLINTS: Record<"top" | "bottom", [number, number, 0 | 1][]> = {
  top: [[15.5, 13.8, 1], [91, 3, 0], [27, 30, 0], [6, 79, 0]],
  bottom: [[86, 88, 1], [93, 12, 0]],
};
function HimalayanBlooms() {
  return (
    <>
      <span className="ev-hmb ev-hmbRail" />
      <span className="ev-hmb ev-hmbTop"><Glints at="top" set={HIMALAYAN_GLINTS} /></span>
      <span className="ev-hmb ev-hmbBottom"><Glints at="bottom" set={HIMALAYAN_GLINTS} /></span>
    </>
  );
}

// Woven Dhaka (owner, 9 Dec 2026: "richer 4 corners or line pattern"): rows of woven temple triangles with a
// tassel fringe along the top and bottom and woven corners (scripts/art/dhaka-frame.mjs), over a fine frame.
function WovenDhaka() {
  return (
    <>
      <span className="ev-wvd ev-wvdRail" />
      <span className="ev-wvd ev-wvdTop" />
      <span className="ev-wvd ev-wvdBottom" />
      <span className="ev-wvd ev-wvdVine ev-wvdVineL" />
      <span className="ev-wvd ev-wvdVine ev-wvdVineR" />
      <span className="ev-wvd ev-wvdCrest" />
    </>
  );
}

// Dhaka ribbons (16 Dec 2026): the owner's own picture, cut into three see-through pieces
// (scripts/art/dhaka-ribbon-frame.mjs). The top and bottom keep their shape; the middle stretches.
function DhakaRibbons() {
  return (
    <>
      <span className="ev-dkr ev-dkrMid" />
      <span className="ev-dkr ev-dkrTop" />
      <span className="ev-dkr ev-dkrBottom" />
    </>
  );
}

// Peacock window (16 Dec 2026): the owner's Nano Banana picture of a Newari window with peacocks
// (scripts/art/peacock-window-frame.mjs). The side rails stretch above and below the middle flourish.
function PeacockWindow() {
  return (
    <>
      <span className="ev-pck ev-pckRail ev-pckRailA" />
      <span className="ev-pck ev-pckRail ev-pckRailB" />
      <span className="ev-pck ev-pckMid" />
      <span className="ev-pck ev-pckTop" />
      <span className="ev-pck ev-pckBottom" />
    </>
  );
}

// Christmas lights and Winter watercolour (16 Dec 2026): the owner's Nano Banana pictures, each a top
// and a bottom piece (scripts/art/christmas-gemini-frames.mjs).
function ChristmasLights() {
  return (
    <>
      <span className="ev-xln ev-xlnPaint" />
      <span className="ev-xln ev-xlnTop" />
      <span className="ev-xln ev-xlnBottom" />
    </>
  );
}
function WinterWatercolour() {
  return (
    <>
      <span className="ev-xln ev-xwcTop" />
      <span className="ev-xln ev-xwcBottom" />
    </>
  );
}

// Champagne and Colour fireworks (16 Dec 2026): the owner's Nano Banana pictures with the navy taken out
// (scripts/art/newyear-gemini-frames.mjs). The colour one has a fine gold frame, carried down the sides here.
function ChampagneFireworks() {
  return (
    <>
      <span className="ev-nyg ev-nygTop ev-nygChTop" />
      <span className="ev-nyg ev-nygBottom ev-nygChBottom" />
    </>
  );
}
function ColourFireworks() {
  return (
    <>
      <span className="ev-nyg ev-nygRail" />
      <span className="ev-nyg ev-nygTop ev-nygCoTop" />
      <span className="ev-nyg ev-nygBottom ev-nygCoBottom" />
    </>
  );
}

// Teddy party (16 Dec 2026): the owner’s Nano Banana picture, a top and a bottom piece
// (scripts/art/teddy-frame.mjs), with its gold frame lines carried down the sides between them.
function TeddyParty() {
  return (
    <>
      <span className="ev-ted ev-tedRail ev-tedRailL" />
      <span className="ev-ted ev-tedRail ev-tedRailR" />
      <span className="ev-ted ev-tedTop" />
      <span className="ev-ted ev-tedBottom" />
    </>
  );
}

// Tihar lamps (16 Dec 2026): the owner’s Nano Banana picture: a top, a bottom and the side vine
// repeated between them (scripts/art/tihar-frame.mjs).
function TiharLamps() {
  return (
    <>
      <span className="ev-thr ev-thrVine ev-thrVineL" />
      <span className="ev-thr ev-thrVine ev-thrVineR" />
      <span className="ev-thr ev-thrTop" />
      <span className="ev-thr ev-thrBottom" />
    </>
  );
}

// Eid lanterns (16 Dec 2026): the owner’s Nano Banana picture: a top, a bottom and the side rails
// repeated between them (scripts/art/green-frames.mjs).
function EidLanterns() {
  return (
    <>
      <span className="ev-thr ev-eidVine ev-thrVineL" />
      <span className="ev-thr ev-eidVine ev-thrVineR" />
      <span className="ev-thr ev-eidTop" />
      <span className="ev-thr ev-eidBottom" />
    </>
  );
}

// Mithila peacocks (16 Dec 2026): the owner’s Nano Banana picture in the Mithila style: the arch with two
// peacocks, the lotus pond below, and the pillars repeated between them (scripts/art/green-frames.mjs).
function MithilaPeacocks() {
  return (
    <>
      <span className="ev-thr ev-mthVine ev-thrVineL" />
      <span className="ev-thr ev-mthVine ev-thrVineR" />
      <span className="ev-thr ev-mthTop" />
      <span className="ev-thr ev-mthBottom" />
    </>
  );
}

// White lilies (memorials) and Moon and clouds (babies), from the owner's Nano Banana pictures, cut like
// Mithila peacocks (16 Dec 2026).
function WhiteLilies() {
  return (
    <>
      <span className="ev-thr ev-lilVine ev-thrVineL" />
      <span className="ev-thr ev-lilVine ev-thrVineR" />
      <span className="ev-thr ev-lilTop" />
      <span className="ev-thr ev-lilBottom" />
    </>
  );
}

function BabyMoon() {
  return (
    <>
      <span className="ev-thr ev-mooVine ev-thrVineL" />
      <span className="ev-thr ev-mooVine ev-thrVineR" />
      <span className="ev-thr ev-mooTop" />
      <span className="ev-thr ev-mooBottom" />
    </>
  );
}

// Birthday cake, Spring garden, Bougainvillea and Frangipani, from the owner's Nano Banana pictures on cream
// (scripts/art/cream-frames.mjs, 16 Dec 2026).
function creamFrame(p: string) {
  return function CreamFrame() {
    return (
      <>
        <span className={`ev-thr ev-${p}Vine ev-thrVineL`} />
        <span className={`ev-thr ev-${p}Vine ev-thrVineR`} />
        <span className={`ev-thr ev-${p}Top`} />
        <span className={`ev-thr ev-${p}Bottom`} />
      </>
    );
  };
}

// The two Lhosar borders, Tamang (Sonam) and Tamu, from the owner's pictures (scripts/art/lhosar-frames.mjs),
// laid out like the Peacock window.
function lhosarFrame(p: string) {
  return function LhosarFrame() {
    return (
      <>
        <span className={`ev-pck ev-${p}Rail ev-${p}RailA`} />
        <span className={`ev-pck ev-${p}Rail ev-${p}RailB`} />
        <span className={`ev-pck ev-${p}Mid`} />
        <span className={`ev-pck ev-${p}Top`} />
        <span className={`ev-pck ev-${p}Bottom`} />
      </>
    );
  };
}

// Gurung (Tamu) Lhosar, two more pictures (17 Dec 2026): top, one side rail on each side, bottom.
// in2min2's own ornate frames (21 Dec 2026, scripts/art/ornate-frames.mjs): each piece is a shape that the card fills with
// a metallic gradient of its accent colour (.ev-orn), so one drawing suits every colour set.
function ornateFrame(p: string) {
  return function OrnateFrame() {
    return (
      <>
        <span className="ev-ornShade" />
        <span className="ev-ornLift">
          <span className={`ev-orn ev-${p}Rail`} />
          <span className={`ev-orn ev-${p}Top`} />
          <span className={`ev-orn ev-${p}Bottom`} />
        </span>
      </>
    );
  };
}

function gurungFrame(p: string) {
  return function GurungFrame() {
    return (
      <>
        <span className={`ev-pck ev-${p}Rail`} />
        <span className={`ev-pck ev-${p}Top`} />
        <span className={`ev-pck ev-${p}Bottom`} />
      </>
    );
  };
}

// Dhaka frame (16 Dec 2026): jewelled corners, crests and a side chain drawn in code
// (scripts/art/dhaka-jewel-frame.mjs), over a fine gold frame.
function DhakaFrame() {
  return (
    <>
      <span className="ev-dkf ev-dkfRail" />
      <span className="ev-dkf ev-dkfSide ev-dkfSideL" />
      <span className="ev-dkf ev-dkfSide ev-dkfSideR" />
      <span className="ev-dkf ev-dkfTop" />
      <span className="ev-dkf ev-dkfBottom" />
    </>
  );
}

// Carved window (owner, 9 Dec 2026: "vintage ankhi jhyal ... slightly modern"): a carved walnut and gold
// window frame in a lighter graphic style, top and bottom pieces (scripts/art/jhyal-frame.mjs), a fine
// frame, and a faint carved lattice worked into the paper that fades out behind the words.
function CarvedWindow() {
  return (
    <>
      <span className="ev-cwn ev-cwnLattice" />
      <span className="ev-cwn ev-cwnRail" />
      <span className="ev-cwn ev-cwnTop" />
      <span className="ev-cwn ev-cwnBottom" />
    </>
  );
}

// Peonies and bubbly, Roses and bubbly (9 Dec 2026): painted garlands with balloons and a toast of
// champagne flutes, cut in two pieces (scripts/art/bubbly-frames.mjs); a fine gold frame is drawn
// here and the art sits above it.
function BubblyBlooms() {
  return (
    <>
      <span className="ev-bub ev-bubRail" />
      <span className="ev-bub ev-bubBlTop" />
      <span className="ev-bub ev-bubBlBottom" />
    </>
  );
}
function BubblyRoses() {
  return (
    <>
      <span className="ev-bub ev-bubRail" />
      <span className="ev-bub ev-bubRsTop" />
      <span className="ev-bub ev-bubRsBottom" />
    </>
  );
}

// Gold balloons and gifts, Lanterns and gifts (8 Dec 2026): painted art cut in two pieces
// (scripts/art/gift-borders-frame.mjs), a fine gold frame drawn here, the art above it.
function GoldBalloons() {
  return (
    <>
      <span className="ev-gbl ev-gblRail" />
      <span className="ev-gbl ev-gblTop" />
      <span className="ev-gbl ev-gblBottom" />
    </>
  );
}
// The two big lanterns were painted with the candle unlit; many Asian families do not like to see
// a lamp or candle put out (owner, 8 Dec 2026), so a small flame is drawn on each wick here:
// across and down the top picture, in per cent.
const LANTERN_FLAMES: [number, number][] = [[12.7, 61.4], [87.9, 65.6]];
function LanternGifts() {
  return (
    <>
      <span className="ev-lng ev-lngRail" />
      <span className="ev-lng ev-lngTop">
        {LANTERN_FLAMES.map(([x, y], i) => <i key={i} className="ev-lngFlame" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `-${i * 0.9}s` }} />)}
      </span>
      <span className="ev-lng ev-lngBottom" />
    </>
  );
}

function PineAndPresents() {
  return (
    <>
      <span className="ev-xm ev-xmLine" />
      <span className="ev-xm ev-xmPresentsTop"><Lights at="presentsTop" /></span>
      <span className="ev-xm ev-xmPresentsBottom"><Lights at="presentsBottom" /></span>
    </>
  );
}

function BaublesAndCandles() {
  return (
    <>
      <span className="ev-xm ev-xmCandlesTop"><Lights at="candlesTop" /></span>
      <span className="ev-xm ev-xmCandlesBottom"><Lights at="candlesBottom" /><i className="ev-lngFlame" style={{ left: "32.9%", top: "48.7%" }} /></span>
    </>
  );
}

function ArtDeco() {
  const rays = Array.from({ length: 9 }, (_, i) => {
    const a = (i * 90) / 8 * (Math.PI / 180);
    return `M${r1(10 + 9 * Math.cos(a))} ${r1(10 + 9 * Math.sin(a))} L${r1(10 + 30 * Math.cos(a))} ${r1(10 + 30 * Math.sin(a))}`;
  }).join(" ");
  return (
    <>
      <span className="ev-lines ev-linesBold" />
      <Corners vb="0 0 100 100" width="26cqi">
        <path d={rays} className="ev-sa" strokeWidth="1.3" />
        <path d="M40 10 A30 30 0 0 1 10 40" className="ev-sa" strokeWidth="1.3" />
        <path d="M48 10 A38 38 0 0 1 10 48" className="ev-sa" strokeWidth="0.7" />
        <path d="M10 10 L19 10 A9 9 0 0 1 10 19Z" className="ev-fa" />
        <path d="M56 56 L60 52 L64 56 L60 60Z" className="ev-fa" />
      </Corners>
      <Svg vb="0 0 160 28" className="ev-topCentre ev-w34">
        <path d="M0 24 H58 M102 24 H160 M20 18 H60 M100 18 H140" className="ev-sa" strokeWidth="1" />
        <path d="M66 24 A14 14 0 0 1 94 24Z" className="ev-fa" />
        {Array.from({ length: 7 }, (_, i) => {
          const a = Math.PI + (i * Math.PI) / 6;
          return <path key={i} d={`M${r1(80 + 16 * Math.cos(a))} ${r1(24 + 16 * Math.sin(a))} L${r1(80 + 22 * Math.cos(a))} ${r1(24 + 22 * Math.sin(a))}`} className="ev-sa" strokeWidth="1.2" />;
        })}
      </Svg>
    </>
  );
}

function laurelBranch(p0: Pt, c: Pt, p2: Pt, n: number, size: number) {
  const leaves: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const t = 0.06 + (i / (n - 1)) * 0.9;
    const q = quad(p0, c, p2, t);
    const s = size * (1 - t * 0.4);
    leaves.push(<g key={`a${i}`} transform={`translate(${r1(q.x)} ${r1(q.y)}) rotate(${r1(q.a - 42)})`}><path d={leafPath(s, s * 0.32)} className="ev-fa" /></g>);
    leaves.push(<g key={`b${i}`} transform={`translate(${r1(q.x)} ${r1(q.y)}) rotate(${r1(q.a + 42)})`}><path d={leafPath(s, s * 0.32)} className="ev-fa" /></g>);
  }
  return (
    <>
      <path d={`M${p0.x} ${p0.y} Q${c.x} ${c.y} ${p2.x} ${p2.y}`} className="ev-sa" strokeWidth="1.6" />
      {leaves}
    </>
  );
}

function Laurel() {
  const branch = laurelBranch({ x: 194, y: 84 }, { x: 120, y: 92 }, { x: 70, y: 22 }, 11, 17);
  return (
    <>
      <span className="ev-lines ev-linesSingle" />
      <Svg vb="0 0 400 96" className="ev-bottom ev-raise">
        {branch}
        <g transform="translate(400 0) scale(-1 1)">{branch}</g>
        <path d="M200 84 L188 92 L190 80Z M200 84 L212 92 L210 80Z" className="ev-fm" />
        <circle cx="200" cy="84" r="4" className="ev-fm" />
      </Svg>
      <Svg vb="0 0 120 20" className="ev-topCentre ev-w26">
        <path d={starPath(40, 11, 5)} className="ev-fa" />
        <path d={starPath(60, 10, 7.5)} className="ev-fa" />
        <path d={starPath(80, 11, 5)} className="ev-fa" />
      </Svg>
    </>
  );
}

function Flower({ x, y, r, petal, centre }: { x: number; y: number; r: number; petal: string; centre: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 5 }, (_, i) => (
        <ellipse key={i} cx="0" cy={r1(-r * 0.52)} rx={r1(r * 0.36)} ry={r1(r * 0.5)} transform={`rotate(${i * 72})`} className={petal} />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <ellipse key={`i${i}`} cx="0" cy={r1(-r * 0.3)} rx={r1(r * 0.16)} ry={r1(r * 0.26)} transform={`rotate(${i * 72 + 36})`} className="ev-fb" opacity="0.35" />
      ))}
      <circle r={r1(r * 0.22)} className={centre} />
    </g>
  );
}

function Floral() {
  const stem = { p0: { x: 2, y: 96 }, c: { x: 14, y: 14 }, p2: { x: 96, y: 2 } };
  const leaves = Array.from({ length: 9 }, (_, i) => {
    const t = 0.1 + i * 0.1;
    const q = quad(stem.p0, stem.c, stem.p2, t);
    const side = i % 2 ? -50 : 50;
    return <g key={i} transform={`translate(${r1(q.x)} ${r1(q.y)}) rotate(${r1(q.a + side)})`}><path d={leafPath(12, 4)} className="ev-fl" /></g>;
  });
  return (
    <Corners vb="0 0 120 120" width="34cqi" only={["tl", "br"]}>
      <path d={`M2 96 Q14 14 96 2`} className="ev-sl" strokeWidth="1.6" />
      <path d="M24 30 Q40 44 56 40" className="ev-sl" strokeWidth="1.1" />
      {leaves}
      <Flower x={26} y={26} r={16} petal="ev-fm" centre="ev-fa" />
      <Flower x={58} y={10} r={10} petal="ev-fa" centre="ev-fm" />
      <Flower x={10} y={58} r={10} petal="ev-fa" centre="ev-fm" />
      <Flower x={56} y={40} r={7} petal="ev-fm" centre="ev-fa" />
      <ellipse cx="90" cy="5" rx="3" ry="4.5" transform="rotate(70 90 5)" className="ev-fm" />
      <ellipse cx="5" cy="90" rx="3" ry="4.5" transform="rotate(20 5 90)" className="ev-fm" />
      {[[40, 6], [6, 40], [44, 24], [24, 46]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.4" className="ev-fa" />)}
    </Corners>
  );
}

function vine(phase: number) {
  const y = (x: number) => 34 + 15 * Math.sin((2 * Math.PI * x) / 200 + phase);
  const dy = (x: number) => 15 * ((2 * Math.PI) / 200) * Math.cos((2 * Math.PI * x) / 200 + phase);
  const pts = Array.from({ length: 41 }, (_, i) => `${i * 10} ${r1(y(i * 10))}`).join(" L");
  const leaves = Array.from({ length: 18 }, (_, i) => {
    const x = 11 + i * 22;
    const a = (Math.atan(dy(x)) * 180) / Math.PI;
    const side = i % 2 ? -58 : 58;
    return <g key={i} transform={`translate(${x} ${r1(y(x))}) rotate(${r1(a + side)})`}><path d={leafPath(15, 5.5)} className={C(i)} /></g>;
  });
  return (
    <>
      <path d={`M${pts}`} className="ev-sl" strokeWidth="1.8" />
      {leaves}
    </>
  );
}

function Vines() {
  return (
    <>
      <Svg vb="0 0 400 68" className="ev-top">{vine(0)}</Svg>
      <Svg vb="0 0 400 68" className="ev-bottom ev-flipY">{vine(Math.PI / 2)}</Svg>
    </>
  );
}

function Marigold({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) scale(${s})`}>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i * 2 * Math.PI) / 9;
        return <circle key={i} cx={r1(4.4 * Math.cos(a))} cy={r1(4.4 * Math.sin(a))} r="3.3" fill="#E8890C" />;
      })}
      <circle r="4.8" fill="#F5A524" />
      <circle r="2.2" fill="#FFD15C" />
    </g>
  );
}

function MarigoldGarland() {
  const anchors = [0, 133.3, 266.7, 400];
  const flowers: ReactNode[] = [];
  const strings: string[] = [];
  for (let s = 0; s < 3; s++) {
    const p0 = { x: anchors[s], y: 6 }, p2 = { x: anchors[s + 1], y: 6 }, c = { x: (p0.x + p2.x) / 2, y: 74 };
    strings.push(`M${p0.x} ${p0.y} Q${c.x} ${c.y} ${p2.x} ${p2.y}`);
    for (let i = 0; i <= 10; i++) {
      const q = quad(p0, c, p2, 0.04 + i * 0.092);
      flowers.push(<Marigold key={`${s}-${i}`} x={q.x} y={q.y} />);
    }
  }
  const tassel = (x: number) => (
    <g key={`t${x}`}>
      <path d={`M${x} 6 V66`} stroke="#5E8C31" strokeWidth="1.2" />
      {[16, 27, 38, 49].map((y) => <Marigold key={y} x={x} y={y} s={0.8} />)}
      <g transform={`translate(${x} 58) rotate(90)`}><path d={leafPath(22, 6)} fill="#4F7D2E" /></g>
    </g>
  );
  return (
    <Svg vb="0 0 400 92" className="ev-top">
      {strings.map((d, i) => <path key={i} d={d} stroke="#5E8C31" strokeWidth="1.2" fill="none" />)}
      {tassel(133.3)}
      {tassel(266.7)}
      {flowers}
    </Svg>
  );
}

function dhakaBand() {
  return (
    <>
      <rect x="0" y="0" width="400" height="36" className="ev-fm" />
      <rect x="0" y="3" width="400" height="1.6" className="ev-fb" />
      <rect x="0" y="31.4" width="400" height="1.6" className="ev-fb" />
      {Array.from({ length: 10 }, (_, i) => {
        const x = i * 40;
        return (
          <g key={i} transform={`translate(${x} 0)`}>
            <path d="M20 8 L30 18 L20 28 L10 18Z" className="ev-fa" />
            <path d="M20 13 L25 18 L20 23 L15 18Z" className="ev-fb" />
            <circle cx="20" cy="18" r="1.5" className="ev-fm" />
            <path d="M0 9 L7 18 L0 27Z M40 9 L33 18 L40 27Z" className="ev-fi" />
            <path d="M3 6.5 L8 9.5 L13 6.5 M27 6.5 L32 9.5 L37 6.5 M3 29.5 L8 26.5 L13 29.5 M27 29.5 L32 26.5 L37 29.5" className="ev-sb" strokeWidth="0.9" />
          </g>
        );
      })}
    </>
  );
}

function Dhaka() {
  return (
    <>
      <Svg vb="0 0 400 36" className="ev-top">{dhakaBand()}</Svg>
      <Svg vb="0 0 400 36" className="ev-bottom">{dhakaBand()}</Svg>
    </>
  );
}

function Mandala() {
  const petal = (from: number, to: number, w: number) => `M${from} 0 C${r1(from + (to - from) * 0.35)} ${-w} ${r1(from + (to - from) * 0.8)} ${r1(-w * 0.8)} ${to} 0 C${r1(from + (to - from) * 0.8)} ${r1(w * 0.8)} ${r1(from + (to - from) * 0.35)} ${w} ${from} 0Z`;
  return (
    <>
      <Corners vb="0 0 100 100" width="28cqi">
        <circle cx="0" cy="0" r="12" className="ev-fa" />
        {[7.5, 22.5, 37.5, 52.5, 67.5, 82.5].map((a) => <path key={a} d={petal(13, 30, 6)} transform={`rotate(${a})`} className="ev-fa" />)}
        <path d="M34 0 A34 34 0 0 1 0 34" className="ev-sa" strokeWidth="1" />
        {[5, 15, 25, 35, 45, 55, 65, 75, 85].map((a) => <path key={a} d={petal(36, 54, 5)} transform={`rotate(${a})`} className="ev-fm" />)}
        {Array.from({ length: 13 }, (_, i) => {
          const a = ((i * 7.5) * Math.PI) / 180;
          return <circle key={i} cx={r1(60 * Math.cos(a))} cy={r1(60 * Math.sin(a))} r="1.5" className="ev-fa" />;
        })}
        <path d="M66 0 A66 66 0 0 1 0 66" className="ev-sm" strokeWidth="0.8" />
      </Corners>
      <Svg vb="0 0 120 46" className="ev-topCentre ev-w22">
        <path d="M60 4 C69 14 69 30 60 42 C51 30 51 14 60 4Z" className="ev-fm" />
        <g transform="rotate(-32 60 42)"><path d="M60 10 C67 18 67 31 60 42 C53 31 53 18 60 10Z" className="ev-fa" /></g>
        <g transform="rotate(32 60 42)"><path d="M60 10 C67 18 67 31 60 42 C53 31 53 18 60 10Z" className="ev-fa" /></g>
        <g transform="rotate(-62 60 42)"><path d="M60 18 C65 24 65 33 60 42 C55 33 55 24 60 18Z" className="ev-fm" opacity="0.75" /></g>
        <g transform="rotate(62 60 42)"><path d="M60 18 C65 24 65 33 60 42 C55 33 55 24 60 18Z" className="ev-fm" opacity="0.75" /></g>
        <path d="M26 43 Q60 50 94 43" className="ev-sa" strokeWidth="1.2" />
      </Svg>
    </>
  );
}

const BALLOONS: [number, number, number, number, number][] = [
  [34, 42, 17, 21, 0], [66, 30, 15, 19, 1], [54, 70, 16, 20, 2], [20, 84, 13, 16, 3],
];

function balloonBunch(shift: number) {
  return (
    <>
      {BALLOONS.map(([cx, cy, , ry, k]) => (
        <path key={`s${k}`} d={`M${cx} ${cy + ry + 3} C${cx + 8} ${cy + ry + 30} 64 140 70 176`} className="ev-si" strokeWidth="0.9" opacity="0.45" fill="none" />
      ))}
      {BALLOONS.map(([cx, cy, rx, ry, k]) => (
        <g key={k}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} className={C(k + shift)} />
          <path d={`M${cx - 3} ${cy + ry + 4} L${cx} ${cy + ry - 1} L${cx + 3} ${cy + ry + 4}Z`} className={C(k + shift)} />
          <ellipse cx={r1(cx - rx * 0.38)} cy={r1(cy - ry * 0.42)} rx={r1(rx * 0.2)} ry={r1(ry * 0.3)} fill="#FFFFFF" opacity="0.45" transform={`rotate(-20 ${r1(cx - rx * 0.38)} ${r1(cy - ry * 0.42)})`} />
        </g>
      ))}
    </>
  );
}

function Balloons() {
  return (
    <>
      <span className="ev-corner ev-tl" style={{ width: "30cqi" }}><svg viewBox="0 0 140 180" className="ev-svg" aria-hidden="true">{balloonBunch(0)}</svg></span>
      <span className="ev-corner ev-tr" style={{ width: "30cqi" }}><svg viewBox="0 0 140 180" className="ev-svg" aria-hidden="true">{balloonBunch(3)}</svg></span>
    </>
  );
}

type Bit = { x: number; y: number; kind: number; rot: number; size: number; colour: number };
function scatter(seed: number, n: number, h: number): Bit[] {
  const rand = rng(seed);
  const out: Bit[] = [];
  while (out.length < n) {
    const x = rand() * 400, y = rand() ** 1.7 * h;
    const kind = Math.floor(rand() * 4), rot = rand() * 180, size = 0.7 + rand() * 0.6, colour = Math.floor(rand() * 6);
    if (y > h * 0.32 && x > 64 && x < 336) continue; // keep the middle clear for the words
    out.push({ x: r1(x), y: r1(y), kind, rot: Math.round(rot), size: r1(size), colour });
  }
  return out;
}
const CONFETTI_TOP = scatter(7, 64, 130);
const CONFETTI_BOTTOM = scatter(23, 44, 110);

function confettiBits(bits: Bit[]) {
  return bits.map((b, i) => {
    const t = `translate(${b.x} ${b.y}) rotate(${b.rot}) scale(${b.size})`;
    if (b.kind === 0) return <rect key={i} x="-4" y="-2" width="8" height="4" rx="0.8" transform={t} className={C(b.colour)} />;
    if (b.kind === 1) return <circle key={i} r="2.8" transform={t} className={C(b.colour)} />;
    if (b.kind === 2) return <path key={i} d="M-4 3 L0 -4 L4 3Z" transform={t} className={C(b.colour)} />;
    return <path key={i} d="M-7 0 q2.5 -4 5 0 t5 0 t5 0" transform={t} strokeWidth="2" strokeLinecap="round" fill="none" style={{ stroke: `var(--ev-c${(b.colour % 6) + 1})` }} />;
  });
}

function Confetti() {
  return (
    <>
      <Svg vb="0 0 400 130" className="ev-top">{confettiBits(CONFETTI_TOP)}</Svg>
      <Svg vb="0 0 400 110" className="ev-bottom ev-flipY">{confettiBits(CONFETTI_BOTTOM)}</Svg>
    </>
  );
}

function Bunting() {
  const flags: ReactNode[] = [];
  const strings: string[] = [];
  [[0, 200], [200, 400]].forEach(([a, b], s) => {
    const p0 = { x: a, y: 5 }, p2 = { x: b, y: 5 }, c = { x: (a + b) / 2, y: 46 };
    strings.push(`M${p0.x} ${p0.y} Q${c.x} ${c.y} ${p2.x} ${p2.y}`);
    for (let i = 0; i < 9; i++) {
      const q = quad(p0, c, p2, 0.07 + i * 0.108);
      flags.push(<path key={`${s}-${i}`} d="M-9 0 L9 0 L0 22Z" transform={`translate(${r1(q.x)} ${r1(q.y)}) rotate(${r1(q.a)})`} className={C(i + s * 3)} />);
    }
  });
  return (
    <Svg vb="0 0 400 56" className="ev-top">
      {strings.map((d, i) => <path key={i} d={d} className="ev-si" strokeWidth="1.1" opacity="0.6" fill="none" />)}
      {flags}
    </Svg>
  );
}

const STARS_TOP = scatter(41, 34, 110);
const STARS_BOTTOM = scatter(77, 26, 100);
function starBits(bits: Bit[]) {
  return bits.map((b, i) => {
    if (b.kind === 0 || b.kind === 1) return <path key={i} d={starPath(b.x, b.y, 3 + b.size * 4)} className={b.colour % 2 ? "ev-fa" : "ev-fm"} />;
    if (b.kind === 2) return <path key={i} d={sparklePath(b.x, b.y, 4 + b.size * 4)} className="ev-fa" />;
    return <circle key={i} cx={b.x} cy={b.y} r="1.3" className="ev-fa" />;
  });
}

function Stars() {
  return (
    <>
      <Svg vb="0 0 400 110" className="ev-top">{starBits(STARS_TOP)}</Svg>
      <Svg vb="0 0 400 100" className="ev-bottom ev-flipY">{starBits(STARS_BOTTOM)}</Svg>
    </>
  );
}

const RAYS = Array.from({ length: 24 }, (_, i) => {
  const a0 = (i * 2 * Math.PI) / 24, a1 = a0 + Math.PI / 24;
  return `M200 150 L${r1(200 + 460 * Math.cos(a0))} ${r1(150 + 460 * Math.sin(a0))} L${r1(200 + 460 * Math.cos(a1))} ${r1(150 + 460 * Math.sin(a1))}Z`;
}).join(" ");

function Sunburst() {
  return (
    <Svg vb="0 0 400 340" className="ev-top ev-fade">
      <path d={RAYS} className="ev-fm" opacity="0.13" />
      <circle cx="200" cy="150" r="104" className="ev-sm" strokeWidth="1.5" opacity="0.25" fill="none" />
    </Svg>
  );
}

function Rainbow() {
  return (
    <>
      <span className="ev-rainbow" />
      <span className="ev-rainbowLine" />
    </>
  );
}

function Stripes() {
  return (
    <>
      <span className="ev-stripes ev-stripesTop" />
      <span className="ev-stripes ev-stripesBottom" />
    </>
  );
}

function pitchEnd() {
  return (
    <>
      <path d="M100 -2 V60 H300 V-2 M155 -2 V24 H245 V-2" className="ev-sm" strokeWidth="2" fill="none" />
      <path d="M168 60 A36 36 0 0 0 232 60" className="ev-sm" strokeWidth="2" fill="none" />
      <circle cx="200" cy="44" r="2.4" className="ev-fm" />
      <path d="M0 14 A14 14 0 0 0 14 0 M386 0 A14 14 0 0 0 400 14" className="ev-sm" strokeWidth="2" fill="none" />
    </>
  );
}

function Pitch() {
  return (
    <>
      <span className="ev-lines ev-linesPitch" />
      <Svg vb="0 0 400 70" className="ev-top ev-pitchArt">{pitchEnd()}</Svg>
      <Svg vb="0 0 400 70" className="ev-bottom ev-flipY ev-pitchArt">{pitchEnd()}</Svg>
    </>
  );
}

// ─────────────── festive (14 Nov 2026) ───────────────

function snowflakePath(cx: number, cy: number, r: number): string {
  let d = "";
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    d += `M${r1(cx)} ${r1(cy)} L${r1(cx + r * Math.cos(a))} ${r1(cy + r * Math.sin(a))} `;
    const bx = cx + r * 0.58 * Math.cos(a), by = cy + r * 0.58 * Math.sin(a);
    for (const side of [-1, 1]) {
      const b = a + (side * Math.PI) / 4;
      d += `M${r1(bx)} ${r1(by)} L${r1(bx + r * 0.3 * Math.cos(b))} ${r1(by + r * 0.3 * Math.sin(b))} `;
    }
  }
  return d.trim();
}
const SNOW_TOP = scatter(91, 26, 120);
const SNOW_BOTTOM = scatter(57, 18, 100);
function snowBits(bits: Bit[]) {
  return bits.map((b, i) => b.kind === 3
    ? <circle key={i} cx={b.x} cy={b.y} r={r1(1.2 + b.size)} className={b.colour % 2 ? "ev-fa" : "ev-fm"} opacity="0.6" />
    : <path key={i} d={snowflakePath(b.x, b.y, 4 + b.size * 6)} className={b.colour % 2 ? "ev-sa" : "ev-sm"} strokeWidth="1.3" strokeLinecap="round" />);
}

function Snowflakes() {
  return (
    <>
      <Svg vb="0 0 400 120" className="ev-top">{snowBits(SNOW_TOP)}</Svg>
      <Svg vb="0 0 400 100" className="ev-bottom ev-flipY">{snowBits(SNOW_BOTTOM)}</Svg>
    </>
  );
}

// A firework burst: rays from the centre, each ending in a spark.
function burst(cx: number, cy: number, r: number, rays: number, colour: number, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  for (let i = 0; i < rays; i++) {
    const a = (2 * Math.PI * i) / rays;
    const c = `var(--ev-c${((colour + (i % 2)) % 6) + 1})`;
    out.push(<path key={`${key}${i}`} d={`M${r1(cx + r * 0.32 * Math.cos(a))} ${r1(cy + r * 0.32 * Math.sin(a))} L${r1(cx + r * Math.cos(a))} ${r1(cy + r * Math.sin(a))}`}
      strokeWidth="1.6" strokeLinecap="round" fill="none" style={{ stroke: c }} />);
    out.push(<circle key={`${key}d${i}`} cx={r1(cx + r * 1.14 * Math.cos(a))} cy={r1(cy + r * 1.14 * Math.sin(a))} r="1.7" style={{ fill: c }} />);
  }
  return out;
}

function Fireworks() {
  return (
    <>
      <Svg vb="0 0 400 130" className="ev-top">
        {burst(50, 50, 34, 14, 0, "a")}{burst(120, 22, 16, 10, 2, "b")}{burst(350, 54, 38, 16, 3, "c")}{burst(284, 20, 15, 10, 4, "d")}
        <path d={sparklePath(200, 16, 6)} className="ev-fa" /><path d={sparklePath(170, 58, 4)} className="ev-fm" /><path d={sparklePath(236, 50, 4)} className="ev-fm" />
      </Svg>
      <Svg vb="0 0 400 80" className="ev-bottom ev-flipY">{burst(30, 30, 20, 12, 1, "e")}{burst(370, 32, 22, 12, 5, "f")}</Svg>
    </>
  );
}

// Lung ta: blue, white, red, green and yellow, always in that order.
const FLAG_COLOURS = ["#1F5FBF", "#F4F1E8", "#C8102E", "#1E8C45", "#F2C230"];
function PrayerFlags() {
  const flags: ReactNode[] = [];
  const strings: string[] = [];
  [[0, 200], [200, 400]].forEach(([a, b], s) => {
    const p0 = { x: a, y: 4 }, p2 = { x: b, y: 4 }, c = { x: (a + b) / 2, y: 40 };
    strings.push(`M${p0.x} ${p0.y} Q${c.x} ${c.y} ${p2.x} ${p2.y}`);
    for (let i = 0; i < 10; i++) {
      const q = quad(p0, c, p2, 0.05 + i * 0.1);
      flags.push(<rect key={`${s}-${i}`} x="-7" y="0" width="14" height="17" rx="1" transform={`translate(${r1(q.x)} ${r1(q.y)}) rotate(${r1(q.a)})`}
        fill={FLAG_COLOURS[i % 5]} stroke="rgba(0,0,0,0.18)" strokeWidth="0.6" />);
    }
  });
  return (
    <Svg vb="0 0 400 62" className="ev-top">
      {strings.map((d, i) => <path key={i} d={d} className="ev-si" strokeWidth="1" opacity="0.55" fill="none" />)}
      {flags}
    </Svg>
  );
}

// ─────────────── contemporary flower designs (owner, 25 Nov 2026) ───────────────
// Layered, painted-looking blooms in the event's own colours: Garden blooms
// (birthdays and parties), Winter poinsettia (Christmas), Lali gurans
// (rhododendron: Lhosar and Nepali festivals) and Gold line blooms (New
// Year, evenings). All drawn here, no pictures, no licences.

function petalPath(l: number, w: number): string {
  return `M0 0 C${r1(-w)} ${r1(-l * 0.25)} ${r1(-w * 0.9)} ${r1(-l * 0.92)} 0 ${r1(-l)} C${r1(w * 0.9)} ${r1(-l * 0.92)} ${r1(w)} ${r1(-l * 0.25)} 0 0Z`;
}

// A layered bloom (peony, dahlia, rose): rings of petals, each a little
// smaller and turned, with a soft highlight on the outer ring.
function Bloom({ x, y, r, cls, n = 7, rings = 3, rot = 0, centre = "ev-fa" }: { x: number; y: number; r: number; cls: string; n?: number; rings?: number; rot?: number; centre?: string }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${rot})`}>
      {Array.from({ length: rings }, (_, k) => {
        const len = r * (1 - k * 0.27);
        const w = len * (0.44 - k * 0.03);
        const d = petalPath(r1(len), r1(w));
        return Array.from({ length: n }, (_, i) => (
          <g key={`${k}-${i}`} transform={`rotate(${r1((360 / n) * i + k * (180 / n) + k * 9)})`}>
            <path d={d} className={cls} opacity={r1(Math.min(1, 0.72 + k * 0.14))} stroke="var(--ev-bg)" strokeWidth="0.45" strokeOpacity="0.5" />
            {k === 0 && <path d={petalPath(r1(len * 0.5), r1(w * 0.5))} transform={`translate(0 ${r1(-len * 0.4)})`} className="ev-fb" opacity="0.22" />}
          </g>
        ));
      })}
      <circle r={r1(r * 0.13)} className={centre} />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={r1(Math.cos((i * Math.PI) / 3) * r * 0.2)} cy={r1(Math.sin((i * Math.PI) / 3) * r * 0.2)} r={r1(r * 0.03)} className="ev-fi" opacity="0.35" />
      ))}
    </g>
  );
}

// A leafy branch: a thin stem with leaves alternating along it.
function Branch({ p0, c, p2, n, size, cls = "ev-fl", from = 0.12, vein = true, stem = "ev-sl", sw = 1.1 }: { p0: Pt; c: Pt; p2: Pt; n: number; size: number; cls?: string; from?: number; vein?: boolean; stem?: string; sw?: number }) {
  const leaves = Array.from({ length: n }, (_, i) => {
    const t = from + (i / Math.max(1, n - 1)) * (0.98 - from);
    const q = quad(p0, c, p2, t);
    const side = i % 2 ? -52 : 52;
    const s = size * (1 - t * 0.35);
    return (
      <g key={i} transform={`translate(${r1(q.x)} ${r1(q.y)}) rotate(${r1(q.a + side)})`}>
        <path d={leafPath(r1(s), r1(s * 0.3))} className={cls} opacity={i % 3 === 0 ? 0.78 : 1} />
        {vein && <path d={`M0 0 L${r1(s * 0.85)} 0`} className="ev-sb" strokeWidth="0.4" opacity="0.5" />}
      </g>
    );
  });
  return (
    <>
      <path d={`M${p0.x} ${p0.y} Q${c.x} ${c.y} ${p2.x} ${p2.y}`} className={stem} strokeWidth={sw} strokeLinecap="round" />
      {leaves}
    </>
  );
}

function Berries({ pts, r = 2.3, cls = "ev-fa" }: { pts: [number, number][]; r?: number; cls?: string }) {
  return (
    <>
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} className={cls} />
          <circle cx={r1(x - r * 0.3)} cy={r1(y - r * 0.3)} r={r1(r * 0.3)} className="ev-fb" opacity="0.55" />
        </g>
      ))}
    </>
  );
}

// 1. Garden blooms: a rich bouquet in each of two corners and a small
//    sprig in the other two, in the party colours of the palette.
function GardenBlooms() {
  return (
    <>
      <Corners vb="0 0 140 140" width="50cqi" only={["tl", "br"]}>
        <Branch p0={{ x: 20, y: 22 }} c={{ x: 70, y: 6 }} p2={{ x: 134, y: 12 }} n={9} size={13} />
        <Branch p0={{ x: 22, y: 20 }} c={{ x: 6, y: 70 }} p2={{ x: 12, y: 134 }} n={9} size={13} />
        <Branch p0={{ x: 30, y: 34 }} c={{ x: 56, y: 56 }} p2={{ x: 80, y: 84 }} n={4} size={11} from={0.3} />
        <Berries pts={[[96, 9], [104, 16], [10, 100], [17, 108], [74, 38], [38, 76]]} r={2.2} cls="ev-f5" />
        <Bloom x={34} y={34} r={27} cls="ev-f1" n={8} rot={8} />
        <Bloom x={78} y={16} r={15} cls="ev-f2" n={7} rot={30} />
        <Bloom x={16} y={80} r={15} cls="ev-f3" n={7} rot={14} />
        <Bloom x={62} y={58} r={11} cls="ev-f4" n={6} rings={2} rot={0} />
        <Bloom x={112} y={9} r={8} cls="ev-f6" n={6} rings={2} />
        <Bloom x={9} y={118} r={8} cls="ev-f2" n={6} rings={2} />
      </Corners>
      <Corners vb="0 0 140 140" width="30cqi" only={["tr", "bl"]}>
        <Branch p0={{ x: 10, y: 18 }} c={{ x: 50, y: 4 }} p2={{ x: 118, y: 22 }} n={7} size={12} />
        <Bloom x={30} y={24} r={15} cls="ev-f5" n={7} rot={20} />
        <Bloom x={70} y={14} r={9} cls="ev-f3" n={6} rings={2} />
        <Berries pts={[[96, 18], [104, 26]]} r={2} cls="ev-f2" />
      </Corners>
    </>
  );
}

// 2. Winter poinsettia: red bracts with gold hearts, holly and pine.
function poinsettia(x: number, y: number, r: number, rot: number) {
  const bract = petalPath(r1(r), r1(r * 0.3));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {Array.from({ length: 8 }, (_, i) => (
        <g key={`o${i}`} transform={`rotate(${i * 45})`}>
          <path d={bract} className="ev-fm" opacity="0.88" />
          <path d={`M0 ${r1(-r * 0.08)} L0 ${r1(-r * 0.8)}`} className="ev-sb" strokeWidth="0.45" opacity="0.4" />
        </g>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={`i${i}`} transform={`rotate(${i * 45 + 22})`}>
          <path d={petalPath(r1(r * 0.72), r1(r * 0.24))} className="ev-fm" />
          <path d={`M0 ${r1(-r * 0.08)} L0 ${r1(-r * 0.58)}`} className="ev-sb" strokeWidth="0.4" opacity="0.4" />
        </g>
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <circle key={i} cx={r1(Math.cos((i * 2 * Math.PI) / 7) * r * 0.14)} cy={r1(Math.sin((i * 2 * Math.PI) / 7) * r * 0.14)} r={r1(r * 0.07)} fill="#E9B949" />
      ))}
      <circle r={r1(r * 0.07)} fill="#E9B949" />
    </g>
  );
}
function holly(len: number, wid: number): string {
  const l = (a: number, b: number) => `${r1(len * a)} ${r1(wid * b)}`;
  return `M0 0 Q${l(0.08, -1)} ${l(0.2, -0.45)} Q${l(0.24, -1.5)} ${l(0.42, -0.6)} Q${l(0.5, -1.5)} ${l(0.66, -0.45)} Q${l(0.78, -1.2)} ${l(1, 0)} Q${l(0.78, 1.2)} ${l(0.66, 0.45)} Q${l(0.5, 1.5)} ${l(0.42, 0.6)} Q${l(0.24, 1.5)} ${l(0.2, 0.45)} Q${l(0.08, 1)} 0 0Z`;
}
function Pine({ x, y, a, len }: { x: number; y: number; a: number; len: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`} className="ev-sa" strokeLinecap="round">
      <path d={`M0 0 L${len} 0`} strokeWidth="1" />
      {Array.from({ length: 9 }, (_, i) => {
        const px = len * (0.1 + i * 0.1), nl = len * 0.2 * (1 - i * 0.06);
        return <path key={i} d={`M${r1(px)} 0 l${r1(nl * 0.7)} ${r1(-nl)} M${r1(px)} 0 l${r1(nl * 0.7)} ${r1(nl)}`} strokeWidth="0.8" />;
      })}
    </g>
  );
}
function WinterPoinsettia() {
  const hollyAt = (x: number, y: number, a: number, s: number, i: number) => (
    <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
      <path d={holly(s, s * 0.3)} className="ev-fa" />
      <path d={holly(s * 0.8, s * 0.2)} className="ev-fb" opacity="0.14" />
      <path d={`M0 0 L${r1(s * 0.9)} 0`} className="ev-sb" strokeWidth="0.45" opacity="0.5" />
    </g>
  );
  return (
    <Corners vb="0 0 140 140" width="50cqi" only={["tl", "br"]}>
      <Pine x={14} y={46} a={-22} len={64} />
      <Pine x={44} y={12} a={52} len={62} />
      <Pine x={12} y={20} a={18} len={70} />
      {[[40, 30, -20, 26], [34, 52, 60, 24], [58, 22, 20, 24], [72, 40, 30, 20], [24, 68, 80, 20], [88, 14, 0, 20]].map(([x, y, a, s], i) => hollyAt(x, y, a, s, i))}
      <Berries pts={[[56, 44], [62, 50], [51, 51], [86, 28], [92, 33], [30, 82], [36, 88]]} r={3} cls="ev-fm" />
      {poinsettia(36, 38, 26, 12)}
      {poinsettia(94, 14, 14, 30)}
      {poinsettia(16, 92, 14, 0)}
    </Corners>
  );
}

// 3. Lali gurans (rhododendron, Nepal's national flower): clusters of
//    rounded blooms with long stamens and dark leaves.
const RHODO = ["#D62A55", "#E8456F", "#C41E4A"];
function rhodo(x: number, y: number, r: number, rot: number, fill: string) {
  const lobe = `M0 0 C${r1(-r * 0.55)} ${r1(-r * 0.1)} ${r1(-r * 0.7)} ${r1(-r * 0.85)} 0 ${r1(-r)} C${r1(r * 0.7)} ${r1(-r * 0.85)} ${r1(r * 0.55)} ${r1(-r * 0.1)} 0 0Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 72})`}>
          <path d={lobe} fill={fill} stroke="var(--ev-bg)" strokeWidth="0.45" strokeOpacity="0.55" />
          <path d={`M0 ${r1(-r * 0.12)} Q${r1(r * 0.04)} ${r1(-r * 0.5)} 0 ${r1(-r * 0.8)}`} className="ev-sb" strokeWidth="0.4" opacity="0.4" />
        </g>
      ))}
      {[[-0.16, -0.3], [0.12, -0.34], [0, -0.22], [0.2, -0.2], [-0.22, -0.16]].map(([a, b], i) => (
        <circle key={i} cx={r1(r * a)} cy={r1(r * b)} r={r1(r * 0.04)} className="ev-fi" opacity="0.42" />
      ))}
      {Array.from({ length: 6 }, (_, i) => {
        const a = ((i * 60 + 10) * Math.PI) / 180;
        const ex = Math.cos(a) * r * 0.62, ey = Math.sin(a) * r * 0.62;
        return (
          <g key={i}>
            <path d={`M0 0 Q${r1(ex * 0.4 - ey * 0.15)} ${r1(ey * 0.4 + ex * 0.15)} ${r1(ex)} ${r1(ey)}`} className="ev-sa" strokeWidth="0.55" />
            <circle cx={r1(ex)} cy={r1(ey)} r={r1(r * 0.045)} className="ev-fa" />
          </g>
        );
      })}
    </g>
  );
}
function LaliGurans() {
  const bud = (x: number, y: number, a: number, s: number, i: number) => (
    <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
      <path d={petalPath(s, r1(s * 0.38))} fill={RHODO[0]} />
      <path d={petalPath(r1(s * 0.5), r1(s * 0.2))} transform={`translate(0 ${r1(-s * 0.3)})`} className="ev-fb" opacity="0.25" />
    </g>
  );
  return (
    <Corners vb="0 0 140 140" width="50cqi" only={["tl", "br"]}>
      <Branch p0={{ x: 14, y: 30 }} c={{ x: 56, y: 6 }} p2={{ x: 132, y: 22 }} n={7} size={19} />
      <Branch p0={{ x: 28, y: 12 }} c={{ x: 6, y: 66 }} p2={{ x: 20, y: 132 }} n={7} size={19} />
      <Branch p0={{ x: 40, y: 44 }} c={{ x: 70, y: 56 }} p2={{ x: 96, y: 88 }} n={4} size={14} from={0.3} />
      {bud(104, 22, 70, 11, 0)}
      {bud(116, 28, 90, 9, 1)}
      {bud(12, 100, 170, 11, 2)}
      {bud(22, 114, 180, 9, 3)}
      {rhodo(38, 38, 25, 6, RHODO[0])}
      {rhodo(78, 20, 15, 40, RHODO[1])}
      {rhodo(18, 80, 15, 24, RHODO[2])}
      {rhodo(66, 62, 11, 18, RHODO[1])}
    </Corners>
  );
}

// 4. Gold line blooms: fine drawn outlines with a hint of colour and
//    sparkles, for New Year and evenings.
function LineBloom({ x, y, r, n = 8, rot = 0, tone = "ev-sm" }: { x: number; y: number; r: number; n?: number; rot?: number; tone?: "ev-sm" | "ev-sa" }) {
  const accent = tone === "ev-sa";
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} className={tone} strokeLinecap="round" strokeLinejoin="round">
      {[1, 0.74, 0.5].map((f, k) =>
        Array.from({ length: n }, (_, i) => (
          <path key={`${k}-${i}`} d={petalPath(r1(r * f), r1(r * f * 0.42))} transform={`rotate(${r1((360 / n) * i + k * (180 / n))})`} strokeWidth={k ? 0.6 : 0.85} className={k === 0 ? `${tone} ${accent ? "ev-fa-soft" : "ev-fm-soft"}` : tone} />
        ))
      )}
      <circle r={r1(r * 0.1)} className={accent ? "ev-fa" : "ev-fm"} stroke="none" />
    </g>
  );
}
function GoldLineBlooms() {
  const sparks: [number, number, number][] = [[62, 40, 5], [100, 30, 3.4], [30, 84, 4], [48, 18, 3], [118, 60, 3], [74, 78, 3.4], [14, 118, 3]];
  return (
    <Corners vb="0 0 140 140" width="50cqi" only={["tl", "br"]}>
      <path d="M16 126 C20 70 60 70 78 44 C92 24 120 20 134 12" className="ev-sm" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M12 24 C46 22 56 54 86 60 C104 64 112 84 116 130" className="ev-sm" strokeWidth="0.7" strokeLinecap="round" opacity="0.7" />
      <Branch p0={{ x: 30, y: 98 }} c={{ x: 50, y: 66 }} p2={{ x: 86, y: 40 }} n={6} size={11} cls="ev-fm" from={0.2} vein={false} />
      <LineBloom x={36} y={36} r={26} n={9} rot={5} />
      <LineBloom x={84} y={20} r={14} n={7} rot={25} />
      <LineBloom x={16} y={86} r={14} n={7} rot={12} />
      <LineBloom x={70} y={62} r={9} n={6} />
      {sparks.map(([x, y, r], i) => <path key={i} d={sparklePath(x, y, r)} className="ev-fm" />)}
      {[[104, 12], [12, 104], [92, 46], [48, 90]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.3" className="ev-fm" />)}
    </Corners>
  );
}

// ─────────────── Gold flower frame (owner, 30 Nov 2026) ───────────────
// The Heirloom collection's border: a double gold frame (the gradient is the
// same gold on every colour), gold line-art flowers climbing the bottom
// corners with small sprigs at the top, and a fine damask pattern worked into
// the paper along the edges that fades out behind the words. Flowers take the
// event's accent colour. Drawn here, so in2min2 owns it outright.
function GoldFlowerFrame() {
  const sw = 0.9;
  return (
    <>
      <span className="ev-damask" />
      <span className="ev-lines ev-linesFoil" />
      {/* Bottom corners: drawn from the corner outwards, then turned over by <Corners>. */}
      <Corners vb="0 0 140 200" width="40cqi" only={["bl", "br"]}>
        {/* everything stays inside the frame (the frame's corner is at about 15, 15 here), so no stem runs along or across its lines */}
        <Branch p0={{ x: 31, y: 36 }} c={{ x: 28, y: 100 }} p2={{ x: 33, y: 186 }} n={7} size={11} cls="ev-sa" vein={false} stem="ev-sa" sw={sw} from={0.2} />
        <Branch p0={{ x: 36, y: 31 }} c={{ x: 80, y: 28 }} p2={{ x: 134, y: 36 }} n={5} size={11} cls="ev-sa" vein={false} stem="ev-sa" sw={sw} from={0.3} />
        <LineBloom x={54} y={56} r={28} n={9} rot={8} tone="ev-sa" />
        <LineBloom x={38} y={122} r={12} n={7} rot={20} tone="ev-sa" />
        <LineBloom x={114} y={44} r={11} n={7} rot={34} tone="ev-sa" />
        <LineBloom x={86} y={100} r={8} n={6} rot={0} tone="ev-sa" />
        {[[72, 27], [48, 84], [102, 74], [50, 152]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.5" className="ev-fa" />)}
      </Corners>
      {/* Top corners: a small sprig. */}
      <Corners vb="0 0 90 90" width="22cqi" only={["tl", "tr"]}>
        <Branch p0={{ x: 31, y: 44 }} c={{ x: 29, y: 62 }} p2={{ x: 33, y: 82 }} n={3} size={7} cls="ev-sa" vein={false} stem="ev-sa" sw={sw} from={0.3} />
        <Branch p0={{ x: 44, y: 31 }} c={{ x: 62, y: 29 }} p2={{ x: 82, y: 33 }} n={3} size={7} cls="ev-sa" vein={false} stem="ev-sa" sw={sw} from={0.3} />
        <LineBloom x={31} y={31} r={11} n={8} rot={10} tone="ev-sa" />
      </Corners>
    </>
  );
}

// ─────────────── New Year night and gold branches (owner, 25 Nov 2026) ───────────────
// Night fireworks: big, dense bursts over the top of the page, small stars
// and a bunch of balloons down the right, in the palette's party colours
// (the owner's first example). Gold branches: fine drawn twigs with tiny
// leaves in the main colour, for deep green, navy and plum pages (his second).

function bigBurst(cx: number, cy: number, r: number, colour: number, key: string, rays = 26): ReactNode[] {
  const out: ReactNode[] = [];
  for (let i = 0; i < rays; i++) {
    const a = (2 * Math.PI * i) / rays + (colour % 3) * 0.07;
    const reach = r * (i % 2 ? 0.74 : 1);
    const c = `var(--ev-c${((colour + (i % 3)) % 6) + 1})`;
    const x1 = cx + r * 0.16 * Math.cos(a), y1 = cy + r * 0.16 * Math.sin(a);
    const x2 = cx + reach * Math.cos(a), y2 = cy + reach * Math.sin(a);
    out.push(<path key={`${key}${i}`} d={`M${r1(x1)} ${r1(y1)} L${r1(x2)} ${r1(y2)}`} strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.9" style={{ stroke: c }} />);
    out.push(<circle key={`${key}t${i}`} cx={r1(cx + (reach + 4) * Math.cos(a))} cy={r1(cy + (reach + 4) * Math.sin(a))} r={i % 2 ? 1.3 : 2} style={{ fill: c }} />);
    if (i % 2 === 0) out.push(<circle key={`${key}o${i}`} cx={r1(cx + r * 1.16 * Math.cos(a + 0.1))} cy={r1(cy + r * 1.16 * Math.sin(a + 0.1))} r="1" style={{ fill: c }} opacity="0.7" />);
  }
  out.push(<circle key={`${key}c`} cx={cx} cy={cy} r={r1(r * 0.07)} style={{ fill: "var(--ev-c1)" }} />);
  return out;
}

const NIGHT_STARS: [number, number, number][] = [[150, 12, 4], [160, 96, 3], [236, 22, 3.4], [330, 70, 2.6], [150, 128, 2.6], [310, 30, 2.6], [12, 128, 3], [208, 118, 2.4]];

function NightFireworks() {
  return (
    <>
      <Svg vb="0 0 400 140" className="ev-top">
        {bigBurst(78, 66, 62, 0, "a", 30)}
        {bigBurst(196, 40, 30, 2, "b", 20)}
        {bigBurst(262, 84, 44, 3, "c", 26)}
        {NIGHT_STARS.map(([x, y, r], i) => <path key={i} d={sparklePath(x, y, r)} className={C(i + 1)} />)}
      </Svg>
      <span className="ev-corner ev-tr" style={{ width: "30cqi", top: "12cqi" }}>
        <svg viewBox="0 0 140 180" className="ev-svg" aria-hidden="true">{balloonBunch(1)}</svg>
      </span>
      <Svg vb="0 0 400 60" className="ev-bottom">
        {[[40, 40, 3.4], [120, 20, 2.6], [200, 44, 3], [286, 18, 2.4], [356, 40, 3.4]].map(([x, y, r], i) => <path key={i} d={sparklePath(x, y, r)} className={C(i)} />)}
      </Svg>
    </>
  );
}

// A thin twig: a curved stem, small side twigs and tiny leaves.
function Twig({ p0, c, p2, n, len, flip = 1 }: { p0: Pt; c: Pt; p2: Pt; n: number; len: number; flip?: number }) {
  const bits: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const t = 0.1 + (i / Math.max(1, n - 1)) * 0.86;
    const q = quad(p0, c, p2, t);
    const side = (i % 2 ? -1 : 1) * flip;
    const a = ((q.a + side * 48) * Math.PI) / 180;
    const l = len * (1.1 - t * 0.55);
    const ex = q.x + l * Math.cos(a), ey = q.y + l * Math.sin(a);
    const mx = q.x + l * 0.5 * Math.cos(a - side * 0.25), my = q.y + l * 0.5 * Math.sin(a - side * 0.25);
    bits.push(<path key={`s${i}`} d={`M${r1(q.x)} ${r1(q.y)} Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}`} className="ev-sm" strokeWidth="0.6" strokeLinecap="round" />);
    bits.push(<g key={`l${i}`} transform={`translate(${r1(ex)} ${r1(ey)}) rotate(${r1((a * 180) / Math.PI)})`}><path d={leafPath(r1(len * 0.34), r1(len * 0.1))} className="ev-fm" /></g>);
    if (i % 2 === 0) {
      const ex2 = q.x + l * 0.62 * Math.cos(a + side * 0.7), ey2 = q.y + l * 0.62 * Math.sin(a + side * 0.7);
      bits.push(<path key={`b${i}`} d={`M${r1(q.x)} ${r1(q.y)} L${r1(ex2)} ${r1(ey2)}`} className="ev-sm" strokeWidth="0.45" strokeLinecap="round" opacity="0.8" />);
      bits.push(<circle key={`d${i}`} cx={r1(ex2)} cy={r1(ey2)} r="1.1" className="ev-fm" />);
    }
  }
  return (
    <>
      <path d={`M${p0.x} ${p0.y} Q${c.x} ${c.y} ${p2.x} ${p2.y}`} className="ev-sm" strokeWidth="0.9" strokeLinecap="round" />
      {bits}
    </>
  );
}

function GoldBranches() {
  return (
    <Corners vb="0 0 160 160" width="54cqi" only={["tl", "br"]}>
      <Twig p0={{ x: 2, y: 34 }} c={{ x: 56, y: 40 }} p2={{ x: 124, y: 8 }} n={9} len={22} />
      <Twig p0={{ x: 6, y: 6 }} c={{ x: 30, y: 70 }} p2={{ x: 50, y: 134 }} n={8} len={18} flip={-1} />
      <Twig p0={{ x: 58, y: 40 }} c={{ x: 84, y: 56 }} p2={{ x: 110, y: 88 }} n={5} len={14} />
      {[[104, 22], [38, 102], [80, 30]].map(([x, y], i) => <path key={i} d={sparklePath(x, y, 2.4)} className="ev-fm" opacity="0.8" />)}
    </Corners>
  );
}

// ─────────────── Football borders (owner's two designs, 1 Dec 2026) ───────────────
// Both come from the owner's SVG drawings (images/football-border-002.svg and
// football-border=001.svg), cut into a top piece and a bottom piece so they fit
// a card of any height, and drawn in code. Ribbons take the event's colours and
// are meant to be bold ("muscular", owner): the deep main colour, strong accent
// and the ink colour for the ball, with no pastel washes. Floodlights keeps its
// own night-stadium colours. No gradient here uses a CSS variable, so the fixed
// ids below are safe when many cards sit on one page.

const FB_INK = { fill: "var(--rb-ink)" };
const FB_A = { fill: "var(--rb-a)" };
const FB_B = { fill: "var(--rb-b)" };
const FB_G = { fill: "var(--rb-g)" };
const FB_GS = { stroke: "var(--rb-g)" };
const FB_AS = { stroke: "var(--rb-a)" };
const FB_BS = { stroke: "var(--rb-b)" };

// The football: white with five dark patches. Drawn at (x, y), size s (1 = 54 across).
function FbBall({ x, y, s, rot = 0 }: { x: number; y: number; s: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      <circle r="54" fill="#fff" opacity="0.95" />
      <g clipPath="url(#fbBallClip)">
        <circle r="49" fill="#fff" />
        {[0, 72, 144, 216, 288].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <line x1="0" y1="-17" x2="0" y2="-34" strokeWidth="3.2" style={{ stroke: "var(--rb-ink)" }} />
            <line x1="16.1" y1="-39.9" x2="32.9" y2="-27.6" strokeWidth="3" style={{ stroke: "var(--rb-ink)" }} />
            <polygon points="0,-34 -16.1,-39.9 -17.3,-53.3 17.3,-53.3 16.1,-39.9" style={FB_INK} />
          </g>
        ))}
        <polygon points="0,-17 16.2,-5.3 10,13.8 -10,13.8 -16.2,-5.3" style={FB_INK} />
      </g>
      <circle r="48.5" fill="none" strokeWidth="5" style={{ stroke: "var(--rb-ink)" }} />
    </g>
  );
}

const FbDefs = () => (
  <defs><clipPath id="fbBallClip"><circle r="48.5" /></clipPath></defs>
);

// One top corner's ribbons (the left one; the right is this turned over).
function FbTopFlow() {
  return (
    <>
      <path d="M -20 315 C 18 220 55 155 128 96 C 188 48 272 20 368 -16 L 296 -16 C 218 16 146 46 88 94 C 28 144 -2 200 -20 264 Z" style={FB_A} />
      <path d="M -20 250 C 26 164 82 104 166 56 C 228 22 292 4 362 -10 L 320 -10 C 248 10 182 34 126 72 C 58 118 12 168 -20 218 Z" style={FB_B} />
      <path d="M -20 198 C 34 128 104 72 202 36 C 254 17 308 8 352 4 L 352 -6 C 296 0 236 12 178 36 C 88 74 24 124 -20 176 Z" style={FB_G} />
      <path d="M -16 276 C 28 188 86 122 176 74 C 232 44 282 26 334 12" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" opacity="0.9" />
      <path d="M 142 84 A 42 42 0 0 1 82 146" fill="none" strokeWidth="3.4" strokeLinecap="round" style={FB_AS} />
      <path d="M 152 96 A 54 54 0 0 1 94 156" fill="none" strokeWidth="2.6" strokeLinecap="round" style={FB_GS} />
      <path d="M 134 148 A 64 64 0 0 1 70 162" fill="none" strokeWidth="2.4" strokeLinecap="round" style={FB_BS} />
    </>
  );
}

// Little stars, sparkles, dots and squiggles, as the owner drew them.
const FB_STAR = "M0 -9 L2.4 -2.8 L9 -2.8 L3.6 1.2 L5.6 7.6 L0 3.8 L-5.6 7.6 L-3.6 1.2 L-9 -2.8 L-2.4 -2.8Z";
const FB_SPARK = "M0 -10 Q1 -1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1 -1 0 -10Z";
type FbBit = ["star" | "spark" | "dot" | "ring" | "tri" | "wave", number, number, number | string, "a" | "b" | "g" | "ink"];
const FB_TOP_BITS: FbBit[] = [
  ["star", 216, 84, 0.85, "g"], ["spark", 174, 148, 0.75, "a"], ["dot", 262, 64, 5, "b"], ["ring", 88, 212, 5.5, "g"],
  ["dot", 132, 186, 4, "b"], ["tri", 62, 262, 1, "g"], ["wave", 190, 112, 1, "a"],
];
const FB_BOTTOM_BITS: FbBit[] = [
  ["spark", 362, 976, 0.9, "g"], ["star", 148, 974, 0.85, "g"], ["spark", 218, 1002, 0.7, "a"], ["dot", 96, 924, 6, "b"],
  ["dot", 176, 942, 4, "a"], ["ring", 298, 1008, 5.5, "g"], ["dot", 62, 876, 4, "g"], ["tri", 118, 954, 1, "a"], ["tri", 260, 982, 1, "b"],
];
const FB_BOTTOM_RIGHT: FbBit[] = [
  ["star", 744, 838, 0.95, "g"], ["spark", 612, 988, 0.85, "a"], ["spark", 812, 796, 0.75, "b"], ["dot", 696, 884, 6, "g"],
  ["ring", 776, 892, 5.5, "g"], ["dot", 836, 744, 5, "b"], ["dot", 654, 952, 4, "a"], ["dot", 826, 1008, 5.5, "b"],
  ["tri", 722, 922, 1, "a"], ["tri", 642, 996, 1, "g"],
];
const FB_TONE = { a: FB_A, b: FB_B, g: FB_G, ink: FB_INK } as const;
const FB_TONE_S = { a: FB_AS, b: FB_BS, g: FB_GS, ink: { stroke: "var(--rb-ink)" } } as const;

function FbBits({ bits, flip = false }: { bits: FbBit[]; flip?: boolean }) {
  return (
    <>
      {bits.map(([kind, x0, y, v, tone], i) => {
        const x = flip ? 900 - x0 : x0;
        const k = `${kind}${i}`;
        if (kind === "star") return <path key={k} d={FB_STAR} transform={`translate(${x} ${y}) scale(${v})`} style={FB_TONE[tone]} />;
        if (kind === "spark") return <path key={k} d={FB_SPARK} transform={`translate(${x} ${y}) scale(${v})`} style={FB_TONE[tone]} />;
        if (kind === "dot") return <circle key={k} cx={x} cy={y} r={v as number} style={FB_TONE[tone]} />;
        if (kind === "ring") return <circle key={k} cx={x} cy={y} r={v as number} fill="none" strokeWidth="2.6" style={FB_TONE_S[tone]} />;
        if (kind === "tri") return <polygon key={k} points={`${x - 10},${y - 6} ${x},${y - 12} ${x - 3},${y}`} transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined} style={FB_TONE[tone]} />;
        return <path key={k} d={`M ${x} ${y} Q ${x + 8} ${y - 8} ${x + 16} ${y} T ${x + 32} ${y}`} fill="none" strokeWidth="2.8" strokeLinecap="round" style={FB_TONE_S[tone]} />;
      })}
    </>
  );
}

// The wave that rises from the middle of the bottom edge to each side.
function FbBottomWaves() {
  return (
    <>
      <path d="M -20 960 C 95 942 185 1018 282 1068 C 345 1098 400 1106 450 1104 L 450 1126 C 378 1130 302 1114 232 1084 C 138 1044 68 1002 -20 1024 Z" style={FB_A} />
      <path d="M -20 1048 C 76 1010 176 1040 278 1084 C 342 1110 398 1116 450 1114 L 450 1134 C 382 1140 310 1130 228 1102 C 136 1070 62 1060 -20 1098 Z" style={FB_B} />
      <path d="M -20 1122 C 62 1062 158 1054 264 1092 C 330 1116 392 1122 450 1118 L 450 1130 C 376 1138 308 1128 232 1104 C 142 1076 68 1098 -20 1164 Z" style={FB_G} />
      <path d="M -16 998 C 82 978 168 1034 268 1080 C 332 1108 386 1116 436 1114" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.92" />
      <path d="M 65 1216 C 122 1152 198 1122 292 1128 C 350 1132 402 1128 450 1122 L 450 1142 C 388 1156 320 1166 250 1164 C 186 1162 138 1182 106 1216 Z" style={FB_G} />
      <path d="M 18 1216 C 84 1142 162 1106 258 1112 C 324 1116 388 1118 450 1116 L 450 1130 C 376 1138 300 1142 224 1140 C 154 1138 104 1166 64 1216 Z" style={FB_A} />
      <path d="M 450 1104 C 520 1106 588 1086 654 1034 C 742 964 812 886 920 808 L 920 868 C 824 940 752 1018 666 1076 C 598 1122 526 1130 450 1126 Z" style={FB_A} />
      <path d="M 450 1114 C 524 1118 602 1094 676 1046 C 756 994 824 934 920 886 L 920 936 C 830 980 758 1040 676 1086 C 602 1128 524 1140 450 1134 Z" style={FB_B} />
      <path d="M 450 1116 C 534 1122 618 1092 698 1042 C 774 994 838 960 920 944 L 920 976 C 842 992 778 1024 704 1068 C 622 1118 538 1138 450 1130 Z" style={FB_G} />
      <path d="M 450 1122 C 556 1126 664 1106 756 1068 C 818 1042 872 1042 920 1074 L 920 1126 C 864 1084 804 1084 734 1112 C 648 1146 554 1152 450 1142 Z" style={FB_A} />
      <path d="M 464 1114 C 536 1116 614 1092 688 1042 C 768 988 836 922 914 868" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.92" />
      <g fill="none" strokeLinecap="round">
        <path d="M 380 1076 A 70 70 0 0 1 482 1014" strokeWidth="5" style={FB_BS} />
        <path d="M 366 1070 A 84 84 0 0 1 516 1024" strokeWidth="4.2" style={FB_GS} />
        <path d="M 352 1064 A 98 98 0 0 1 496 989" strokeWidth="5.5" style={FB_AS} />
        <path d="M 526 1012 A 98 98 0 0 1 545 1054" strokeWidth="4" style={FB_AS} />
        <path d="M 548 1106 A 104 104 0 0 1 518 1160" strokeWidth="4.5" style={FB_GS} />
        <line x1="504" y1="1028" x2="554" y2="972" strokeWidth="3.4" style={FB_GS} />
        <line x1="518" y1="1044" x2="588" y2="998" strokeWidth="3" style={FB_AS} />
        <line x1="526" y1="1058" x2="604" y2="1016" strokeWidth="2.6" style={FB_BS} />
        <line x1="388" y1="1032" x2="342" y2="996" strokeWidth="2.6" style={FB_GS} />
        <line x1="376" y1="1048" x2="320" y2="1020" strokeWidth="2.2" style={FB_AS} />
      </g>
    </>
  );
}

function FootballRibbons() {
  return (
    <>
      <span className="ev-fbrFrame" />
      <svg viewBox="0 0 900 330" className="ev-svg ev-top ev-fbr" aria-hidden="true" focusable="false">
        <FbDefs />
        <FbTopFlow />
        <g transform="translate(900 0) scale(-1 1)"><FbTopFlow /></g>
        <FbBits bits={FB_TOP_BITS} />
        <FbBits bits={FB_TOP_BITS} flip />
        <FbBall x={106} y={106} s={0.52} rot={-18} />
        <FbBall x={794} y={106} s={0.52} rot={18} />
      </svg>
      <svg viewBox="0 800 900 400" className="ev-svg ev-bottom ev-fbr" aria-hidden="true" focusable="false">
        <FbDefs />
        <FbBottomWaves />
        <FbBits bits={FB_BOTTOM_BITS} />
        <FbBits bits={FB_BOTTOM_RIGHT} />
        <FbBall x={450} y={1076} s={1.12} />
        <FbBall x={106} y={1094} s={0.46} rot={14} />
        <FbBall x={794} y={1094} s={0.46} rot={-14} />
      </svg>
    </>
  );
}

// Floodlight stadium (owner's first design): night sky with five floodlights,
// stands down both sides, the pitch along the bottom and a ball in the corner.
// The page itself is the white panel in the middle.
function SlTier() {
  return (
    <>
      <path d="M 0 430 Q 48 525 112 612 L 112 1030 L 0 1005 Z" fill="#0A1D38" />
      <path d="M 0 515 Q 52 595 104 662 L 104 748 Q 48 696 0 640 Z" fill="#16375E" />
      <g stroke="#8FD4FF" strokeOpacity="0.22" strokeWidth="1.6" fill="none">
        <path d="M 0 545 Q 48 618 104 682" /><path d="M 0 575 Q 48 644 104 704" /><path d="M 0 606 Q 48 670 104 726" />
      </g>
      <path d="M 0 642 Q 48 698 104 750 L 104 764 Q 48 716 0 664 Z" fill="#52C4FF" opacity="0.82" />
      <path d="M 0 676 Q 48 726 104 774 L 104 888 Q 48 852 0 818 Z" fill="#16375E" opacity="0.88" />
      <g stroke="#8FD4FF" strokeOpacity="0.18" strokeWidth="1.6" fill="none">
        <path d="M 0 712 Q 48 758 104 802" /><path d="M 0 748 Q 48 790 104 832" /><path d="M 0 784 Q 48 822 104 860" />
      </g>
      <path d="M 0 822 Q 48 856 104 892 L 104 904 Q 48 870 0 838 Z" fill="#52C4FF" opacity="0.65" />
      <path d="M 0 848 Q 18 852 24 878 Q 36 876 44 902 Q 56 902 64 926 Q 78 928 84 956 L 84 1020 L 0 1005 Z" fill="#0A1D38" opacity="0.96" />
      <path d="M 0 456 Q 50 546 108 626" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" fill="none" />
      <path d="M 0 492 Q 52 574 106 646" stroke="#8FD4FF" strokeOpacity="0.28" strokeWidth="1.5" fill="none" />
    </>
  );
}

const SL_LAMPS: [number, number, number, number][] = [[88, 18, 48, 10], [264, 18, 44, 9], [450, 16, 52, 12], [636, 18, 44, 9], [812, 18, 48, 10]];

function StadiumLights() {
  return (
    <>
      {/* sky and stands, stretched to the card's height (soft shapes, so stretching is fine) */}
      <svg viewBox="0 0 900 1260" preserveAspectRatio="none" className="ev-slBack" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="slSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#05112B" /><stop offset="0.32" stopColor="#0E3B82" /><stop offset="0.68" stopColor="#2F7FD0" /><stop offset="1" stopColor="#05112B" />
          </linearGradient>
          <radialGradient id="slFlare" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff" stopOpacity="0.95" /><stop offset="0.35" stopColor="#BCE4FF" stopOpacity="0.55" /><stop offset="1" stopColor="#3B95E6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="900" height="1260" fill="url(#slSky)" />
        <SlTier />
        <g transform="translate(900 0) scale(-1 1)"><SlTier /></g>
        <circle cx="14" cy="468" r="145" fill="url(#slFlare)" /><circle cx="886" cy="468" r="145" fill="url(#slFlare)" />
        <circle cx="14" cy="280" r="110" fill="url(#slFlare)" opacity="0.55" /><circle cx="886" cy="280" r="110" fill="url(#slFlare)" opacity="0.55" />
      </svg>
      {/* the floodlights */}
      <svg viewBox="0 0 900 330" className="ev-svg ev-top" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="slBeam" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.62" /><stop offset="0.45" stopColor="#BCE4FF" stopOpacity="0.22" /><stop offset="1" stopColor="#BCE4FF" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="slHalo" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff" /><stop offset="0.28" stopColor="#BCE4FF" stopOpacity="0.78" /><stop offset="1" stopColor="#3B95E6" stopOpacity="0" />
          </radialGradient>
          <filter id="slBlur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="12" /></filter>
        </defs>
        <path d="M 0 0 L 900 0 L 900 132 Q 450 56 0 132 Z" fill="#05112B" opacity="0.55" />
        <g filter="url(#slBlur)">
          {["88,16 14,320 220,320", "264,16 160,310 350,310", "450,14 330,295 570,295", "636,16 550,310 740,310", "812,16 680,320 886,320"].map((p) => <polygon key={p} points={p} fill="url(#slBeam)" />)}
        </g>
        {SL_LAMPS.map(([x, y, r, rx]) => (
          <g key={x}><circle cx={x} cy={y} r={r} fill="url(#slHalo)" /><ellipse cx={x} cy={y - 2} rx={rx} ry={rx / 2} fill="#fff" /></g>
        ))}
      </svg>
      {/* the pitch */}
      <svg viewBox="0 940 900 320" className="ev-svg ev-bottom" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="slTurf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C8E67A" /><stop offset="0.35" stopColor="#6EA832" /><stop offset="1" stopColor="#3C6B19" /></linearGradient>
          <linearGradient id="slTurfDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A6CC58" /><stop offset="0.35" stopColor="#4D8020" /><stop offset="1" stopColor="#274A10" /></linearGradient>
          <clipPath id="slPitchClip"><path d="M 0 1002 Q 450 1072 900 1002 L 900 1260 L 0 1260 Z" /></clipPath>
        </defs>
        <g clipPath="url(#slPitchClip)">
          <rect x="0" y="995" width="900" height="265" fill="url(#slTurf)" />
          <g fill="url(#slTurfDark)" opacity="0.88">
            {["450,880 -140,1260 40,1260", "450,880 185,1260 325,1260", "450,880 450,1260 575,1260", "450,880 715,1260 860,1260"].map((p) => <polygon key={p} points={p} />)}
          </g>
          <line x1="0" y1="1146" x2="900" y2="1146" stroke="#fff" strokeWidth="2" opacity="0.16" />
        </g>
      </svg>
      <span className="ev-slPanel">
        <Corners vb="-14 -14 150 150" width="16.7cqi">
          {/* the corner's double lines, drawn from the panel's corner at 0, 0 */}
          <g stroke="#0B1628" strokeLinecap="square" fill="none">
            <path d="M -14 11 H 124 M 11 -14 V 124" strokeWidth="3" />
            <path d="M -6 22 H 82 M 22 -6 V 82" strokeWidth="2.2" />
          </g>
          <rect x="3" y="3" width="5" height="5" fill="#D4AF37" />
        </Corners>
      </span>
      {/* the ball and its shadow */}
      <svg viewBox="620 980 200 190" className="ev-svg ev-slBall" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="slBallSkin" cx="0.35" cy="0.3" r="0.68"><stop offset="0" stopColor="#fff" /><stop offset="0.48" stopColor="#EBF0F5" /><stop offset="0.82" stopColor="#A6B4C2" /><stop offset="1" stopColor="#7D8C9A" /></radialGradient>
          <radialGradient id="slBallShadow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#0B1A06" stopOpacity="0.72" /><stop offset="0.55" stopColor="#14290A" stopOpacity="0.34" /><stop offset="1" stopColor="#14290A" stopOpacity="0" /></radialGradient>
          <clipPath id="slBallClip"><circle r="82" /></clipPath>
        </defs>
        <ellipse cx="718" cy="1154" rx="74" ry="15" fill="url(#slBallShadow)" />
        <g transform="translate(718 1072)">
          <g clipPath="url(#slBallClip)">
            <circle r="82" fill="url(#slBallSkin)" />
            <g fill="#161C24">
              <polygon points="-8,-36 16.7,-18 7.3,11 -23.3,11 -32.7,-18" /><polygon points="-28,-78 -6,-63 22,-75 14,-88 -22,-88" />
              <polygon points="48,-26 68,-48 86,-22 78,10 56,4" /><polygon points="26,42 56,40 68,66 38,84 16,68" />
              <polygon points="-42,38 -20,65 -44,84 -74,64 -68,38" /><polygon points="-60,-28 -78,-50 -88,-16 -78,14 -64,4" />
            </g>
            <g stroke="#7A8694" strokeWidth="2" strokeLinejoin="round" fill="none">
              <line x1="-8" y1="-36" x2="-6" y2="-63" /><line x1="16.7" y1="-18" x2="48" y2="-26" /><line x1="7.3" y1="11" x2="26" y2="42" /><line x1="-23.3" y1="11" x2="-42" y2="38" /><line x1="-32.7" y1="-18" x2="-60" y2="-28" />
            </g>
            <ellipse cx="-26" cy="-34" rx="22" ry="11" transform="rotate(-32 -26 -34)" fill="#fff" opacity="0.22" />
          </g>
          <circle r="82" fill="none" stroke="#1E2B3A" strokeOpacity="0.35" strokeWidth="1.5" />
        </g>
      </svg>
    </>
  );
}

const ART: Record<BorderKey, () => ReactNode> = {
  none: () => null,
  fine_line: FineLine,
  executive: Executive,
  gold_flower_frame: GoldFlowerFrame,
  watercolour_frame: WatercolourFrame,
  golden_lotus: GoldenLotus,
  golden_poinsettia: GoldenPoinsettia,
  christmas_bow: ChristmasBow,
  gold_filigree: GoldFiligree,
  blush_rose: BlushRose,
  crimson_dahlia: CrimsonDahlia,
  dahlia_relief: DahliaRelief,
  dahlia_relief_corners: DahliaReliefCorners,
  dahlia_relief_crown: DahliaReliefCrown,
  wreath_dahlia: DahliaWreathWhole,
  wreath_dahlia_corners: DahliaWreathCorners,
  wreath_dahlia_bow: DahliaWreathBow,
  wreath_dahlia_crown: DahliaWreathCrown,
  wreath_dahlia_slim: DahliaWreathSlim,
  wreath_dahlia_twin: DahliaWreathTwin,
  ...FRAME_ART,
  blue_garden: BlueGarden,
  birthday_blooms: BirthdayBlooms,
  bubbly_blooms: BubblyBlooms,
  bubbly_roses: BubblyRoses,
  gold_balloons: GoldBalloons,
  lantern_gifts: LanternGifts,
  marigold_cascade: MarigoldCascade,
  marigold_toran: MarigoldToran,
  himalayan_blooms: HimalayanBlooms,
  woven_dhaka: WovenDhaka,
  dhaka_ribbons: DhakaRibbons,
  dhaka_frame: DhakaFrame,
  peacock_window: PeacockWindow,
  christmas_lights: ChristmasLights,
  winter_watercolour: WinterWatercolour,
  teddy_party: TeddyParty,
  tihar_lamps: TiharLamps,
  eid_lanterns: EidLanterns,
  mithila_peacocks: MithilaPeacocks,
  white_lilies: WhiteLilies,
  lily_arch: gurungFrame("lar"),
  white_lotus: gurungFrame("wlt"),
  // From the owner's pictures (17 Dec 2026): top, a side rail between, bottom (scripts/art/picture-frames.mjs).
  diwali_diyas: gurungFrame("dwd"),
  peacock_diyas: gurungFrame("pdy"),
  eid_mosaic: gurungFrame("emo"),
  eid_jali: gurungFrame("ejl"),
  eid_jasmine: gurungFrame("ejs"),
  mithila_band: gurungFrame("mtb"),
  dhaka_weave: gurungFrame("dkw"),
  helping_hands: gurungFrame("hhd"),
  deco_fans: gurungFrame("dcf"),
  deco_arches: gurungFrame("dca"),
  baby_elephants: gurungFrame("bel"),
  moon_blossoms: gurungFrame("mbl"),
  // Second batch from the owner's pictures (17 Dec 2026, traditional/).
  lovebirds: gurungFrame("lvb"),
  rocking_horses: gurungFrame("rkh"),
  cloud_teddies: gurungFrame("ctd"),
  phulkari: gurungFrame("phk"),
  lotus_flags: gurungFrame("lfg"),
  dashain_toran: gurungFrame("dsn"),
  rose_arch: gurungFrame("rsa"),
  laurel_scroll: gurungFrame("lsc"),
  football_premium: gurungFrame("fbp"),   // Gold trophy (owner's Nano Banana picture, 17 Dec 2026; scripts/art/football-frame.mjs)
  house_toran: gurungFrame("hwt"),
  plum_lanterns: gurungFrame("plm"),
  mithila_pond: gurungFrame("mtp"),
  newari_arch: gurungFrame("nwa"),
  sayapatri: gurungFrame("syp"),
  teej_bangles: gurungFrame("tej"),
  engagement_rings: gurungFrame("egr"),
  boho_pampas: gurungFrame("boh"),
  olive_arches: gurungFrame("oar"),
  tropical_orchids: gurungFrame("tro"),
  pressed_flowers: gurungFrame("prf"),
  lemon_tiles: gurungFrame("lmt"),
  panche_baja: gurungFrame("pbj"),
  banana_garden: gurungFrame("bng"),
  jharokha_arch: ornateFrame("jha"),
  star_court: ornateFrame("stc"),
  celtic_knot: ornateFrame("clk"),
  gilded_deco: ornateFrame("gdc"),
  gilded_scrolls: ornateFrame("gsc"),
  celestial_night: gurungFrame("cel"),
  disco_lights: gurungFrame("dis"),
  fun_run: gurungFrame("frn"),
  garden_lanterns: gurungFrame("gln"),
  harvest_home: gurungFrame("hvh"),
  misty_hills: gurungFrame("mhl"),
  jungle_friends: gurungFrame("jgl"),
  under_the_sea: gurungFrame("uts"),
  space_rocket: gurungFrame("spr"),
  dino_jungle: gurungFrame("dnj"),
  unicorn_rainbow: gurungFrame("unr"),
  explorer_map: gurungFrame("exm"),
  awards_night: gurungFrame("awn"),
  snow_village: gurungFrame("snv"),
  holi_colours: gurungFrame("hol"),
  cranes_peonies: gurungFrame("crp"),
  cricket_green: gurungFrame("ckg"),
  doves_candles: gurungFrame("dvc"),
  hanukkah_lights: gurungFrame("hnk"),
  baby_moon: BabyMoon,
  birthday_cake: creamFrame("cak"),
  spring_garden: creamFrame("spg"),
  bougainvillea: creamFrame("bgv"),
  frangipani: creamFrame("frg"),
  tamang_lhosar: lhosarFrame("tmg"),
  tamu_lhosar: lhosarFrame("tmu"),
  gurung_lhosar: gurungFrame("gdn"),
  gurung_flags: gurungFrame("gfg"),
  champagne_fireworks: ChampagneFireworks,
  colour_fireworks: ColourFireworks,
  carved_window: CarvedWindow,
  christmas_presents: PineAndPresents,
  christmas_candles: BaublesAndCandles,
  ornate: Ornate,
  art_deco: ArtDeco,
  royal: Royal,
  khukuri: Khukuri,
  red_roses: RedRoses,
  watercolour_roses: WatercolourRoses,
  gold_crown: GoldCrown,
  golden_leaves: GoldenLeaves,
  christmas_greenery: () => <Frame file="christmas-greenery.svg" />,
  golden_roses: () => <Frame file="golden-roses.svg" />,
  ornate_flowers: () => <Frame file="ornate-flowers.svg" />,
  wedding_lines: () => <Frame file="wedding-lines.svg" />,
  imperial_gold: ImperialGold,
  garden_blooms: GardenBlooms,
  winter_poinsettia: WinterPoinsettia,
  lali_gurans: LaliGurans,
  gold_line_blooms: GoldLineBlooms,
  night_fireworks: NightFireworks,
  gold_branches: GoldBranches,
  laurel: Laurel,
  floral: Floral,
  vines: Vines,
  marigold: MarigoldGarland,
  dhaka: Dhaka,
  mandala: Mandala,
  balloons: Balloons,
  confetti: Confetti,
  bunting: Bunting,
  stars: Stars,
  sunburst: Sunburst,
  rainbow: Rainbow,
  stripes: Stripes,
  pitch: Pitch,
  football_ribbons: FootballRibbons,
  stadium_lights: StadiumLights,
  snowflakes: Snowflakes,
  fireworks: Fireworks,
  prayer_flags: PrayerFlags,
};

export default function BorderArt({ kind, className = "" }: { kind: string; className?: string }) {
  const draw = ART[kind as BorderKey];
  if (!draw || kind === "none") return null;
  return <span className={`ev-art ${className}`} aria-hidden="true">{draw()}</span>;
}
