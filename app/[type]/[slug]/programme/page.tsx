// in2min2.com/{type}/{slug}/programme: the day on paper, to print or save as PDF.
// One layout in three templates (owner, 11 Dec 2026; lib/programme.ts): a front
// with the names, then Welcome, Programme, Menu and Live, the same four as the
// page on the day. Names in Alex Brush, everything else in Cormorant, whatever
// the event's own lettering. It shows what the host last published.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { shortDate } from "@/components/event/event-view";
import { eventFontVariables } from "@/components/event/fonts";
import { WallMessage } from "@/components/photos/wall-frame";
import { QrCode } from "@/components/qr-code";
import { formatDate, formatTime, runningOrder, dayPhotos, DAY_WORDS, DAY_WORDS_MEMORIAL } from "@/lib/event-view";
import { frontOf, looksForBorder, paperOf, printStyle, programmeHeading, PRINT_INKS } from "@/lib/programme";
import { getPublicEvent } from "@/lib/public-event";
import { siteOrigin } from "@/lib/public-wall";
import { courseGroups } from "@/lib/running-order";
import { venueLines } from "@/lib/venue-lines";
import { PrintButton } from "../print/print-button";
import { BackButton } from "./back-button";
import "./programme.css";

export const metadata: Metadata = { title: "Programme and menu · in2min2", robots: { index: false, follow: false } };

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

  // The host's template, or the one tapped on this screen for this printing.
  const tried = paperOf({ look: sp.look, ink: sp.ink });
  const style = printStyle({ ...d.paper, ...tried }, d.border);
  const here = (look: string, ink: string) => {
    const q = new URLSearchParams({ look, ink });
    if (g) q.set("g", g);
    if (sp.from === "builder") q.set("from", "builder");
    return `/${type}/${slug}/programme?${q}`;
  };

  const front = frontOf({ ...d, title });
  const venue = venueLines(d.venueName, d.venueAddress);
  const [dow, day, month, year] = d.date ? formatDate(d.date).split(" ") : [];
  const parents = d.parents ?? [];
  const longest = Math.max(...front.names.map((n) => n.length));
  const story = (d.day?.words?.trim() || (d.sensitive ? DAY_WORDS_MEMORIAL : DAY_WORDS[0][1])).split(/\n+/).filter((x) => x.trim());
  const photos = d.paper?.photos ? dayPhotos(d) : [];

  const sheet = (key: string, children: ReactNode, extra?: { front?: boolean; many?: boolean; busy?: boolean }) => {
    const art = extra?.front ? style.art : undefined;
    return (
      <section key={key} className="pp-sheet" data-front={extra?.front ? "" : undefined} data-many={extra?.many ? "" : undefined} data-art={art} data-busy={extra?.busy ? "" : undefined}>
        {art ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- our own art; pictures print, backgrounds may not */}
            <img className="pp-art pp-artTop" src={`/art/frames/${art}-top.webp`} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
            <img className="pp-art pp-artBottom" src={`/art/frames/${art}-bottom.webp`} alt="" />
          </>
        ) : <span className="pp-rail" aria-hidden="true" />}
        <div className="pp-in">{children}</div>
      </section>
    );
  };

  return (
    <main className={`${eventFontVariables} min-h-dvh bg-wash px-3 py-6 print:bg-white print:p-0`}>
      {/* A margin on every printed page; the paper size is the printer's choice. */}
      <style>{"@page { size: auto; margin: 10mm; }"}</style>
      <div className="no-print mx-auto mb-6 grid max-w-md gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Template">
          {looksForBorder(d.border).map((l) => (
            <Link key={l.key} replace scroll={false} href={here(l.key, style.ink)} aria-current={style.look === l.key ? "true" : undefined} className="pp-pick">{l.label}</Link>
          ))}
        </div>
        {style.look === "gold" && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Colour">
            {PRINT_INKS.map((i) => (
              <Link key={i.key} replace scroll={false} href={here("gold", i.key)} aria-current={style.ink === i.key ? "true" : undefined} className="pp-pick">
                <i style={{ background: i.colour }} aria-hidden="true" />{i.label}
              </Link>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <PrintButton />
          <BackButton id={`${type}/${slug}`} href={main} builder={sp.from === "builder"} />
        </div>
        <p className="text-[15px] text-muted">
          {sp.from === "builder"
            ? "A choice made here is for this printing. To keep it for guests too, choose it on the On the day page."
            : "One part on each page."}
        </p>
      </div>

      <div className="pp-doc" style={{ "--pp-main": style.main, "--pp-line": style.line } as CSSProperties}>
        {sheet("front", (
          <>
            {front.mono.length === 2 && !style.art && <p className="pp-mono" aria-hidden="true">{front.mono.join(" ")}</p>}
            <p className="pp-kick">{front.kick}</p>
            <h1 data-long={longest > 14 ? "very" : longest > 9 ? "yes" : undefined}>
              {front.names.map((n, i) => (
                <span key={i} className="pp-person">
                  {i > 0 && <Flourish />}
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
        ), { front: true, busy: parents.length > 0 || longest > 9 })}

        {sheet("welcome", (
          <>
            <h2>{d.day?.heading || (d.sensitive ? "Thank you for joining us" : "Welcome")}</h2>
            {story.map((x, i) => <p key={i} className="pp-story">{x}</p>)}
            {photos.length > 0 && (
              <div className="pp-photos" data-n={Math.min(photos.length, 3)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- the host's own photos, already sized */}
                {photos.slice(0, 3).map((src, i) => <img key={i} src={src} alt="" />)}
              </div>
            )}
            {d.day?.note && <p className="pp-note">{d.day.note}</p>}
          </>
        ))}

        {items && sheet("programme", (
          <>
            <h2>{programmeHeading(d)}</h2>
            <ol>
              {items.items.map((f, i) => (
                <li key={i}>
                  <strong>{[f.time && formatTime(f.time), f.title || "To follow"].filter(Boolean).join(" · ")}</strong>
                  {items.multiDay && f.date && <small>{shortDate(f.date)}</small>}
                  {f.place && <small>{f.place}</small>}
                  {f.note && <small>{f.note}</small>}
                </li>
              ))}
            </ol>
          </>
        ), { many: items.items.length > 8 })}

        {meals.length > 0 && sheet("menu", meals.map((f, i) => {
          const dishes = (f.menu ?? []).filter((m) => m.dish.trim());
          return (
            <div key={i} className="pp-meal">
              <h2>{meals.length > 1 ? `${f.title || "Meal"} menu` : "Menu"}</h2>
              {courseGroups(dishes).map((c) => (
                <div key={c.course} className="pp-course">
                  {c.course && <h3>{c.course}</h3>}
                  {c.at.map((n) => <p key={n}>{dishes[n].dish.trim()}</p>)}
                </div>
              ))}
            </div>
          );
        }), { many: meals.reduce((n, f) => n + (f.menu?.length ?? 0), 0) > 10 })}

        {d.toggles.photo_wall && sheet("live", (
          <>
            <h2>{d.sensitive ? "Photos and memories" : "Share the day"}</h2>
            {live ? (
              <>
                <p className="pp-story">{d.sensitive ? "See the photos and share your own." : "See the photos as they happen, add yours and leave a comment."}</p>
                <a href={live}><QrCode text={live} className="pp-qr" label="Scan to open the live event page" /></a>
                <p className="pp-story">Scan with your phone’s camera, or <a href={live}>tap here</a>.</p>
                {tv && <p className="pp-time">On a TV: <strong>{origin.replace(/^https?:\/\//, "")}{tv}</strong></p>}
              </>
            ) : <p className="pp-story">Open your own invitation link on your phone and tap <strong>Live</strong>.</p>}
          </>
        ))}
        {!d.hideBranding && <p className="pp-made">Made with in2min2</p>}
      </div>
    </main>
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
