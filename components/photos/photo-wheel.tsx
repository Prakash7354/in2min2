"use client";

// The photo wheel at the top of the gallery (owner's idea, 15 Nov 2026):
// guests' photos float on a ring in a night sky, turning slowly clockwise,
// like the cards in a phone-gallery advert but out in space. The front photo
// swells a little; the ones at the sides lean away and rise along the arc.
// Every card takes its own photo's shape (owner, 28 Nov 2026): portrait photos
// stand upright, landscape photos lie wide, the longer side the same on both,
// so nothing is cut off and there are no gaps above or below.
//
// - With more photos than places on the ring, each card takes the next photo
//   as it passes round the back, so every photo comes round in turn; every
//   third time it brings back one of the "stars" (the hosts' favourites and
//   the most-loved photos, 0008).
// - A new photo jumps in next, with "New" and a small burst of confetti in
//   the event's colours (not for memorials).
// - Love counts on the cards; the heart under the wheel loves the front photo.
// - Swipe to spin it; tap a photo to see it large.
// - Phones set to reduce motion, and hosts who switch movement off, get a
//   still wheel that can still be swiped.
// - size "tv": the same wheel filling a TV (the TV wheel, /tv?style=wheel); the
//   cards grow with the screen and the ring spreads across its width.
// - level (website hero, owner's choice "A", 9 Dec 2026): seen straight on, not
//   from above. Every card keeps facing the viewer as it travels round (no
//   turning, no rising, so nothing curves); cards farther round are smaller and
//   dimmer and slide behind the front ones, and the back half is never seen.
//   The cards are taller because nothing is tilted. Used on the TV size only.
// Moves by writing styles straight to the cards each frame (no React
// re-render), so it stays smooth on older phones.

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Sky } from "@/lib/catalog";
import { fromLine, photoUrl, shapeOf, type WallPhoto } from "@/lib/photos";

const SLOTS = 10;
const STEP = (Math.PI * 2) / SLOTS;
const SECONDS_PER_PHOTO = 3.6;
const SLIDE = 0.2;                          // the fastest a card slides to a new place, in radians a second
const MIN_GAP = 0.2;                        // the least gap between two cards, as a share of an average card's width
const s = (k: string) => `ev-${k}`;

type Props = {
  eventId: string;
  photos: WallPhoto[];                        // favourites and most-loved first
  stars: string[];                            // brought round more often
  arrivals: { ids: string[]; n: number };     // new photos since the last look
  onOpen?: (id: string) => void;
  onLove?: (id: string) => void;
  motion: boolean;
  celebrate: boolean;
  size?: "page" | "tv";
  sky?: Sky;                                  // the sky behind it (0009)
  srcOf?: (p: WallPhoto) => string;           // where each picture comes from (the style page uses samples)
  level?: boolean;                            // seen straight on, cards always facing us (the website's hero)
};

const fill = (list: WallPhoto[]) => Array.from({ length: SLOTS }, (_, i) => list[i % list.length]?.id ?? "");

