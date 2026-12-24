"use client";

// Four parts, one after another: replies, the TV, the thank-you page, the end card.
// The recorder calls window.__play() (and window.__label() to draw the first part's
// line by itself: the envelope opening comes from an ordinary clip).

import { useEffect, useRef, useState } from "react";
import EventView, { eventVars, Signature } from "@/components/event/event-view";
import { DemoDashboard } from "@/components/site/demo-dashboard";
import { PhotoWheel } from "@/components/photos/photo-wheel";
import type { EventViewData } from "@/lib/event-view";
import type { Dash } from "@/lib/site-samples";

const LINES = [
  ["💌", "A beautiful invitation"],
  ["📋", "Every reply in one place"],
  ["📺", "Their photos on your TV"],
  ["🖼️", "Relive it afterwards"],
];
const PHOTOS = ["wd-confetti-walk-s", "wd-forehead-kiss-s", "wd-wheat-embrace-s", "wd-aisle-guests-s", "wd-cornfield-couple-s", "wd-asian-embrace-s",
  "wd-field-asian-s", "wd-sofa-couple-s", "wd-embrace-black-s", "show-bride-s", "w-heart-s", "show-reception-s"];
const LOVES = [34, 29, 26, 22, 19, 17, 15, 12, 11, 9, 8, 6];
// The TV shows the same wedding (owner, 21 Dec 2026): all upright, so faces are as big as the wheel allows.
const TV_PHOTOS = ["wd-forehead-kiss-s", "wd-confetti-walk-s", "wd-asian-embrace-s", "wd-field-asian-s", "wd-wheat-embrace-s", "wd-sofa-couple-s",
  "wd-aisle-guests-s", "w-heart-s", "wd-cornfield-couple-s", "w-mist-s"]
  .map((id, i) => ({ id, w: 675, h: 900, by: null, at: "", loves: LOVES[i] }));
const MS = [4600, 6000, 5000, 2800];   // replies, TV, thank-you, end

const Line = ({ i }: { i: number }) => <p className="wyg-line"><span>{LINES[i][0]}</span>{LINES[i][1]}</p>;

export function Reel({ data, dash }: { data: EventViewData; dash: Dash }) {
  const [part, setPart] = useState(0);   // 0 replies, 1 TV, 2 thank-you, 3 end
  const [label, setLabel] = useState(false);
  const [now, setNow] = useState(0);
  const dashBox = useRef<HTMLDivElement>(null);
  const thanks = useRef<HTMLDivElement>(null);
  const tvBox = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNow(Date.now()); // eslint-disable-line react-hooks/set-state-in-effect -- once, after mounting
    const w = window as unknown as { __play: () => Promise<void>; __label: () => void };
    w.__label = () => setLabel(true);
    // a slow, even scroll of one part's contents
    const glide = (el: HTMLElement | null, px: number, ms: number) =>
      el?.animate([{ transform: "translateY(0)" }, { transform: "translateY(0)", offset: 0.25 }, { transform: `translateY(${-px}px)` }], { duration: ms, fill: "forwards", easing: "ease-in-out" });
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    w.__play = async () => {
      glide(dashBox.current, 330, MS[0]); await wait(MS[0]);
      setPart(1); await wait(1700);
      // the camera moves in on the screen, so the faces can be seen
      const push = { duration: 1500, fill: "forwards", easing: "ease-in-out" } as const;
      under.current?.animate([{ opacity: 1 }, { opacity: 0 }], { ...push, duration: 700 });
      tvBox.current?.animate([{ top: "400px", transform: "translate(-50%,-50%) scale(0.5)" }, { top: "565px", transform: "translate(-50%,-50%) scale(1.34)" }], push);
      await wait(MS[1] - 1700);
      setPart(2); const grid = thanks.current?.querySelector(".ev-bestGrid");
      glide(thanks.current, grid ? grid.getBoundingClientRect().top - thanks.current!.getBoundingClientRect().top - 90 : 600, MS[2]); await wait(MS[2]);
      setPart(3); await wait(MS[3]);
    };
  }, []);

  if (label) return <div className="wyg-label"><Line i={0} /><style>{CSS}{`html,body{background:transparent!important}`}</style></div>;
  const vars = eventVars(data.palette, data.textStyle);
  return (
    <main className="s-site wyg">
      <style>{CSS}</style>
      <section data-on={part === 0 || undefined}>
        <Line i={1} />
        <div className="wyg-window"><div ref={dashBox}><DemoDashboard d={dash} days={187} /></div></div>
      </section>
      <section data-on={part === 1 || undefined} className="wyg-night">
        <Line i={2} />
        <div ref={tvBox} className="wyg-tv">
          <div className="s-tvscreen">
            <div className="ev-frame s-tvframe">
              <div className="ev-root ev-tv" style={vars} data-motion="on" data-cheers="off">
                <PhotoWheel size="tv" eventId="site" photos={TV_PHOTOS} stars={[]} arrivals={{ ids: [], n: 0 }} motion={part === 1} celebrate={false}
                  sky="night" srcOf={(p) => `/site/${p.id}.webp`} />
              </div>
            </div>
            <span className="s-tvurl">in2min2.com/<b>tv</b></span>
          </div>
          <div className="s-tvstand" />
        </div>
        <div ref={under} className="wyg-under">
          <p className="wyg-sub">Guests add them from their phones 📱</p>
          <div className="wyg-fan">
            {["wd-confetti-walk-s", "wd-forehead-kiss-s", "wd-aisle-guests-s"].map((p) => (
              // eslint-disable-next-line @next/next/no-img-element -- studio only
              <img key={p} src={`/site/${p}.webp`} alt="" />
            ))}
          </div>
        </div>
      </section>
      <section data-on={part === 2 || undefined}>
        <Line i={3} />
        <div className="wyg-window">
          <div ref={thanks}>
            {now ? (
              <EventView data={data} view="after" now={now} heading="h2" photos={<>
                <div className="ev-bestGrid">
                  {PHOTOS.map((p, i) => (
                    <span key={p} className="ev-bestSample">
                      {/* eslint-disable-next-line @next/next/no-img-element -- studio only */}
                      <img src={`/site/${p}.webp`} alt="" /><span>♡ {LOVES[i]}</span>
                    </span>
                  ))}
                </div>
                <Signature d={data} />
              </>} />
            ) : null}
          </div>
        </div>
      </section>
      <section data-on={part === 3 || undefined} className="wyg-end">
        {/* eslint-disable-next-line @next/next/no-img-element -- studio only */}
        <img src="/brand/in2min2-horizontal-light.svg" alt="in2min2" />
        <p>💌 📋 📺 🖼️</p>
        <h1>Come and explore</h1>
        <p className="wyg-web">in2min2.com</p>
      </section>
    </main>
  );
}

