// in2min2.com/{type}/{slug}/programme: the day on A4, to print or save as PDF
// (owner, 10 Dec 2026: "exportable as for the physical paper"). One page each
// for Welcome, Programme, Menu and Live, the same four as the page on the day.
// Live carries a QR code and a link to the live page. It shows what the host
// last published.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { eventVars, shortDate } from "@/components/event/event-view";
import { eventFontVariables } from "@/components/event/fonts";
import { WallMessage } from "@/components/photos/wall-frame";
import { QrCode } from "@/components/qr-code";
import { contrast } from "@/lib/catalog";
import { formatDate, formatTime, runningOrder, dayPhotos, DAY_WORDS, DAY_WORDS_MEMORIAL } from "@/lib/event-view";
import { getPublicEvent } from "@/lib/public-event";
import { siteOrigin } from "@/lib/public-wall";
import { courseGroups } from "@/lib/running-order";
import { PrintButton } from "../print/print-button";

export const metadata: Metadata = { title: "Programme and menu · in2min2", robots: { index: false, follow: false } };

export default async function ProgrammePage({ params, searchParams }: PageProps<"/[type]/[slug]/programme">) {
  const { type, slug } = await params;
  const sp = await searchParams;
  const g = typeof sp.g === "string" && /^[A-Za-z0-9]{16,64}$/.test(sp.g) ? sp.g : undefined;
  const page = await getPublicEvent(type, slug, g);
  // A5 is the same shape as A4, so the sheet is simply drawn smaller.
  const a5 = sp.paper === "a5";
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
  const when = [d.date && formatDate(d.date), formatTime(d.startTime)].filter(Boolean).join(", ");
  const title = d.title.trim() || page.title;
  // The same Welcome content guests see on the day.
  const story = (d.day?.words?.trim() || (d.sensitive ? DAY_WORDS_MEMORIAL : DAY_WORDS[0][1])).split(/\n+/).filter((x) => x.trim());
  const photos = dayPhotos(d);

  // Paper is white, so the words are always dark: a dark design's gold and
  // cream can't be read there. The headings keep the design's deep colour.
  const heading = [d.palette.main, d.palette.bg].find((c) => contrast(c, "#FFFFFF") >= 4.5) ?? "#1F1D2B";
  const style = { ...eventVars(d.palette, d.textStyle), "--ev-main": heading, "--ev-ink": "#1F1D2B", "--ev-muted": "#5D5A70" } as CSSProperties;

  return (
    <main className={`${eventFontVariables} min-h-dvh bg-wash py-6 print:bg-white print:py-0`}>
      {/* A margin on every printed page, also where a long part runs on. */}
      <style>{a5 ? "@page { size: A5 portrait; margin: 10mm; } @media print { .print-doc { zoom: 0.69; } }" : "@page { size: A4 portrait; margin: 14mm; }"}</style>
      <div className="no-print mx-auto mb-6 grid max-w-2xl gap-3 px-4">
        <p className="text-[15px] text-muted">One part on each page, on <strong>{a5 ? "A5" : "A4"}</strong> paper. Print it for your tables, or choose <strong>Save as PDF</strong> in the print window.</p>
        <div className="flex flex-wrap items-center gap-2">
          <PrintButton />
          <Link href={`/${type}/${slug}/programme?${new URLSearchParams({ ...(g ? { g } : {}), ...(a5 ? {} : { paper: "a5" }) })}`} className="inline-flex min-h-11 items-center rounded-full bg-card px-5 font-bold ring-1 ring-line">
            {a5 ? "Use A4 paper" : "Use A5 paper"}
          </Link>
          <Link href={main} className="inline-flex min-h-11 items-center rounded-full bg-card px-5 font-bold ring-1 ring-line">Back to the page</Link>
        </div>
      </div>
      <div className="print-doc" style={style}>
        <section className="print-page print-welcome">
          {!d.day?.heading && <p className="print-kick">{d.sensitive ? "Thank you for joining us" : "Welcome to"}</p>}
          <h1>{d.day?.heading || title}</h1>
          {(when || d.venueName) && <p>{[when, d.venueName].filter(Boolean).join(" · ")}</p>}
          {/* eslint-disable-next-line @next/next/no-img-element -- the host's own photos, already sized */}
          {photos[0] && <img className="print-photo" src={photos[0]} alt="" />}
          {story.map((x, i) => <p key={i} className="print-story">{x}</p>)}
          {photos.length > 1 && (
            <div className="print-family">
              {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
              {photos.slice(1).map((src, i) => <img key={i} src={src} alt="" />)}
            </div>
          )}
          {d.day?.note && <p className="print-note">{d.day.note}</p>}
        </section>

        {items && (
          <section className="print-page">
            <p className="print-kick">{title}</p>
            <h2>Programme</h2>
            <ol>
              {items.items.map((f, i) => (
                <li key={i}>
                  <span className="print-time">{formatTime(f.time)}{items.multiDay && f.date && <small>{shortDate(f.date)}</small>}</span>
                  <span><strong>{f.title || "To follow"}</strong>{f.place && <small>{f.place}</small>}{f.note && <small>{f.note}</small>}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {meals.length > 0 && (
          <section className="print-page print-menu">
            <p className="print-kick">{title}</p>
            {meals.map((f, i) => {
              const dishes = (f.menu ?? []).filter((m) => m.dish.trim());
              return (
                <div key={i}>
                  <h2>{meals.length > 1 ? `${f.title || "Meal"} menu` : "Menu"}</h2>
                  {courseGroups(dishes).map((c) => (
                    <div key={c.course} className="print-course">
                      {c.course && <h3>{c.course}</h3>}
                      {c.at.map((n) => <p key={n}>{dishes[n].dish.trim()}</p>)}
                    </div>
                  ))}
                </div>
              );
            })}
          </section>
        )}

        {d.toggles.photo_wall && (
          <section className="print-page print-live">
            <p className="print-kick">{title}</p>
            <h2>{d.sensitive ? "Photos and memories" : "Live"}</h2>
            {live ? (
              <>
                <p>{d.sensitive ? "See the photos and share your own." : "See the photos as they happen, add yours, love them and leave a comment."}</p>
                <a href={live}><QrCode text={live} className="print-liveQr" label="Scan to open the live event page" /></a>
                <p><strong>Go to the live event page</strong><br />Scan the code with your phone’s camera, or <a href={live}>tap here</a>.</p>
                {tv && <p className="print-tv">To show the photos on a TV, open <strong>{origin.replace(/^https?:\/\//, "")}{tv}</strong> in its browser.</p>}
              </>
            ) : <p>Open your own invitation link on your phone and tap <strong>Live</strong>.</p>}
          </section>
        )}
        {!d.hideBranding && <p className="print-made">Made with in2min2</p>}
      </div>
    </main>
  );
}
