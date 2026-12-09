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
// The hero's wheel leads with the upright photos (owner, 9 Dec 2026), and shows
// the photos that suit the example beside it (stage 2). Interim: only the
// pictures we already have; new real or drawn ones come later.
const HERO_SETS: Record<string, string[]> = {
  birthday: [],   // real birthday photos: BIRTHDAY below
  pasni: ["w-cake-s", "jeena-s", "harisita-s", "party-s", "birthday-s", "w-heart-s", "w-ceremony-s", "christmas-s"],
  wedding: ["harisita-s", "w-heart-s", "w-mist-s", "w-ceremony-s", "party-s", "christmas-s", "birthday-s", "newyear-s"],
  lhosar: ["harisita-s", "lhosar-s", "party-s", "w-cake-s", "jeena-s", "birthday-s", "christmas-s", "reunion-s"],
  anniversary: ["harisita-s", "w-heart-s", "w-mist-s", "party-s", "w-ceremony-s", "christmas-s", "birthday-s", "newyear-s"],
  reunion: ["party-s", "reunion-s", "w-cake-s", "christmas-s", "birthday-s", "newyear-s", "harisita-s", "lhosar-s"],
};
// Real birthday photos for the hero (Pexels, free to use; sources in docs/reference/site-images.md), a mix of ages and
// families as in the UK (owner, 9 Dec 2026). Their own sizes, so they are separate from the TV demo's twelve pictures
// (those ids are fixed in the database, 0019). Upright first.
const BIRTHDAY: [string, number, number][] = [
  ["bd-grandad-s", 675, 900], ["bd-family-baby-s", 675, 900], ["bd-friends-hats-s", 748, 900], ["bd-gran65-s", 675, 900], ["bd-sparkler-s", 900, 600],
  ["bd-mixed-family-s", 675, 900], ["bd-girl-garden-s", 675, 900], ["bd-grandpa-cake-s", 675, 900], ["bd-friends-laugh-s", 900, 600], ["bd-family-cake-s", 675, 900],
];
const BIRTHDAY_PHOTOS: WallPhoto[] = BIRTHDAY.map(([id, w, h], i) => ({ id, w, h, by: null, at: "", loves: [18, 27, 12, 33, 9, 21, 14, 7, 16, 24][i] }));
const heroPhotos = (kind: string): WallPhoto[] => !HERO_SETS[kind]?.length ? BIRTHDAY_PHOTOS : HERO_SETS[kind]
  .map((id) => PHOTOS.find((p) => p.id === id)).filter((p): p is WallPhoto => !!p).map((p) => ({ ...p, fav: false }));
const CHEERS: Cheer[] = [
  { id: "c1", name: "Asha", body: "What a beautiful evening! 😍", emoji: null, at: "" },
  { id: "c2", name: "Hari", body: "Congratulations from all of us", emoji: "love", at: "" },
];

// tv: the TV's own layout (size "tv") filling a 16:9 box, for the "Try it on a TV" picture
// (components/site/try-tv.tsx). The box is sized by its parent; no comments or floating hearts.
// hero: the website's top picture: seen straight on (`level`), upright photos first, the set following `kind`, and turning only while `motion` is true (in view).
export function WheelDemo({ vars, tv = false, hero = false, kind = "birthday", motion = true }: { vars: React.CSSProperties; tv?: boolean; hero?: boolean; kind?: string; motion?: boolean }) {
  // A few cheers float up every few seconds, as guests send them.
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setRound((r) => r + 1), 5200);
    return () => window.clearInterval(t);
  }, []);
  const floats: Float[] = (["love", "clap", "party", "love"] as const).map((emoji, i) => ({ key: `f${round}-${i}`, emoji }));
  if (hero) return <HeroWheel vars={vars} kind={kind} motion={motion} />;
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
function HeroWheel({ vars, kind, motion }: { vars: React.CSSProperties; kind: string; motion: boolean }) {
  const photos = heroPhotos(kind);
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
      <div className="s-tvposter" data-live={live ? "" : undefined} aria-hidden="true">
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
