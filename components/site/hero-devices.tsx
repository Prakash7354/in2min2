"use client";

// The top of the website (owner, 22 Nov 2026; remade 9 Dec 2026): the words on
// the left, and on the right the TV photo wheel biggest at the back with the
// host's Replies (tablet) and the invitation (phone) standing in front of it.
// On phones (owner, 10 Dec 2026) nothing overlaps: TV, invitation, then Replies.
// The tablet and phone change together through six events every few seconds;
// the buttons under the words choose one by hand. Still (no changing, no
// turning) when the phone asks for less motion or the hero is off screen.
// The invitation is the short card, so it fits the phone whole (.s-herophone).

import { PhoneChrome } from "@/components/site/phone-chrome";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import EventView from "@/components/event/event-view";
import { GuestDemoButton } from "@/components/site/guest-demo";
import { WheelDemo } from "@/components/site/wheel-demo";
import { DemoDashboard } from "@/components/site/demo-dashboard";
import { daysUntil } from "@/lib/event-view";
import type { Lang } from "@/lib/i18n/locales";
import { fill, sharedWords } from "@/lib/i18n/shared";
import { kindName } from "@/lib/i18n/site";
import type { HeroShow } from "@/lib/site-samples";

// The examples change slowly (8 s), and only for one full round: after the sixth the top of the page settles on the first example
// and stays still, so it never keeps moving while someone reads (owner, 9 Dec 2026). Tapping a button still chooses one.
const EVERY = 8000;

export function HeroDevices({ shows, now, tvVars, lang = "en", children }: { shows: HeroShow[]; now: number; tvVars: React.CSSProperties; lang?: Lang; children: React.ReactNode }) {
  const w = sharedWords(lang).hero;
  const labelOf = (s: HeroShow) => (lang === "en" ? s.label : kindName(s.key, lang));
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  // The wheel (and the changing examples) only move while the hero is on screen.
  const stage = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    const el = stage.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (held || !seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let steps = 0;
    const t = window.setInterval(() => {
      steps += 1;
      setAt((i) => (i + 1) % shows.length);
      if (steps >= shows.length) window.clearInterval(t);
    }, EVERY);
    return () => window.clearInterval(t);
  }, [held, seen, shows.length]);
  // Only the card on show, the next one and the one just left are drawn: each brings its own big border art, so drawing all six at
  // once cost about 1.5 MB on a phone (30 Dec 2026).
  const drawn = (i: number) => i === at || i === (at + 1) % shows.length || i === at - 1;
  const pos = (i: number) => (i === at ? "on" : i === (at - 1 + shows.length) % shows.length ? "gone" : "next");
  return (
    <div className="s-wrap s-herogrid">
      <div className="s-herotext">
        {children}
        <div className="s-devdots" role="group" aria-label={w.examples}>
          {shows.map((s, i) => (
            <button key={s.key} type="button" aria-label={fill(w.example, { name: labelOf(s) })} aria-pressed={i === at} data-on={i === at ? "" : undefined}
              onClick={() => { setAt(i); setHeld(true); }}>
              <span>{labelOf(s)}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="s-heroart">
        <div ref={stage} className="s-stagewrap">
          <div className="s-stage" aria-hidden="true">
            {/* The TV, biggest, at the back (owner, 9 Dec 2026). The tablet and phone sit together below it, at different angles. */}
            <div className="s-herotv">
              <div className="s-tvscreen s-herotvscreen">
                <WheelDemo vars={tvVars} hero motion={seen} />
                <span className="s-tvurl">in2min2.com/tv <b>demo</b></span>
              </div>
              <div className="s-tvstand" />
            </div>
            <div className="s-tablet s-herotab">
              <div className="s-tabscreen">
                {shows.map((s, i) => <div key={s.key} className="s-slide" data-pos={pos(i)}><DashScroll><DemoDashboard d={s.dash} days={s.card.date ? daysUntil(s.card.date, s.card.timezone, now) : null} /></DashScroll></div>)}
              </div>
              <PhoneChrome tablet dark={false} time="9:41" battery={100} />
            </div>
            <div className="s-phone s-herophone">
              <div className="s-phonescreen s-phonefit">
                {shows.map((s, i) => (
                  <div key={s.key} className="s-slide" data-pos={pos(i)} style={{ background: s.card.palette.bg }}>
                    {drawn(i) && <Fit><EventView data={s.card} view="card" now={now} thumb /></Fit>}
                  </div>
                ))}
                {/* the invitation here is the short card: the message, the second language and the reply-by line are left for the full page (CSS: .s-herophone) */}
              </div>
              <PhoneChrome bg={shows[at].card.palette.bg} battery={85} />
            </div>
          </div>
          {/* Opening the invitation as a guest: tap the phone, or the button under it. It holds the examples still, so the invitation doesn't change underneath. */}
          <div className="s-heroopen" onClickCapture={() => setHeld(true)}>
            <GuestDemoButton data={shows[at].full} title={shows[at].full.copy.card_headline || shows[at].full.title} className="s-phonetap" lang={lang} label={w.openAsGuest}>
              <span className="s-tapring" aria-hidden="true" />
            </GuestDemoButton>
            <GuestDemoButton data={shows[at].full} title={shows[at].full.copy.card_headline || shows[at].full.title} className="s-devopen s-devopen-under" lang={lang}>
              <span aria-hidden="true">▶</span> {w.open}
            </GuestDemoButton>
          </div>
        </div>
      </div>
    </div>
  );
}

// The host's Replies slowly scrolls up while its example is showing, so the replies underneath show too (owner, 9 Dec 2026).
function DashScroll({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [by, setBy] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    const screen = el?.parentElement;
    if (!el || !screen) return;
    const measure = () => setBy(Math.max(0, el.offsetHeight - screen.clientHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el); ro.observe(screen);
    return () => ro.disconnect();
  }, []);
  return <div ref={box} className="s-dashmove" style={{ "--by": `${by}px` } as React.CSSProperties}>{children}</div>;
}

// Shrinks what's inside to fit the box whole (only ever smaller), centred.
function Fit({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const b = box.current, el = inner.current;
    if (!b || !el) return;
    const measure = () => setScale(Math.min(1, b.clientHeight / Math.max(1, el.offsetHeight)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(b); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="s-fit">
      <div ref={inner} className="s-fitin" style={{ transform: `scale(${scale})` }}>{children}</div>
    </div>
  );
}
