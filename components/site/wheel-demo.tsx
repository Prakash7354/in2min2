"use client";

// The photo wheel on the website, turning with real-looking photos and a few
// guests' comments drifting over it, as on the day. A mix of events, upright
// and wide, as guests take them on their phones (owner, 21 Nov 2026: "show
// the real reflection, vertical and horizontal", not only weddings). Files in
// public/site, sources in docs/reference/site-images.md.

import { useEffect, useRef, useState } from "react";
import { CheerFloats, LiveOverlay } from "@/components/live/cheers";
import { PhotoWheel } from "@/components/photos/photo-wheel";
import type { Cheer, Float } from "@/lib/live";
import type { WallPhoto } from "@/lib/photos";
import { DEMO_PICS, demoPhoto } from "@/lib/tv-demo";

const PHOTOS: WallPhoto[] = DEMO_PICS.map((p, i) => demoPhoto(p, i)).map((p, i) => (i === 3 ? { ...p, fav: true } : p));
// The hero's TV wheel: one steady mix of real photos for every example (owner, 9 Dec 2026: the wheel changing with the
// example made the whole top shake), birthdays and weddings of every age and family, with a little venue atmosphere
// (Pexels, free to use; sources in docs/reference/site-images.md), and the website's own wedding photos. Every photo is different, none repeats. Their own
// sizes, separate from the TV demo's twelve pictures (those ids are fixed in the database, 0019). Alternating birthdays
// and weddings, upright and wide.
const HERO_MIX: [string, number, number][] = [
  ["bd-grandad-s", 675, 900], ["wd-forehead-kiss-s", 675, 900], ["w-mist-s", 480, 640], ["bd-family-baby-s", 675, 900], ["wd-cornfield-couple-s", 900, 682], ["bd-friends-hats-s", 748, 900],
  ["wd-embrace-black-s", 900, 600], ["w-heart-s", 480, 640], ["bd-gran65-s", 675, 900], ["wd-field-asian-s", 675, 900], ["show-bride-s", 900, 600], ["bd-sparkler-s", 900, 600], ["wd-wheat-embrace-s", 900, 600],
  ["bd-mixed-family-s", 675, 900], ["wd-asian-embrace-s", 900, 900], ["petals-s", 600, 393], ["bd-girl-garden-s", 675, 900], ["wd-aisle-guests-s", 675, 900], ["harisita-s", 600, 900], ["at-pink-room-s", 900, 600],
  ["bd-grandpa-cake-s", 675, 900], ["wd-confetti-walk-s", 900, 600], ["show-reception-s", 900, 506], ["bd-family-cake-s", 675, 900], ["wd-sofa-couple-s", 675, 900], ["at-balloon-party-s", 900, 600],
  ["pa-mother-baby-s", 900, 600], ["pa-girl-cake-s", 600, 900], ["pa-boy-one-s", 900, 600], ["pa-family-balloons-s", 600, 900],
];
const HERO_PHOTOS: WallPhoto[] = HERO_MIX.map(([id, w, h], i) => ({ id, w, h, by: null, at: "", loves: [18, 27, 12, 33, 9, 21, 14, 7, 16, 24][i % 10] }));
const CHEERS: Cheer[] = [
  { id: "c1", name: "Asha", body: "What a beautiful evening! 😍", emoji: null, at: "" },
  { id: "c2", name: "Hari", body: "Congratulations from all of us", emoji: "love", at: "" },
];

