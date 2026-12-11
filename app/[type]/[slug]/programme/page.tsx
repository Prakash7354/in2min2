// in2min2.com/{type}/{slug}/programme: the day on paper, to print or save as PDF.
// A card of four pages (owner, 11 Dec 2026; lib/programme.ts): the front with the
// names, the programme and the menu inside, and a back page with the welcome
// words, one photo if wanted, and the code for photos. It prints as one sheet of
// A4 on both sides, folded, or as one page to a sheet. It shows what the host
// last published.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { shortDate } from "@/components/event/event-view";
import { eventFontVariables } from "@/components/event/fonts";
import { WallMessage } from "@/components/photos/wall-frame";
import { QrCode } from "@/components/qr-code";
import { formatDate, formatTime, runningOrder, dayPhotos, DAY_WORDS, DAY_WORDS_MEMORIAL } from "@/lib/event-view";
import { frontOf, looksForBorder, paperOf, printStyle, programmeHeading, PRINT_INKS, PRINT_LETTERS } from "@/lib/programme";
import { getPublicEvent } from "@/lib/public-event";
import { siteOrigin } from "@/lib/public-wall";
import { courseGroups } from "@/lib/running-order";
import { venueLines } from "@/lib/venue-lines";
import { PrintButton } from "../print/print-button";
import { BackButton } from "./back-button";
import "./programme.css";

export const metadata: Metadata = { title: "Programme and menu · in2min2", robots: { index: false, follow: false } };

type Many = "yes" | "lots" | "full" | undefined;
type Sheet = { key: string; body: ReactNode; front?: boolean; many?: Many; busy?: boolean; foot?: boolean; fit?: number };

// Heights in hundredths of a page's width. A page leaves ROOM for its words
// above the foot ornament. A list gets the airiest spacing that fits; one longer
// than all of them is drawn a little smaller, so nothing is ever cut off.
const ROOM = 108;
const wraps = (text: string, perLine: number) => Math.max(1, Math.ceil(text.length / perLine));
function spacing(heights: [number, number, number, number]): { many: Many; fit?: number } {
  const at = heights.findIndex((h) => h <= ROOM);
  return at >= 0 ? { many: ([undefined, "yes", "lots", "full"] as const)[at] } : { many: "full", fit: Math.floor((ROOM / heights[3]) * 100) / 100 };
}

