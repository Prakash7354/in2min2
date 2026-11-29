"use client";

// The demo TV (in2min2.com/tv, then the code `demo`; lib/tv-demo.ts): the
// photo wheel on a full screen with the sample pictures turning. A phone that
// opens in2min2.com/e/demo (or scans the QR code) taps a sample picture and it
// arrives here next, with confetti, within a few seconds. Same wheel, QR card
// and Full screen button as a real event's TV page (components/photos/tv-wheel.tsx).

import { useCallback, useEffect, useRef, useState } from "react";
import { QrCode } from "@/components/qr-code";
import { eventVars } from "@/components/event/event-view";
import { eventFontVariables } from "@/components/event/fonts";
import { PhotoWheel } from "@/components/photos/photo-wheel";
import { paletteFor, textStyle } from "@/lib/catalog";
import type { WallPhoto } from "@/lib/photos";
import { DEMO_CODE, DEMO_PICS, DEMO_START, demoPhoto, demoSrc, listDemoPicks, type DemoPick } from "@/lib/tv-demo";

const palette = paletteFor("midnight_gold");
const vars = eventVars(palette, "classic");
const display = textStyle("classic").display;
const START = DEMO_START.map((p, i) => demoPhoto(p, i));

function fromPick(k: DemoPick): WallPhoto {
  const i = Math.max(0, DEMO_PICS.findIndex((p) => p[0] === k.scene));
  return { ...demoPhoto(DEMO_PICS[i], i), id: `${k.scene}~${k.id}` };
}

export function TvDemo({ origin }: { origin: string }) {
  const host = origin.replace(/^https?:\/\//, "");
  const joinUrl = `${origin}/e/${DEMO_CODE}`;
  const [sent, setSent] = useState<WallPhoto[]>([]);
  const [arrivals, setArrivals] = useState<{ ids: string[]; n: number }>({ ids: [], n: 0 });
  const [full, setFull] = useState(false);
  const [idle, setIdle] = useState(false);
  const known = useRef<Set<string> | null>(null);

  const check = useCallback(async () => {
    const list = await listDemoPicks();
    if (!list) return;
    const photos = list.map(fromPick);
    const ids = photos.map((p) => p.id);
    if (!known.current) known.current = new Set(ids);
    else {
      const added = ids.filter((id) => !known.current!.has(id));
      added.forEach((id) => known.current!.add(id));
      if (added.length) setArrivals((a) => ({ ids: added, n: a.n + 1 }));
    }
    setSent(photos);
  }, []);

  useEffect(() => {
    const first = window.setTimeout(() => void check(), 0);
    const poll = window.setInterval(() => void check(), 3_000);
    return () => { window.clearTimeout(first); window.clearInterval(poll); };
  }, [check]);

  // Keep the screen awake, and hide the pointer and button when nobody's touching.
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
    const wake = () => { if (document.visibilityState === "visible") nav.wakeLock?.request("screen").then((l) => { lock = l; }).catch(() => {}); };
    wake();
    document.addEventListener("visibilitychange", wake);
    let t = window.setTimeout(() => setIdle(true), 4000);
    const stir = () => { setIdle(false); window.clearTimeout(t); t = window.setTimeout(() => setIdle(true), 4000); };
    window.addEventListener("pointermove", stir);
    const fs = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", fs);
    return () => {
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pointermove", stir);
      document.removeEventListener("fullscreenchange", fs);
      window.clearTimeout(t);
      void lock?.release().catch(() => {});
    };
  }, []);

  const photos = [...sent, ...START];
  return (
    <main className={`${eventFontVariables} ev-frame fixed inset-0`} style={{ cursor: idle ? "none" : "auto" }}>
      <div className="ev-root ev-tv" style={vars} data-motion="on" data-cheers="off">
        <PhotoWheel size="tv" eventId="demo" photos={photos} stars={[START[3].id]} arrivals={arrivals} motion celebrate sky="night" srcOf={demoSrc} />
        <p className="ev-tvTitle" style={{ fontFamily: display }}>in2min2 · Try it</p>
        {!sent.length && (
          <div className="ev-tvNotice" role="status"><span>Open <b>{host}/e/{DEMO_CODE}</b> on your phone and tap a picture</span></div>
        )}
        <div className="ev-tvCorner">
          <div className="ev-tvQr" style={{ background: "var(--ev-main)", color: "var(--ev-on-main)" }}>
            <div className="ev-tvQrCode"><QrCode text={joinUrl} className="block w-full" label="Scan to send a picture" /></div>
            <p className="ev-tvQrTitle">Send a picture</p>
            <p className="ev-tvQrLine">or go to {host}/e/{DEMO_CODE}</p>
          </div>
        </div>
        {!full && (
          <button type="button" onClick={() => void document.documentElement.requestFullscreen?.().catch(() => {})}
            className={`ev-tvFull ${idle ? "opacity-0" : "opacity-100"}`}>
            Full screen
          </button>
        )}
      </div>
    </main>
  );
}
