// The printed programme's four pages (owner, 11 Dec 2026), drawn the same on the
// print page and in the builder's preview, so what the host sees is what prints.

import type { ReactNode } from "react";
import { shortDate } from "@/components/event/event-view";
import { QrCode } from "@/components/qr-code";
import { formatDate, formatTime, runningOrder, dayPhotos, DAY_WORDS, DAY_WORDS_MEMORIAL, type EventViewData } from "@/lib/event-view";
import { frontOf, programmeHeading, type printStyle } from "@/lib/programme";
import { courseGroups } from "@/lib/running-order";
import { venueLines } from "@/lib/venue-lines";
import "./programme.css";

type Style = ReturnType<typeof printStyle>;
// The code for photos: its address (none for a private event), the TV address,
// `pending` before there is an address, `links` where it can be tapped.
export type ShareCode = { live: string | null; tv: string | null; pending?: boolean; links?: boolean };

// Printed on the paper's own note too (owner, 11 Dec 2026).
export const PRINT_DISCLAIMER = "Colours, sharpness and margins can differ between printers and paper, so print one test copy first. in2min2 does not print the cards and can’t be responsible for the printed result.";

type Many = "yes" | "lots" | "full" | undefined;
export type Sheet = { key: string; body: ReactNode; front?: boolean; many?: Many; busy?: boolean; longVenue?: boolean; foot?: boolean; fit?: number };

// Heights in hundredths of a page's width. A page leaves ROOM for its words
// above the foot ornament. A list gets the airiest spacing that fits; one longer
// than all of them is drawn a little smaller, so nothing is ever cut off.
const ROOM = 100;
const wraps = (text: string, perLine: number) => Math.max(1, Math.ceil(text.length / perLine));
function spacing(heights: [number, number, number, number]): { many: Many; fit?: number } {
  const at = heights.findIndex((h) => h <= ROOM);
  return at >= 0 ? { many: ([undefined, "yes", "lots", "full"] as const)[at] } : { many: "full", fit: Math.floor((ROOM / heights[3]) * 100) / 100 };
}