export function PhotoWheel({ eventId, photos, stars, arrivals, onOpen, onLove, motion, celebrate, size = "page", sky = "night", srcOf, level = false }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const shades = useRef<(HTMLSpanElement | null)[]>([]);
  const [slots, setSlots] = useState<string[]>(() => fill(photos));
  const slotsNow = useRef(slots);   // what is on the wheel now, so a swapped-in photo is never one already showing
  useEffect(() => { slotsNow.current = slots; }, [slots]);
  const [front, setFront] = useState(0);
  const [fresh, setFresh] = useState<string[]>([]);
  const [bursts, setBursts] = useState<number[]>([]);
  const list = useRef(photos);
  const starList = useRef(stars);
  const st = useRef({
    angle: 0, vel: 0, last: 0, front: 0, pointer: SLOTS, swaps: 0, starPointer: 0,
    queue: [] as string[], swapped: new Array<boolean>(SLOTS).fill(false),
    drag: null as null | { x: number; angle: number; lastX: number; lastT: number; moved: number },
  });
  const tv = size === "tv";

  useEffect(() => { list.current = photos; starList.current = stars; }, [photos, stars]);

  // A card at the back takes the next photo: new ones first, then every third
  // time a star, otherwise round the whole list.
  const swapAt = (i: number) => {
    const g = st.current;
    const all = list.current;
    const starIds = starList.current;
    g.swaps++;
    let next = g.queue.shift();
    if (!next && starIds.length && g.swaps % 3 === 0) {
      const star = starIds[g.starPointer++ % starIds.length];
      if (star && !slotsNow.current.includes(star)) next = star;   // a favourite comes round more often, but never twice at once
    }
    if (!next && all.length > SLOTS) {
      // the next one in turn that is not already on the wheel (so nothing shows twice)
      for (let tries = 0; tries < all.length; tries++) {
        const id = all[g.pointer++ % all.length]?.id;
        if (id && !slotsNow.current.includes(id)) { next = id; break; }
      }
    }
    if (next) setSlots((prev) => prev.map((id, j) => (j === i ? next : id)));
  };

  // The ring's size. On a phone it follows the page width, as before. On a
  // TV the cards are as big as the space allows (the space left by the
  // comments), and the ring is always about twice a card's width, so there's
  // the same clear sky between photos as on a phone, and they never touch
  // (owner, 16 Nov 2026). The depth follows the ring, so it looks the same.
  const sized = useRef({ w: 0, h: 0, R: 0 });
  const ring = useCallback(() => {
    const el = stage.current;
    const W = el?.clientWidth ?? 360;
    if (!tv) return Math.min(W * 0.66, 520);
    const H = el?.clientHeight ?? 600;
    const z = sized.current;
    if (el && (z.w !== W || z.h !== H)) {
      // Wide screen: as tall as the height allows, with the ring spread across the
      // width. Upright screen: as wide as the width allows, neighbours peeking in
      // at the edges (owner, 29 Nov 2026: the cards sat small in the middle).
      const upright = W < H;
      // Level: nothing is tilted, so the cards use the screen's height and the ring is a little wider.
      const cw = Math.max(80, level ? Math.min(W * 0.27, H * 0.5) : upright ? Math.min(W * 0.37, H * 0.3) : Math.min(W * 0.25, H * 0.44));
      z.w = W; z.h = H; z.R = cw * (level ? 1.7 : upright ? 1.9 : 2);
      el.style.setProperty("--tvcw", `${cw.toFixed(0)}px`);
      el.style.perspective = level ? "none" : `${(z.R * 5.6).toFixed(0)}px`;
    }
    return z.R || Math.min(W * 0.32, 900);
  }, [tv, level]);

  // Where each card sits round the ring. Cards are different widths (a wide
  // landscape photo, a narrow portrait one), so equal angles left big gaps next
  // to narrow cards and overlaps next to wide ones. Instead each card takes the
  // room it needs and the same small gap goes between every pair (owner,
  // 29 Nov 2026). The widths are measured when a photo changes or the screen
  // resizes; the cards then glide to their new places, so a swap at the back
  // never makes the ones in front jump. The ring grows a little if the cards
  // wouldn't otherwise fit without touching.
  const geo = useRef({ R: 0, Rt: 0, off: Array.from({ length: SLOTS }, (_, i) => i * STEP), to: Array.from({ length: SLOTS }, (_, i) => i * STEP), ready: false });
  const arrange = useCallback(() => {
    const base = ring();
    const ws = cards.current.map((el) => el?.offsetWidth ?? 0);
    if (ws.length < SLOTS || ws.some((w) => !w)) return;
    const sum = ws.reduce((a, b) => a + b, 0);
    const R = Math.max(base, (sum + SLOTS * (sum / SLOTS) * MIN_GAP) / (Math.PI * 2));
    const gap = (Math.PI * 2 * R - sum) / SLOTS;
    const g = geo.current;
    // Work out from the card at the very back (nobody can see it), which keeps
    // its place, so a changed width there moves the cards in front as little as
    // possible: forward round to the antipode, and backward round to it.
    const turn = st.current.angle;
    let back = 0;
    for (let i = 1; i < SLOTS; i++) if (Math.cos(turn + g.off[i]) < Math.cos(turn + g.off[back])) back = i;
    const to = new Array<number>(SLOTS).fill(0);
    to[back] = g.off[back];
    const step = (a: number, b: number) => (ws[a] / 2 + gap + ws[b] / 2) / R;
    for (let k = 1; k <= 4; k++) { const j = (back + k) % SLOTS, p = (back + k - 1) % SLOTS; to[j] = to[p] + step(p, j); }
    for (let k = 1; k <= 5; k++) { const j = (back - k + SLOTS) % SLOTS, n = (back - k + 1 + SLOTS) % SLOTS; to[j] = to[n] - step(j, n); }
    // an angle and the same angle a whole turn later are the same place: take the near one
    for (let i = 0; i < SLOTS; i++) to[i] += Math.PI * 2 * Math.round((g.off[i] - to[i]) / (Math.PI * 2));
    g.to = to;
    g.Rt = R;
    if (!g.ready) { g.off = to.slice(); g.R = R; g.ready = true; }
  }, [ring]);
  const radius = () => geo.current.R || ring();

  useEffect(() => { arrange(); }, [slots, photos, arrange]);
  useEffect(() => {
    const el = stage.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => arrange());
    ro.observe(el);
    return () => ro.disconnect();
  }, [arrange]);

  // New photos: straight into the hidden card that comes round next.
  useEffect(() => {
    if (!arrivals.ids.length) return;
    const g = st.current;
    let next = -1, best = Infinity;
    for (let i = 0; i < SLOTS; i++) {
      const th = (((g.angle + geo.current.off[i]) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      if (th > 1.85 && th < Math.PI && th < best) { best = th; next = i; }
    }
    const [first, ...rest] = arrivals.ids;
    g.queue.unshift(...rest);
    if (next >= 0) {
      g.swapped[next] = true;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- a new photo just arrived from the server
      setSlots((prev) => prev.map((id, j) => (j === next ? first : id)));
    } else g.queue.unshift(first);
    setFresh((f) => [...arrivals.ids, ...f].slice(0, 12));
    if (celebrate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const k = arrivals.n;
      setBursts((b) => [...b, k]);
      window.setTimeout(() => setBursts((b) => b.filter((x) => x !== k)), 1800);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per batch of arrivals
  }, [arrivals.n]);

  useEffect(() => {
    let raf = 0;
    const still = !motion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = STEP / SECONDS_PER_PHOTO;
    const tick = (t: number) => {
      const g = st.current;
      const dt = g.last ? Math.min(0.05, (t - g.last) / 1000) : 0;
      g.last = t;
      if (!g.drag) {
        if (Math.abs(g.vel) > 0.02) { g.angle += g.vel * dt; g.vel *= Math.pow(0.05, dt); }
        else if (!still && document.visibilityState === "visible") g.angle -= speed * dt;   // clockwise, seen from above
      }
      ring();
      const gm = geo.current;
      const glide = 1 - Math.pow(0.002, dt);                 // about a third of a second
      const most = SLIDE * dt;                               // and never faster than this, so nothing ever jumps
      if (gm.R) gm.R += Math.max(-most * 400, Math.min(most * 400, (gm.Rt - gm.R) * glide));   // the ring's size glides too
      const R = gm.R || ring();
      let bestCos = -2, bestI = g.front;
      for (let i = 0; i < SLOTS; i++) {
        const el = cards.current[i];
        if (!el) continue;
        gm.off[i] += Math.max(-most, Math.min(most, (gm.to[i] - gm.off[i]) * glide));
        const th = g.angle + gm.off[i];
        const c = Math.cos(th);
        if (level) {
          // Straight on: slide along, shrink with distance, front a touch lower; never turn.
          const pop = Math.pow(Math.max(0, c), 12) * 0.06;
          const depth = 0.62 + 0.38 * (1 + c) / 2;
          el.style.transform = `translate3d(${(Math.sin(th) * R).toFixed(1)}px,${(c * R * 0.03).toFixed(1)}px,0) scale(${(depth + pop).toFixed(3)})`;
        } else {
          const pop = Math.pow(Math.max(0, c), 12) * 0.16;   // swells as it reaches the middle
          const rise = (1 - c) * R * 0.14;                    // the ring is seen from a little above, like an orbit
          el.style.transform = `translate3d(${(Math.sin(th) * R).toFixed(1)}px,${(-rise).toFixed(1)}px,${((c - 1) * R).toFixed(1)}px) rotateY(${((th * 180) / Math.PI).toFixed(2)}deg) scale(${(1 + pop).toFixed(3)})`;
        }
        el.style.zIndex = String(Math.round((c + 1) * 100));
        el.style.opacity = c < -0.3 ? "0" : Math.min(1, (c + 0.3) * 2.2).toFixed(2);
        const shade = shades.current[i];
        if (shade) shade.style.opacity = (0.55 * (1 - Math.max(0, c))).toFixed(2);
        if (c > bestCos) { bestCos = c; bestI = i; }
        if (c < -0.92 && !g.swapped[i]) { g.swapped[i] = true; swapAt(i); }
        if (c > 0) g.swapped[i] = false;
      }
      if (bestI !== g.front) { g.front = bestI; setFront(bestI); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [motion, tv, ring, level]);

  // Swipe to spin; a tap opens the photo.
  const down = (e: PointerEvent) => {
    const g = st.current;
    g.drag = { x: e.clientX, angle: g.angle, lastX: e.clientX, lastT: e.timeStamp, moved: 0 };
    g.vel = 0;
  };
  const move = (e: PointerEvent) => {
    const g = st.current;
    if (!g.drag) return;
    const R = radius();
    const dx = e.clientX - g.drag.x;
    g.drag.moved = Math.max(g.drag.moved, Math.abs(dx));
    if (g.drag.moved > 6) stage.current?.setPointerCapture?.(e.pointerId);
    g.angle = g.drag.angle + dx / R;
    const dt = Math.max(1, e.timeStamp - g.drag.lastT) / 1000;
    g.vel = (e.clientX - g.drag.lastX) / R / dt;
    g.drag.lastX = e.clientX;
    g.drag.lastT = e.timeStamp;
  };
  const up = (e: PointerEvent) => {
    const g = st.current;
    const d = g.drag;
    g.drag = null;
    if (d && d.moved <= 6) {
      const card = (e.target as HTMLElement).closest<HTMLElement>("[data-slot]");
      const id = card ? slots[Number(card.dataset.slot)] : slots[g.front];
      if (id) onOpen?.(id);
      g.vel = 0;
    }
  };

  const byId = new Map(photos.map((p) => [p.id, p]));
  const top = photos.reduce<WallPhoto | null>((b, p) => ((p.loves ?? 0) > (b?.loves ?? 0) ? p : b), null);
  const frontPhoto = byId.get(slots[front]);
  return (
    <div className={`${s("wheelWrap")} ${s("sky")}`} data-size={size} data-sky={sky}>
      <div ref={stage} className={s("wheel")} aria-hidden="true" onPointerDown={down} onPointerMove={move} onPointerUp={up}
        onPointerCancel={() => { st.current.drag = null; }}>
        {slots.map((id, i) => {
          const p = byId.get(id);
          const src = p ? (srcOf ? srcOf(p) : photoUrl(eventId, p.id, tv ? "p" : "t")) : "";   // a TV is big: use the 1600 px photo, not the thumbnail
          const badge = !p ? null : fresh.includes(p.id) ? "New" : p.fav ? "Host’s pick" : top && top.id === p.id ? "Most loved" : null;
          return (
            <div key={i} data-slot={i} ref={(el) => { cards.current[i] = el; }} className={s("wheelCard")} style={{ "--ar": p ? shapeOf(p).toFixed(3) : "0.75" } as CSSProperties}>
              {src && (
                // eslint-disable-next-line @next/next/no-img-element -- R2 photo
                <img src={src} alt="" className={s("wheelImg")} draggable={false} loading="lazy" decoding="async" />
              )}
              {badge && <span className={s("wheelBadge")} data-kind={badge === "New" ? "new" : "star"}>{badge}</span>}
              {!!p?.loves && <span className={s("wheelLoves")}><span className={s("heartMark")} aria-hidden="true">❤️</span>{p.loves}</span>}
              <span ref={(el) => { shades.current[i] = el; }} className={s("wheelShade")} />
            </div>
          );
        })}
        {bursts.map((k) => <Burst key={k} />)}
      </div>
      <div className={s("wheelCaption")}>
        <span>{frontPhoto?.pg ? `Photo: ${frontPhoto.pg}` : frontPhoto?.by ? fromLine(frontPhoto.by) : "\u00a0"}</span>
        {frontPhoto && onLove && (
          <button type="button" className={s("loveBtn")} data-on={frontPhoto.mine ? "" : undefined} aria-pressed={!!frontPhoto.mine}
            aria-label={`${frontPhoto.mine ? "Take back your love for" : "Love"} this photo${frontPhoto.loves ? `, ${frontPhoto.loves} loves` : ""}`}
            onClick={() => onLove(frontPhoto.id)}>
            <span aria-hidden="true">{frontPhoto.mine ? "❤️" : "♡"}</span> {frontPhoto.mine ? "Loved" : "Love"}{frontPhoto.loves ? ` · ${frontPhoto.loves}` : ""}
          </button>
        )}
        {frontPhoto && !onLove && !!frontPhoto.loves && <span>❤️ {frontPhoto.loves}</span>}
      </div>
    </div>
  );
}

// A small burst of confetti in the event's colours, from the middle of the wheel.
function Burst() {
  return (
    <div className={s("burst")}>
      {Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * Math.PI * 2 + (i % 3) * 0.2;
        const r = 38 + ((i * 37) % 30);
        return (
          <i key={i} style={{
            "--dx": `${(Math.cos(a) * r).toFixed(1)}cqi`, "--dy": `${(Math.sin(a) * r * 0.8 - 6).toFixed(1)}cqi`,
            "--rot": `${(i * 47) % 360}deg`, background: `var(--ev-c${(i % 6) + 1})`, animationDelay: `${(i % 5) * 0.03}s`,
          } as CSSProperties} />
        );
      })}
    </div>
  );
}
