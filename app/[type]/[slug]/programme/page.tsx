// in2min2.com/{type}/{slug}/programme: the day's programme and menu on A4, to
// print or save as PDF (owner, 10 Dec 2026: "exportable as for the physical
// paper"). It shows what the host last published. The photo QR code is on
// paper only: someone reading on a phone already has the page.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { eventVars, shortDate } from "@/components/event/event-view";
import { eventFontVariables } from "@/components/event/fonts";
import { WallMessage } from "@/components/photos/wall-frame";
import { QrCode } from "@/components/qr-code";
import { contrast } from "@/lib/catalog";
import { formatDate, formatTime, runningOrder } from "@/lib/event-view";
import { wallPath } from "@/lib/photos";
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
  if (page.kind === "missing") notFound();
  if (page.kind === "private") return <WallMessage title="This is a private event" line="Please open it with the personal link the host sent you." />;
  if (page.kind !== "event") return <WallMessage title={page.title} line="This page is now closed." />;

  const d = page.data;
  const main = `/${type}/${slug}${g ? `?g=${g}` : ""}`;
  const items = d.toggles.schedule && d.functions.length ? runningOrder(d.functions, d.date, 0, d.timezone) : null;
  const meals = items && d.toggles.menu ? items.items.filter((f) => f.meal && (f.menu ?? []).some((m) => m.dish.trim())) : [];
  // The paper's QR code is read by everyone at the table, so it never carries a
  // personal link: it is left off a private event.
  const open = !g || (await getPublicEvent(type, slug)).kind === "event";
  const qr = d.toggles.photo_wall && open ? `${await siteOrigin()}${wallPath(type, slug)}` : null;
  const when = [d.date && formatDate(d.date), formatTime(d.startTime)].filter(Boolean).join(", ");

  // Paper is white, so the words are always dark: a dark design's gold and
  // cream can't be read there. The headings keep the design's deep colour.
  const heading = [d.palette.main, d.palette.bg].find((c) => contrast(c, "#FFFFFF") >= 4.5) ?? "#1F1D2B";
  const style = { ...eventVars(d.palette, d.textStyle), "--ev-main": heading, "--ev-ink": "#1F1D2B", "--ev-muted": "#5D5A70" } as CSSProperties;

  return (
    <main className={`${eventFontVariables} min-h-dvh bg-wash py-6 print:bg-white print:py-0`}>
      {/* A margin on every printed page, if the plan runs to a second one. */}
      <style>{"@page { size: A4 portrait; margin: 14mm; }"}</style>
      <div className="no-print mx-auto mb-6 grid max-w-2xl gap-3 px-4">
        <p className="text-[15px] text-muted">Print this on your own printer, or choose <strong>Save as PDF</strong> in the print window.</p>
        <div className="flex flex-wrap items-center gap-2">
          <PrintButton />
          <Link href={main} className="inline-flex min-h-11 items-center rounded-full bg-card px-5 font-bold ring-1 ring-line">Back to the page</Link>
        </div>
      </div>
      <div className="print-doc" style={style}>
        <header>
          <p className="print-kick">{d.sensitive ? "Thank you for joining us" : "Welcome to"}</p>
          <h1>{d.title.trim() || page.title}</h1>
          {(when || d.venueName) && <p>{[when, d.venueName].filter(Boolean).join(" · ")}</p>}
        </header>
        {items && (
          <section>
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
        {meals.map((f, i) => {
          const dishes = (f.menu ?? []).filter((m) => m.dish.trim());
          return (
            <section key={i} className="print-menu">
              <h2>{meals.length > 1 ? `${f.title || "Meal"} menu` : "Menu"}</h2>
              {courseGroups(dishes).map((c) => (
                <div key={c.course}>
                  {c.course && <h3>{c.course}</h3>}
                  {c.at.map((n) => <p key={n}>{dishes[n].dish.trim()}</p>)}
                </div>
              ))}
            </section>
          );
        })}
        {!items && <p>The programme isn’t published yet.</p>}
        {qr && (
          <div className="print-photos">
            <QrCode text={qr} className="print-photoQr" label="Scan to add your photos" />
            <p><strong>{d.sensitive ? "Share a photo or memory" : "Share your photos"}</strong><br />Open your phone’s camera and point it at the code.</p>
          </div>
        )}
        {!d.hideBranding && <p className="print-made">Made with in2min2</p>}
      </div>
    </main>
  );
}
