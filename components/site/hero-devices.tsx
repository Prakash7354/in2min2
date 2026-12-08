"use client";

// The top of the website (owner, 22 Nov 2026): a tablet with the host's
// Replies and a phone with the invitation, changing together through six
// events every few seconds. Each invitation is shrunk to fit the phone's
// screen whole. Still (no changing) when the phone asks for less motion;
// the dots below choose one by hand.

import { PhoneChrome } from "@/components/site/phone-chrome";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import EventView from "@/components/event/event-view";
import { GuestDemoButton } from "@/components/site/guest-demo";
import { FOOD_NEEDS } from "@/lib/catalog";
import { daysUntil } from "@/lib/event-view";
import type { Dash, HeroShow } from "@/lib/site-samples";

const EVERY = 5500;
const STATUS = { yes: "Coming", maybe: "Maybe", no: "Can’t come" } as const;

export function HeroDevices({ shows, now }: { shows: HeroShow[]; now: number }) {
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setAt((i) => (i + 1) % shows.length), EVERY);
    return () => window.clearInterval(t);
  }, [held, shows.length]);
  const pos = (i: number) => (i === at ? "on" : i === (at - 1 + shows.length) % shows.length ? "gone" : "next");
  return (
    <div className="s-heroart">
      <div className="s-devices" aria-hidden="true">
        <div className="s-tablet">
          <div className="s-tabscreen">
            {shows.map((s, i) => <div key={s.key} className="s-slide" data-pos={pos(i)}><Dashboard d={s.dash} days={s.card.date ? daysUntil(s.card.date, s.card.timezone, now) : null} /></div>)}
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
          </div>
          <PhoneChrome bg={shows[at].card.palette.bg} battery={85} />
        </div>
      </div>
      <div className="s-devdots" role="group" aria-label="Examples">
        {shows.map((s, i) => (
          <button key={s.key} type="button" aria-label={`${s.label} example`} aria-pressed={i === at} data-on={i === at ? "" : undefined}
            onClick={() => { setAt(i); setHeld(true); }}>
            <span>{s.label}</span>
          </button>
        ))}
      </div>
      {/* The whole invitation as a guest gets it: the envelope, then the card
          and the page with the time, place, day plan, menu and reply (owner,
          23 Nov 2026: show the details too). */}
      {/* Opening it holds the examples still, so the invitation doesn't change underneath. */}
      <div onClickCapture={() => setHeld(true)}>
        <GuestDemoButton data={shows[at].full} title={shows[at].full.copy.card_headline || shows[at].full.title} className="s-devopen">
          <span aria-hidden="true">▶</span> Open this invitation as a guest
        </GuestDemoButton>
      </div>
    </div>
  );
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
// light Replies screen (8 Dec 2026, owner: the website's demo mock-ups show the
// new ivory and gold look): a teal "Your guests" band, a ring of the answers,
// food needs, and each reply with a coloured edge for its answer.
const ANSWER = { yes: "#1e7a55", maybe: "#b8862b", no: "#a33a4b" } as const;

export function Dashboard({ d, days }: { d: Dash; days: number | null }) {
  // Numbered like the real Replies: No. 1 the first in, newest at the top.
  const replies = Math.round((d.coming + d.maybe) / 2.4) + d.cant;
  const waiting = d.fourth[0] === "Waiting list";
  const slices = [
    { k: "yes", label: "Coming", n: d.coming, c: ANSWER.yes },
    { k: "maybe", label: "Maybe", n: d.maybe, c: ANSWER.maybe },
    { k: "no", label: "Can’t come", n: d.cant, c: ANSWER.no },
    { k: "wait", label: d.fourth[0], n: d.fourth[1], c: waiting ? "#34476f" : "#b7ad93" },
  ];
  const total = slices.reduce((a, x) => a + x.n, 0);
  const R = 38, C = 2 * Math.PI * R;
  let off = 0;
  return (
    <div className="s-dash">
      <div className="s-dash-band">
        <div className="s-dash-eyebrow"><i aria-hidden="true">💬</i>Your guests<span className="s-dash-bell">🔔<b>{d.bell}</b></span></div>
        <p className="s-dash-app">Replies</p>
      </div>
      <div>
        <p className="s-dash-ev">{d.title}</p>
        <p className="s-dash-when">{d.when}{days !== null && days > 1 && <span className="s-dash-days">{days} days to go</span>}</p>
      </div>
      <div className="s-dash-card s-dash-ring">
        <div className="s-dash-donut">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r={R} fill="none" stroke="#e8dec6" strokeWidth="15" />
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
          {slices.map((x) => <li key={x.k} style={{ "--c": x.c } as React.CSSProperties}><i />{x.label}<b>{x.n}</b></li>)}
        </ul>
      </div>
      <div className="s-dash-food">
        {d.food.map(([k, n]) => {
          const f = FOOD_NEEDS.find((x) => x.key === k);
          return f ? <span key={k} data-alert={k === "nut_allergy" ? "" : undefined}>{f.icon} {f.label} <b>{n}</b></span> : null;
        })}
      </div>
      <div className="s-dash-list">
        {d.replies.map((r, i) => (
          <div key={r.name} className="s-dash-row" data-k={r.status}>
            <p><b><i className="s-dash-no">{replies - i}</i>{r.name}</b><span className="s-dash-pill" data-k={r.status}>{STATUS[r.status]}{r.size ? ` · ${r.size}` : ""}</span></p>
            <p className="s-dash-note">“{r.note}”</p>
            <p className="s-dash-ago">{r.ago}</p>
          </div>
        ))}
      </div>
      <div className="s-dash-btns"><span data-k="wa">Send a reminder</span><span>Copy the list</span></div>
    </div>
  );
}
