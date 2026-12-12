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
import { eventFontVariables } from "@/components/event/fonts";
import { WallMessage } from "@/components/photos/wall-frame";
import { PRINT_DISCLAIMER, programmePages, ProgrammeSheet, type Sheet } from "@/components/programme/card";
import { looksForBorder, paperOf, printStyle, PRINT_INKS, PRINT_LETTERS } from "@/lib/programme";
import { getPublicEvent } from "@/lib/public-event";
import { siteOrigin } from "@/lib/public-wall";
import { PrintButton } from "../print/print-button";
import { BackButton } from "./back-button";
import { SafariNote } from "@/components/programme/safari-note";
import { ExportPdfButton } from "@/components/programme/export-pdf-button";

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
  // Paper is read by everyone at the table, so it never carries a personal
  // link: a private event gets no code, only the words.
  const everyone = g ? await getPublicEvent(type, slug) : page;
  const origin = await siteOrigin();
  const live = everyone.kind === "event" ? `${origin}/${type}/${slug}#photos` : null;
  const tv = everyone.kind === "event" && everyone.tvPath ? `${origin.replace(/^https?:\/\//, "")}${everyone.tvPath}` : null;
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

  const row = (label: string, choices: ReactNode[]) => (
    <div className="pp-row">
      <span className="pp-label">{label}</span>
      <div className="pp-seg" role="group" aria-label={label}>{choices}</div>
    </div>
  );
  const { front, left, right, back } = programmePages(d, title, style, { live, tv, links: true });
  const inside = [left, right].filter((x): x is Sheet => !!x);
  const sheet = (x: Sheet) => <ProgrammeSheet key={x.key} s={x} style={style} />;

  // Folded: the outside of the A4 sheet is the back then the front; the inside, left then right.
  const sides = folded && inside.length === 2 ? [{ name: "Outside: back, then front", pages: [back, front] }, { name: "Inside", pages: inside }] : null;

  return (
    <main className={`${eventFontVariables} min-h-dvh bg-wash px-3 py-6 print:bg-white print:p-0`}>
      {/* No margin from the printer: every page keeps its own 10 mm inside the edge. */}
      <style>{`@page { size: ${sides ? "A4 landscape" : "auto"}; margin: 0; }`}</style>
      <div className="pp-page">
        <div className="no-print pp-panel">
          <BackButton id={`${type}/${slug}`} href={main} builder={sp.from === "builder"} />
          <h1 className="pp-title">Print your programme</h1>
          {row("Style", looksForBorder(d.border).map((l) => pick(l.label, style.look === l.key, { look: l.key })))}
          {style.look === "gold" && row("Colour", PRINT_INKS.map((i) => pick(i.label, style.ink === i.key, { ink: i.key }, i.colour)))}
          {row("Lettering", PRINT_LETTERS.map((l) => pick(l.label, style.lettering === l.key, { lettering: l.key })))}
          {row("Paper", [pick("Folded card", folded, { layout: "folded" }), pick("Separate pages", !folded, { layout: "pages" })])}
          <PrintButton className="w-full justify-center min-h-13" />
          <p className="pp-how">
            {sides ? <>One A4 sheet, both sides, landscape, <b>flip on short edge</b>. Then fold it in half.</> : "One page on each sheet."}
          </p>
          <SafariNote />
          <ExportPdfButton data={d} title={title} style={style} code={{ live, tv }} name={slug} className="w-full" />
          <p className="pp-fine">New: a PDF made on this device, one page per part — not yet laid out like the card above. Save it, or share it straight from your phone.</p>
          <p className="pp-fine">{PRINT_DISCLAIMER}</p>
          {sp.from === "builder" && <p className="pp-fine">Choices here are for this printing only. To keep them, choose on the On the day page.</p>}
        </div>

        <div className="pp-doc" data-folded={sides ? "" : undefined} data-letters={style.lettering} style={{ "--pp-main": style.main, "--pp-line": style.line } as CSSProperties}>
          {sides
            ? sides.map((side) => (
                <div key={side.name} className="pp-sidewrap">
                  <p className="no-print pp-sidename">{side.name}</p>
                  <div className="pp-side">{side.pages.map(sheet)}</div>
                </div>
              ))
            : [front, ...inside, back].map(sheet)}
          {!d.hideBranding && <p className="no-print pp-made">Made with in2min2</p>}
        </div>
      </div>
    </main>
  );
}