const CSS = `
nextjs-portal { display: none !important; }
.wyg { position: fixed; inset: 0; overflow: hidden; background: #fbf7ee; }
.wyg > section { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; opacity: 0; transition: opacity 0.5s ease; background: #fbf7ee; }
.wyg > section[data-on] { opacity: 1; z-index: 1; }
.wyg-line { flex: none; margin: 0; width: 100%; box-sizing: border-box; padding: 34px 18px 24px; background: #0f1b33; color: #fff8ea; text-align: center; font: 700 32px/1.25 var(--font-display, Georgia), Georgia, serif; border-bottom: 3px solid #c9a24b; position: relative; z-index: 3; }
.wyg-line span { display: block; font-size: 44px; margin-bottom: 8px; }
.wyg-window { flex: 1; width: 100%; overflow: hidden; }
.wyg > .wyg-night { background: radial-gradient(circle at 50% 45%, #2c3f6e, #070c1a 75%); }
.wyg-tv { position: absolute; left: 50%; top: 400px; width: 1032px; transform: translate(-50%,-50%) scale(0.5); will-change: transform; }
.wyg .wyg-tv .s-tvscreen { width: 100%; border-radius: 28px; box-shadow: 0 0 0 14px #0d0f14, 0 0 0 17px rgba(255,255,255,0.14), 0 80px 140px -68px rgba(0,0,0,0.95); }
.wyg .wyg-tv .s-tvurl { top: 16px; padding: 8px 24px; font-size: 24px; }
.wyg .wyg-tv .s-tvstand { height: 32px; margin-top: 16px; }
.wyg-under { position: absolute; left: 0; right: 0; top: 570px; display: flex; flex-direction: column; align-items: center; }
.wyg-fan { display: flex; justify-content: center; margin-top: 30px; }
.wyg-fan img { width: 150px; height: 190px; object-fit: cover; border: 5px solid #fff; border-radius: 10px; box-shadow: 0 14px 30px rgba(0,0,0,0.5); margin: 0 -6px; }
.wyg-fan img:nth-child(1) { transform: rotate(-7deg) translateY(12px); }
.wyg-fan img:nth-child(3) { transform: rotate(7deg) translateY(12px); }
.wyg-sub { color: #fff8ea; font-size: 25px; font-weight: 600; margin: 0 24px; text-align: center; }
.wyg > .wyg-end { justify-content: center; gap: 26px; text-align: center; color: #0f1b33; }
.wyg-end img { width: 420px; }
.wyg-end p { margin: 0; font-size: 34px; }
.wyg-end h1 { margin: 0; font: 700 46px/1.2 Georgia, serif; }
.wyg-end .wyg-web { background: #0f1b33; color: #fff8ea; border-radius: 999px; padding: 12px 34px; font-weight: 700; font-size: 30px; }
.wyg-label { position: fixed; top: 0; left: 0; right: 0; }
.wyg-label .wyg-line { padding: 22px 18px 16px; font-size: 28px; }
.wyg-label .wyg-line span { font-size: 34px; }
`;