// tv: the TV's own layout (size "tv") filling a 16:9 box, for the "Try it on a TV" picture
// (components/site/try-tv.tsx). The box is sized by its parent; no comments or floating hearts.
// hero: the website's top picture: seen straight on (`level`), one steady mix of photos, and turning only while `motion` is true (in view).
export function WheelDemo({ vars, tv = false, hero = false, motion = true }: { vars: React.CSSProperties; tv?: boolean; hero?: boolean; motion?: boolean }) {
  // A few cheers float up every few seconds, as guests send them.
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setRound((r) => r + 1), 5200);
    return () => window.clearInterval(t);
  }, []);
  const floats: Float[] = (["love", "clap", "party", "love"] as const).map((emoji, i) => ({ key: `f${round}-${i}`, emoji }));
  if (hero) return <HeroWheel vars={vars} motion={motion} />;
  if (tv) {
    return (
      <div className="ev-frame s-tvframe">
        <div className="ev-root ev-tv" style={vars} data-motion="on" data-cheers="off">
          <PhotoWheel size="tv" eventId="site" photos={PHOTOS} stars={[PHOTOS[3].id]} arrivals={{ ids: [], n: 0 }} motion celebrate={false}
            sky="night" srcOf={(p) => `/site/${p.id}.jpg`} />
        </div>
      </div>
    );
  }
  return (
    <div className="ev-frame s-wheelframe">
      <div className="ev-root" style={vars} data-motion="on">
        <div className="ev-wheelHold">
          <PhotoWheel eventId="site" photos={PHOTOS} stars={[PHOTOS[3].id]} arrivals={{ ids: [], n: 0 }} motion celebrate={false}
            sky="night" srcOf={(p) => `/site/${p.id}.jpg`} />
          <LiveOverlay cheers={CHEERS} />
          <CheerFloats floats={floats} />
        </div>
      </div>
    </div>
  );
}

// The hero's wheel: a still picture of five photos is there from the first paint, and the turning wheel fades in
// over it once its first card is really in place (it needs the page's scripts and the photos first, which on a
// slow phone is several seconds). Nothing is ever an empty box (owner, 9 Dec 2026: "different things appear and
// disappear as it loads").
function HeroWheel({ vars, motion }: { vars: React.CSSProperties; motion: boolean }) {
  const photos = HERO_PHOTOS;
  const box = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    let raf = 0;
    const started = performance.now();
    const look = () => {
      const shown = [...(box.current?.querySelectorAll<HTMLElement>(".ev-wheelCard") ?? [])].some((c) => Number(c.style.opacity) > 0.9);
      if (shown || performance.now() - started > 8000) { setLive(true); return; }
      raf = requestAnimationFrame(look);
    };
    raf = requestAnimationFrame(look);
    return () => cancelAnimationFrame(raf);
  }, []);
  // left to right: the back-left, left, front, right and back-right cards, each smaller and dimmer farther round
  const spots = [
    { id: photos[3]?.id, x: 8, h: 44, o: 0.5 },
    { id: photos[1]?.id, x: 27, h: 58, o: 0.8 },
    { id: photos[2]?.id, x: 73, h: 58, o: 0.8 },
    { id: photos[4]?.id, x: 92, h: 44, o: 0.5 },
    { id: photos[0]?.id, x: 50, h: 76, o: 1 },
  ];
  return (
    <div className="ev-frame s-tvframe">
      <div className="s-herostill" data-live={live ? "" : undefined} aria-hidden="true">
        {spots.map((p, i) => p.id && (
          // eslint-disable-next-line @next/next/no-img-element -- a plain still picture, so it is there before any script runs
          <img key={p.id} src={`/site/${p.id}.jpg`} alt="" width={300} height={400} loading="eager" decoding="async" fetchPriority={i === 4 ? "high" : "auto"}
            style={{ left: `${p.x}%`, height: `${p.h}%`, opacity: p.o, zIndex: i === 4 ? 2 : 1 }} />
        ))}
      </div>
      <div ref={box} className="ev-root ev-tv s-tvlive" data-live={live ? "" : undefined} style={vars} data-motion="on" data-cheers="off">
        <PhotoWheel size="tv" level eventId="site" photos={photos} stars={[]} arrivals={{ ids: [], n: 0 }} motion={motion} celebrate={false}
          sky="night" srcOf={(p) => `/site/${p.id}.jpg`} />
      </div>
    </div>
  );
}