export function programmePages(d: EventViewData, title: string, style: Style, code: ShareCode, heading: "h1" | "h2" = "h1"): { front: Sheet; left: Sheet; right: Sheet | null; back: Sheet } {
  const items = d.toggles.schedule && d.functions.length ? runningOrder(d.functions, d.date, 0, d.timezone) : null;
  const meals = items && d.toggles.menu ? items.items.filter((f) => f.meal && (f.menu ?? []).some((m) => m.dish.trim())) : [];
  const front = frontOf({ ...d, title });
  const venue = venueLines(d.venueName, d.venueAddress);
  const [dow, day, month, year] = d.date ? formatDate(d.date).split(" ") : [];
  const parents = d.parents ?? [];
  const longest = Math.max(...front.names.map((n) => n.length));
  // A long venue runs to several lines, so the front makes room for it.
  const longVenue = venue.join(" ").length > 55 || (venue[0]?.length ?? 0) > 32;
  const story = (d.day?.words?.trim() || (d.sensitive ? DAY_WORDS_MEMORIAL : DAY_WORDS[0][1])).split(/\n+/).filter((x) => x.trim());
  const photo = d.paper?.photos ? dayPhotos(d)[0] : undefined;
  const signed = front.names.length === 2 ? front.names.join(" & ") : d.credit?.name;

  // ── The four pages ──
  const Names = heading;
  const frontSheet: Sheet = {
    key: "front", front: true, longVenue, busy: parents.length > 0 || longest > 9 || longVenue,
    body: (
      <>
        <Kick text={front.kick} />
        <Names className="pp-names" data-long={longest > 14 ? "very" : longest > 9 ? "yes" : undefined}>
          {front.names.map((n, i) => (
            <span key={i} className="pp-person">
              {i > 0 && (style.lettering === "script" ? <Flourish /> : <span className="pp-amp">&amp;</span>)}
              <span className="pp-name">{n}</span>
              {parents[i] && <small>{parents[i].label} {parents[i].names.split("\n").join(" and ")}</small>}
            </span>
          ))}
        </Names>
        {dow && (
          <>
            <p className="pp-date"><span>{month}</span><b>{day}</b><span>{year}</span></p>
            <p className="pp-time">{dow.replace(",", "")}{d.startTime ? ` at ${formatTime(d.startTime)}` : ""}</p>
          </>
        )}
        {venue.length > 0 && <p className="pp-kick pp-venue" data-long={longVenue ? "" : undefined}>{(longVenue && venue.length > 2 ? [venue[0], venue.slice(1).join(" · ")] : venue).map((v) => <span key={v}>{v}</span>)}</p>}
        {!parents.length && d.credit && !style.art && <p className="pp-host">{d.credit.label} {d.credit.name}</p>}
      </>
    ),
  };

  const welcome = (head: string) => (
    <>
      <h2>{d.day?.heading || head}</h2>
      {story.map((x, i) => <p key={i} className="pp-story">{x}</p>)}
      {d.day?.note && <p className="pp-note">{d.day.note}</p>}
    </>
  );
  const { live, tv, pending, links } = code;
  const share = (alone: boolean) => !d.toggles.photo_wall ? null : (
    <div className="pp-share" data-alone={alone ? "" : undefined}>
      {live && (links ? <a href={live}><QrCode text={live} className="pp-qr" label="Scan to open the live event page" /></a>
        : <QrCode text={live} className="pp-qr" label="The code for photos" />)}
      {pending && <span className="pp-qr pp-qr-later">Your code</span>}
      <p>
        <b>{d.sensitive ? "Share your memories" : "Share your photos"}</b>
        {pending ? "Your own code is added here when you publish."
          : !live ? "Open your own invitation link on your phone and tap Live."
            : <>Scan with your phone’s camera, or {links ? <a href={live}>tap here</a> : "tap here"}.</>}
        {tv && alone && <span>On a TV: {tv}</span>}
      </p>
    </div>
  );

  // The fewer the entries, the more air between them.
  const entries = (items?.items ?? []).map((f) => ({
    title: [f.time && formatTime(f.time), f.title || "To follow"].filter(Boolean).join(" · "),
    extras: [items?.multiDay && f.date ? shortDate(f.date) : "", f.place, f.note ?? ""].filter((x): x is string => !!x),
  }));
  const tall = (heading: number, line: number, extra: number, gap: number, perLine: number, joined = false) =>
    entries.reduce((h, e) => h + wraps(e.title, perLine) * line + (joined ? [e.extras.join(" · ")].filter(Boolean) : e.extras).reduce((n, x) => n + wraps(x, perLine + (joined ? 30 : 14)) * extra, 0), heading) + Math.max(0, entries.length - 1) * gap;
  const day2 = spacing([tall(17, 4.6, 4.6, 7.4, 28), tall(15, 4.3, 4.4, 5.8, 31), tall(12, 3.8, 3.7, 3.4, 34), tall(11, 3.8, 3.5, 2, 34, true)]);
  const programme: Sheet | null = items && {
    key: "programme", foot: true, ...day2,
    body: (
      <>
        <h2>{programmeHeading(d)}</h2>
        <ol>
          {entries.map((e, i) => (
            <li key={i}>
              {i > 0 && <Divider />}
              <strong>{e.title}</strong>
              {(day2.many === "full" ? [e.extras.join(" · ")].filter(Boolean) : e.extras).map((x) => <small key={x}>{x}</small>)}
            </li>
          ))}
        </ol>
      </>
    ),
  };

  const courses = meals.map((f) => {
    const dishes = (f.menu ?? []).filter((m) => m.dish.trim());
    return { f, dishes, groups: courseGroups(dishes) };
  });
  const dishLines = courses.reduce((n, m) => n + m.dishes.reduce((h, x) => h + wraps(x.dish.trim(), 38), 0), 0);
  const groups = courses.reduce((n, m) => n + m.groups.length, 0);
  const list = (heading: number, course: number, dish: number, gap: number) => courses.length * heading + groups * course + dishLines * dish + (groups - courses.length) * gap;
  const menu: Sheet | null = meals.length === 0 ? null : {
    key: "menu", foot: true, ...spacing([list(22, 5.5, 6, 8.4), list(15, 4.6, 4.9, 6.4), list(12, 3.5, 4.1, 3.6), list(11, 3.2, 3.9, 2.4)]),
    body: (
      <>
        {courses.map(({ f, dishes, groups }, i) => (
          <div key={i} className="pp-meal">
            <h2>{meals.length > 1 ? `${f.title || "Meal"} menu` : "Menu"}</h2>
            {groups.map((c, n) => (
              <div key={c.course} className="pp-course">
                {n > 0 && <Divider />}
                {c.course && <h3>{c.course}</h3>}
                {c.at.map((k) => <p key={k}>{dishes[k].dish.trim()}</p>)}
              </div>
            ))}
          </div>
        ))}
      </>
    ),
  };

  // Inside: the programme and the menu. A missing one makes room for the welcome words.
  const welcomeSheet: Sheet = { key: "welcome", foot: true, body: welcome("Welcome") };
  const left = programme ?? welcomeSheet;
  const right = menu ?? (left === welcomeSheet ? null : welcomeSheet);
  const welcomeInside = left === welcomeSheet || right === welcomeSheet;
  const back: Sheet = {
    key: "back",
    body: (
      <>
        {photo && (
          <span className="pp-oval">
            {/* eslint-disable-next-line @next/next/no-img-element -- the host's own photo, already sized */}
            <img src={photo} alt="" />
          </span>
        )}
        {welcomeInside ? <h2>{d.sensitive ? "With thanks" : "With love"}</h2> : welcome(d.sensitive ? "Thank you" : "Welcome")}
        {signed && <p className="pp-time">{signed}</p>}
        <Divider />
        {share(!photo && welcomeInside)}
      </>
    ),
    many: photo && !welcomeInside ? "yes" : undefined,
  };
  return { front: frontSheet, left, right, back };
}