export default async function ProgrammePage({ params, searchParams }: PageProps<"/[type]/[slug]/programme">) {
  const { type, slug } = await params;
  const sp = await searchParams;
  const g = typeof sp.g === "string" && /^[A-Za-z0-9]{16,64}$/.test(sp.g) ? sp.g : undefined;
  const page = await getPublicEvent(type, slug, g);
  if (page.kind === "missing") notFound();
  if (page.kind === "private") return <WallMessage title="This is a private event" line="Please open it with the personal link the host sent you." />;
  if (page.kind !== "event") return <WallMessage title={page.title} line="This page is now closed." />;

  const d = page.data;
  const main = `/${type}/${slug}${g ? `?g=${g}` : ""}`;
  const items = d.toggles.schedule && d.functions.length ? runningOrder(d.functions, d.date, 0, d.timezone) : null;
  const meals = items && d.toggles.menu ? items.items.filter((f) => f.meal && (f.menu ?? []).some((m) => m.dish.trim())) : [];
  // Paper is read by everyone at the table, so it never carries a personal
  // link: a private event gets no code, only the words.
  const everyone = g ? await getPublicEvent(type, slug) : page;
  const origin = await siteOrigin();
  const live = everyone.kind === "event" ? `${origin}/${type}/${slug}#photos` : null;
  const tv = everyone.kind === "event" && everyone.tvPath ? everyone.tvPath : null;
  const title = d.title.trim() || page.title;

  // The host's choice, or what was tapped on this screen for this printing.
  const style = printStyle({ ...d.paper, ...paperOf({ look: sp.look, ink: sp.ink, lettering: sp.lettering }) }, d.border);
  const folded = sp.layout !== "pages";
  const here = (change: Record<string, string>) => {
    const q = new URLSearchParams({ look: style.look, ink: style.ink, lettering: style.lettering, layout: folded ? "folded" : "pages", ...change });
    if (g) q.set("g", g);
    if (sp.from === "builder") q.set("from", "builder");
    return `/${type}/${slug}/programme?${q}`;
  };
  const pick = (label: string, on: boolean, change: Record<string, string>, dot?: string) => (
    <Link key={label} replace scroll={false} href={here(change)} aria-current={on ? "true" : undefined} className="pp-pick">
      {dot && <i style={{ background: dot }} aria-hidden="true" />}{label}
    </Link>
  );

  const front = frontOf({ ...d, title });
  const venue = venueLines(d.venueName, d.venueAddress);
  const [dow, day, month, year] = d.date ? formatDate(d.date).split(" ") : [];
  const parents = d.parents ?? [];
  const longest = Math.max(...front.names.map((n) => n.length));
  const story = (d.day?.words?.trim() || (d.sensitive ? DAY_WORDS_MEMORIAL : DAY_WORDS[0][1])).split(/\n+/).filter((x) => x.trim());
  const photo = d.paper?.photos ? dayPhotos(d)[0] : undefined;
  const signed = front.names.length === 2 ? front.names.join(" & ") : d.credit?.name;

  // ── The four pages ──
  const frontSheet: Sheet = {
    key: "front", front: true, busy: parents.length > 0 || longest > 9,
    body: (
      <>
        <p className="pp-kick">{front.kick}</p>
        <h1 data-long={longest > 14 ? "very" : longest > 9 ? "yes" : undefined}>
          {front.names.map((n, i) => (
            <span key={i} className="pp-person">
              {i > 0 && (style.lettering === "script" ? <Flourish /> : <span className="pp-amp">&amp;</span>)}
              <span className="pp-name">{n}</span>
              {parents[i] && <small>{parents[i].label} {parents[i].names.split("\n").join(" and ")}</small>}
            </span>
          ))}
        </h1>
        {dow && (
          <>
            <p className="pp-date"><span>{month}</span><b>{day}</b><span>{year}</span></p>
            <p className="pp-time">{dow.replace(",", "")}{d.startTime ? ` at ${formatTime(d.startTime)}` : ""}</p>
          </>
        )}
        {venue.length > 0 && <p className="pp-kick pp-venue">{venue.map((v) => <span key={v}>{v}</span>)}</p>}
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
  const share = (alone: boolean) => !d.toggles.photo_wall ? null : (
    <div className="pp-share" data-alone={alone ? "" : undefined}>
      {live && <a href={live}><QrCode text={live} className="pp-qr" label="Scan to open the live event page" /></a>}
      <p>
        <b>{d.sensitive ? "Share your memories" : "Share your photos"}</b>
        {live ? <>Scan with your phone’s camera, or <a href={live}>tap here</a>.</> : "Open your own invitation link on your phone and tap Live."}
        {tv && alone && <span>On a TV: {origin.replace(/^https?:\/\//, "")}{tv}</span>}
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
  const inside = [left, right].filter((x): x is Sheet => !!x);

  const sheet = (s: Sheet) => {
    const art = s.front ? style.art : undefined;
    return (
      <section key={s.key} className="pp-sheet" data-page={s.key} data-many={s.many} data-art={art} data-busy={s.busy ? "" : undefined} data-foot={s.foot ? "" : undefined}>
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
  };

  // Folded: the outside of the A4 sheet is the back then the front; the inside, left then right.
  const sides = folded && inside.length === 2 ? [{ name: "Outside: back, then front", pages: [back, frontSheet] }, { name: "Inside", pages: inside }] : null;

  return (
    <main className={`${eventFontVariables} min-h-dvh bg-wash px-3 py-6 print:bg-white print:p-0`}>
      {/* No margin from the printer: every page keeps its own 10 mm inside the edge. */}
      <style>{`@page { size: ${sides ? "A4 landscape" : "auto"}; margin: 0; }`}</style>
      <div className="no-print mx-auto mb-6 grid max-w-md gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Style">
          {looksForBorder(d.border).map((l) => pick(l.label, style.look === l.key, { look: l.key }))}
        </div>
        {style.look === "gold" && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Colour">
            {PRINT_INKS.map((i) => pick(i.label, style.ink === i.key, { ink: i.key }, i.colour))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lettering">
          {PRINT_LETTERS.map((l) => pick(l.label, style.lettering === l.key, { lettering: l.key }))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Paper">
          {pick("Folded card", folded, { layout: "folded" })}
          {pick("Separate pages", !folded, { layout: "pages" })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PrintButton />
          <BackButton id={`${type}/${slug}`} href={main} builder={sp.from === "builder"} />
        </div>
        <p className="text-[15px] text-muted">
          {sides
            ? "Print on both sides of one A4 sheet, landscape, and choose “flip on short edge”. Then fold it in half."
            : "One page to a sheet."}
        </p>
        {sp.from === "builder" && <p className="text-[15px] text-muted">A choice made here is for this printing. To keep it for guests too, choose it on the On the day page.</p>}
      </div>

      <div className="pp-doc" data-folded={sides ? "" : undefined} data-letters={style.lettering} style={{ "--pp-main": style.main, "--pp-line": style.line } as CSSProperties}>
        {sides
          ? sides.map((side) => (
              <div key={side.name} className="pp-sidewrap">
                <p className="no-print pp-sidename">{side.name}</p>
                <div className="pp-side">{side.pages.map(sheet)}</div>
              </div>
            ))
          : [frontSheet, ...inside, back].map(sheet)}
        {!d.hideBranding && <p className="no-print pp-made">Made with in2min2</p>}
      </div>
    </main>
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
