"use client";

// The photo wheel on the website, turning with real-looking photos and a few
// guests' comments drifting over it, as on the day. A mix of events, upright
// and wide, as guests take them on their phones (owner, 21 Nov 2026: "show
// the real reflection, vertical and horizontal", not only weddings). Files in
// public/site, sources in docs/reference/site-images.md.

import { useEffect, useState } from "react";
import { CheerFloats, LiveOverlay } from "@/components/live/cheers";
import { PhotoWheel } from "@/components/photos/photo-wheel";
import type { Cheer, Float } from "@/lib/live";
import type { WallPhoto } from "@/lib/photos";
import { DEMO_PICS, demoPhoto } from "@/lib/tv-demo";

const PHOTOS: WallPhoto[] = DEMO_PICS.map((p, i) => demoPhoto(p, i)).map((p, i) => (i === 3 ? { ...p, fav: true } : p));
// The hero's wheel leads with the upright photos (owner, 9 Dec 2026); wide ones are mixed in.
const HERO_ORDER = ["harisita-s", "party-s", "w-cake-s", "w-mist-s", "w-heart-s", "w-ceremony-s", "birthday-s", "lhosar-s", "christmas-s", "reunion-s"];
const HERO_PHOTOS: WallPhoto[] = HERO_ORDER.map((id) => PHOTOS.find((p) => p.id === id)).filter((p): p is WallPhoto => !!p).map((p) => ({ ...p, fav: false }));
const CHEERS: Cheer[] = [
  { id: "c1", name: "Asha", body: "What a beautiful evening! 😍", emoji: null, at: "" },
  { id: "c2", name: "Hari", body: "Congratulations from all of us", emoji: "love", at: "" },
];

// tv: the TV's own layout (size "tv") filling a 16:9 box, for the "Try it on a TV" picture
// (components/site/try-tv.tsx). The box is sized by its parent; no comments or floating hearts.
// hero: the website's top picture: seen straight on (`level`), upright photos first, and turning only while `motion` is true (in view).
export function WheelDemo({ vars, tv = false, hero = false, motion = true }: { vars: React.CSSProperties; tv?: boolean; hero?: boolean; motion?: boolean }) {
  // A few cheers float up every few seconds, as guests send them.
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setRound((r) => r + 1), 5200);
    return () => window.clearInterval(t);
  }, []);
  const floats: Float[] = (["love", "clap", "party", "love"] as const).map((emoji, i) => ({ key: `f${round}-${i}`, emoji }));
  if (hero) {
    return (
      <div className="ev-frame s-tvframe">
        <div className="ev-root ev-tv" style={vars} data-motion="on" data-cheers="off">
          <PhotoWheel size="tv" level eventId="site" photos={HERO_PHOTOS} stars={[]} arrivals={{ ids: [], n: 0 }} motion={motion} celebrate={false}
            sky="night" srcOf={(p) => `/site/${p.id}.jpg`} />
        </div>
      </div>
    );
  }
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