export function ProgrammeSheet({ s, style }: { s: Sheet; style: Style }) {
  const art = s.front ? style.art : undefined;
  return (
    <section className="pp-sheet" data-page={s.key} data-many={s.many} data-art={art} data-busy={s.busy ? "" : undefined} data-long-venue={s.longVenue ? "" : undefined} data-foot={s.foot ? "" : undefined}>
      {style.look === "flowers" ? <span className="pp-rail pp-rail-one" aria-hidden="true" /> : <span className="pp-rail" aria-hidden="true" />}
      {art && (
        <span className="pp-flowers" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- our own art; pictures print, backgrounds may not */}
          <img className="pp-artTop" src={`/art/frames/${art}-top.webp`} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
          <img className="pp-artBottom" src={`/art/frames/${art}-bottom.webp`} alt="" />
        </span>
      )}
      <div className="pp-in" style={s.fit ? { zoom: s.fit } : undefined}>{s.body}</div>
      {s.foot && <Foot />}
    </section>
  );
}

// The line above the names. "Welcome to the wedding of" is two lines: the word
// "Welcome" on its own at the top (it is the warm part, and a long first line
// ran into the flowers), then the rest, shorter, under it (owner, 11 Dec 2026).
function Kick({ text }: { text: string }) {
  const rest = /^Welcome\s+(.+)$/i.exec(text)?.[1];
  if (!rest) return <p className="pp-kick">{text}</p>;
  if (/^to$/i.test(rest)) return <p className="pp-kick pp-welcome" data-to="">Welcome to</p>;
  return (
    <p className="pp-kick pp-welcome">
      <span className="pp-hello">Welcome</span>
      <span className="pp-hello-rest">{rest}</span>
    </p>
  );
}

// The small ornament between one entry or course and the next.
function Divider() {
  return <span className="pp-div" aria-hidden="true"><i /><b /><i /></span>;
}

// The end of a page, not of a section: two curls, fixed at the foot.
function Foot() {
  const curl = "M92 14 C 74 14, 62 4, 44 5 C 31 6, 27 19, 38 20 C 47 21, 50 12, 42 12 M92 14 C 70 17, 40 22, 6 14";
  return (
    <svg className="pp-foot" viewBox="0 0 200 28" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d={curl} />
        <path d={curl} transform="translate(200 0) scale(-1 1)" />
      </g>
      <circle cx="100" cy="14" r="3.2" fill="currentColor" />
    </svg>
  );
}

// "and" with a fine tapered flourish either side (the owner's choice, 11 Dec 2026).
function Flourish() {
  return (
    <span className="pp-and">
      <svg viewBox="0 0 300 60" aria-hidden="true">
        <path fill="currentColor" d="M8 36 C 38 50, 82 49, 120 33 C 84 45, 42 45, 8 36 Z" />
        <path fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" d="M180 27 C 203 12, 244 9, 250 24 C 254 36, 232 40, 228 30 C 226 21, 256 17, 294 31" />
      </svg>
      <span>and</span>
    </span>
  );
}
