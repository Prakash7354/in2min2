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
import { FoodIcon, foodColour } from "@/components/food-icons";
import { Icon } from "@/components/icons";
import { TYPE_ART } from "@/app/new/kinds";
import { eventType, FOOD_NEEDS } from "@/lib/catalog";
import { daysUntil } from "@/lib/event-view";
import { CountdownRing } from "@/components/countdown-ring";
import type { Dash, HeroShow } from "@/lib/site-samples";

// The examples change slowly (8 s), and only for one full round: after the sixth the top of the page settles on the first example
// and stays still, so it never keeps moving while someone reads (owner, 9 Dec 2026). Tapping a button still chooses one.
const EVERY = 8000;
const STATUS = { yes: "Coming", maybe: "Maybe", no: "Can’t come" } as const;

export function HeroDevices({ shows, now, tvVars, children }: { shows: HeroShow[]; now: number; tvVars: React.CSSProperties; children: React.ReactNode }) {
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
  const pos = (i: number) => (i === at ? "on" : i === (at - 1 + shows.length) % shows.length ? "gone" : "next");
  return (
    <div className="s-wrap s-herogrid">
      <div className="s-herotext">
        {children}
        <div className="s-devdots" role="group" aria-label="Examples">
          {shows.map((s, i) => (
            <button key={s.key} type="button" aria-label={`${s.label} example`} aria-pressed={i === at} data-on={i === at ? "" : undefined}
              onClick={() => { setAt(i); setHeld(true); }}>
              <span>{s.label}</span>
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
                {shows.map((s, i) => <div key={s.key} className="s-slide" data-pos={pos(i)}><DashScroll><Dashboard d={s.dash} days={s.card.date ? daysUntil(s.card.date, s.card.timezone, now) : null} /></DashScroll></div>)}
              </div>
              <PhoneChrome tablet dark={false} time="9:41" battery={100} />
            </div>
            <div className="s-phone s-herophone">
              <div className="s-phonescreen s-phonefit">
                {shows.map((s, i) => (
                  <div key={s.key} className="s-slide" data-pos={pos(i)} style={{ background: s.card.palette.bg }}>
                    <Fit><EventView data={s.card} view="card" now={now} thumb /></Fit>
                  </div>
                ))}
                {/* the invitation here is the short card: the message, the second language and the reply-by line are left for the full page (CSS: .s-herophone) */}
              </div>
              <PhoneChrome bg={shows[at].card.palette.bg} battery={85} />
            </div>
          </div>
          {/* Opening the invitation as a guest: tap the phone, or the button under it. It holds the examples still, so the invitation doesn't change underneath. */}
          <div className="s-heroopen" onClickCapture={() => setHeld(true)}>
            <GuestDemoButton data={shows[at].full} title={shows[at].full.copy.card_headline || shows[at].full.title} className="s-phonetap" label="Open this invitation as a guest">
              <span className="s-tapring" aria-hidden="true" />
            </GuestDemoButton>
            <GuestDemoButton data={shows[at].full} title={shows[at].full.copy.card_headline || shows[at].full.title} className="s-devopen s-devopen-under">
              <span aria-hidden="true">▶</span> Open the invitation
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

// Exported so the same Replies dashboard can be shown again, still, beside
// "Why counted replies matter" (owner, 30 Nov 2026). Drawn like the builder's
// Replies screen (9 Dec 2026, owner's brief): a teal "Your guests" band, a dark
// data panel (kind of event, title, day and year, the venue as place, town and
// country, a gold days-to-go badge, the ring of the answers, food needs each in
// its own colour), then each reply as a thin row with its time to the right of
// its message. Full made-up names, a mix of cultures. The content is taller than
// the tablet, like a real screen, ready to scroll later.
const ANSWER = { yes: "#46c28a", maybe: "#e8b64e", no: "#f0839a" } as const;

export function Dashboard({ d, days }: { d: Dash; days: number | null }) {
  // Numbered like the real Replies: No. 1 the first in, newest at the top.
  const replies = Math.round((d.coming + d.maybe) / 2.4) + d.cant;
  const waiting = d.fourth[0] === "Waiting list";
  const slices = [
    { k: "yes", label: "Coming", n: d.coming, c: ANSWER.yes },
    { k: "maybe", label: "Maybe", n: d.maybe, c: ANSWER.maybe },
    { k: "no", label: "Can’t come", n: d.cant - (d.gift ?? 0), c: ANSWER.no },
    ...(d.gift ? [{ k: "gift", label: "Gift sent", n: d.gift, c: "url(#dash-stripe)" }] : []),
    { k: "wait", label: d.fourth[0], n: d.fourth[1], c: waiting ? "#9fb3e6" : "#8a97ad" },
  ];
  const total = slices.reduce((a, x) => a + x.n, 0);
  const R = 38, C = 2 * Math.PI * R;
  let off = 0;
  const art = TYPE_ART[d.kind];
  const kind = eventType(d.kind)?.label.replace(/\s*\(.*\)\s*/, "") ?? "";
  return (
    <div className="s-dash">
      <div className="s-dash-band">
        <div className="s-dash-eyebrow"><i aria-hidden="true">💬</i>Your guests<span className="s-dash-bell">🔔<b>{d.bell}</b></span></div>
        <p className="s-dash-app">Reply dashboard</p>
      </div>
      <div className="s-dash-hero">
        <div className="s-dash-top">
          <span className="s-dash-kind">
            {art && <i aria-hidden="true" style={{ background: `linear-gradient(145deg, ${art.from}, ${art.to})` }}><Icon name={art.icon} className="" /></i>}
            <span>{kind}</span>
          </span>
          {days !== null && days >= 0 && (
            <span className="s-dash-badge" data-word={days <= 1 ? "" : undefined}>
              <CountdownRing days={days} thickness="0.22em" inset="0.28em" />
              <b>{days === 0 ? "Today" : days === 1 ? "Tomorrow" : days}</b>{days > 1 && <small>days to go</small>}</span>
          )}
        </div>
        <p className="s-dash-ev">{d.title}</p>
        <p className="s-dash-when"><Icon name="calendar" className="" />{d.dateLong}</p>
        <p className="s-dash-where"><Icon name="pin" className="" /><span>{d.venue.join(", ")}</span></p>
        <div className="s-dash-ring">
          <div className="s-dash-donut">
            <svg viewBox="0 0 100 100">
              <defs>
                <pattern id="dash-stripe" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="6" height="6" fill="#f7b9cb" /><rect width="3" height="6" fill={ANSWER.no} />
                </pattern>
              </defs>
              <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="15" />
              {slices.map((x) => {
                const len = (x.n / total) * C;
                const el = <circle key={x.k} cx="50" cy="50" r={R} fill="none" stroke={x.c} strokeWidth="15" strokeDasharray={`${Math.max(len - 1.6, 1)} ${C}`} strokeDashoffset={-off} />;
                off += len;
                return el;
              })}
            </svg>
            <span><b>{d.coming}</b>coming</span>
          </div>
          <ul className="s-dash-legend">
            {slices.map((x) => <li key={x.k} style={{ "--c": x.c } as React.CSSProperties}><i data-striped={x.k === "gift" ? "" : undefined} />{x.label}<b>{x.n}</b></li>)}
          </ul>
        </div>
        <p className="s-dash-plan">
          <span>Plan for about <b>{d.coming + Math.round(d.maybe / 2)}</b></span>
          <em>Share with caterer</em>
        </p>
        <div className="s-dash-food">
          {d.food.map(([k, n]) => {
            const f = FOOD_NEEDS.find((x) => x.key === k);
            return f ? (
              <span key={k} data-alert={k === "nut_allergy" ? "" : undefined} style={{ "--fc": foodColour(k, true) } as React.CSSProperties}>
                <FoodIcon k={k} size={14} dark />{f.label} <b>{n}</b>
              </span>
            ) : null;
          })}
        </div>
      </div>
      <div className="s-dash-list">
        {d.replies.map((r, i) => (
          <div key={r.name} className="s-dash-row" data-k={r.status} data-note={r.note ? "" : undefined}>
            <i className="s-dash-no">{replies - i}</i>
            <b className="s-dash-name">{r.name}</b>
            <span className="s-dash-meta">{r.gift && <span className="s-dash-gift"><Icon name="gift" className="" />Gift sent</span>}<Icon name="people" className="" />{r.status === "no" ? "—" : r.size}<span className="s-dash-pill" data-k={r.status}>{STATUS[r.status]}</span></span>
            {r.note && <span className="s-dash-note">“{r.note}”</span>}
            <span className="s-dash-ago">{r.ago}</span>
          </div>
        ))}
      </div>
      <div className="s-dash-btns"><span data-k="wa">Send a reminder</span><span>Copy the list</span></div>
    </div>
  );
}
