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

type Sheet = { key: string; body: ReactNode; front?: boolean; many?: "yes" | "lots"; busy?: boolean };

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

  const programme: Sheet | null = items && {
    key: "programme", many: items.items.length > 11 ? "lots" : items.items.length > 7 ? "yes" : undefined,
    body: (
      <>
        <h2>{programmeHeading(d)}</h2>
        <ol>
          {items.items.map((f, i) => (
            <li key={i}>
              <strong>{[f.time && formatTime(f.time), f.title || "To follow"].filter(Boolean).join(" · ")}</strong>
              {items.multiDay && f.date && <small>{shortDate(f.date)}</small>}
              {f.place && <small>{f.place}</small>}
              {f.note && <small>{f.note}</small>}
              {i < items.items.length - 1 && <Divider />}
            </li>
          ))}
        </ol>
        <Divider end />
      </>
    ),
  };

  const lines = meals.reduce((n, f) => n + (f.menu ?? []).filter((m) => m.dish.trim()).length, 0);
  const menu: Sheet | null = meals.length === 0 ? null : {
    key: "menu", many: lines > 11 ? "lots" : lines > 8 ? "yes" : undefined,
    body: (
      <>
        {meals.map((f, i) => {
          const dishes = (f.menu ?? []).filter((m) => m.dish.trim());
          return (
            <div key={i} className="pp-meal">
              <h2>{meals.length > 1 ? `${f.title || "Meal"} menu` : "Menu"}</h2>
              {courseGroups(dishes).map((c, n) => (
                <div key={c.course} className="pp-course">
                  {n > 0 && <Divider />}
                  {c.course && <h3>{c.course}</h3>}
                  {c.at.map((k) => <p key={k}>{dishes[k].dish.trim()}</p>)}
                </div>
              ))}
              <Divider end />
            </div>
          );
        })}
      </>
    ),
  };

  // Inside: the programme and the menu. A missing one makes room for the welcome words.
  const welcomeSheet: Sheet = { key: "welcome", body: <>{welcome("Welcome")}<Divider end /></> };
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
        <Divider end />
        {share(!photo && welcomeInside)}
      </>
    ),
    many: photo && !welcomeInside ? "yes" : undefined,
  };
  const inside = [left, right].filter((x): x is Sheet => !!x);

  const sheet = (s: Sheet) => {
    const art = s.front ? style.art : undefined;
    return (
      <section key={s.key} className="pp-sheet" data-page={s.key} data-many={s.many} data-art={art} data-busy={s.busy ? "" : undefined}>
        {style.look === "flowers" ? <span className="pp-rail pp-rail-one" aria-hidden="true" /> : <span className="pp-rail" aria-hidden="true" />}
        {art && (
          <span className="pp-flowers" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- our own art; pictures print, backgrounds may not */}
            <img className="pp-artTop" src={`/art/frames/${art}-top.webp`} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
            <img className="pp-artBottom" src={`/art/frames/${art}-bottom.webp`} alt="" />
          </span>
        )}
        <div className="pp-in">{s.body}</div>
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

// The small ornament between things, and a longer one that closes a page.
function Divider({ end }: { end?: boolean }) {
  return <span className="pp-div" data-end={end ? "" : undefined} aria-hidden="true"><i /><b /><i /></span>;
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
