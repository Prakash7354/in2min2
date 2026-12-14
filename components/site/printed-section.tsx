// The home page's printed programme section (owner, 11 Dec 2026; mock-up
// docs/mockups/home-programme-1-*.png; laid on a linen table as folded cards,
// 13 Dec 2026, docs/mockups/paper-linen-*.png). The cards are the real printed card
// (components/programme/card.tsx) filled with a sample wedding, so they never
// drift from what a host really gets. Made at build time, no scripts.

import type { CSSProperties } from "react";
import { programmePages, ProgrammeSheet } from "@/components/programme/card";
import AppLink from "@/components/site/app-link";
import type { EventViewData, ViewFunction } from "@/lib/event-view";
import { printStyle } from "@/lib/programme";
import { designSample } from "@/lib/site-samples";
import { Icon } from "@/components/icons";

function sampleDay(): EventViewData {
  const base = designSample("wedding-blush-rose")!;
  const at = (time: string, title: string, place = "", more: Partial<ViewFunction> = {}): ViewFunction => ({ title, date: base.date, time, place, ...more });
  return {
    ...base,
    startTime: "14:00",
    venueName: "The Walled Garden",
    venueAddress: "Hartley Park, Henley",
    functions: [
      at("14:00", "Guests arrive", "Drinks in the garden"),
      at("14:30", "The ceremony", "The Orangery"),
      at("15:30", "Photographs"),
      at("17:00", "Wedding breakfast", "The Walled Garden", { meal: true, menu: [
        { course: "Starter", dish: "Roasted tomato soup" },
        { course: "Main", dish: "Chicken curry and pilau rice" },
        { course: "Main", dish: "Paneer and spinach" },
        { course: "Dessert", dish: "Mango kheer" },
        { course: "Drinks", dish: "Masala chai and coffee" },
      ] }),
      at("19:30", "First dance"),
      at("23:00", "Carriages"),
    ],
    toggles: { ...base.toggles, schedule: true, menu: true, photo_wall: true },
    day: undefined,
    paper: undefined,
  };
}

export function PrintedSection() {
  const data = sampleDay();
  const style = printStyle(undefined, data.border);
  const { front, left, right, back } = programmePages(data, data.title.trim(), style, { live: "https://in2min2.com/e/demo", tv: null });
  const paper = { "--pp-main": style.main, "--pp-line": style.line } as CSSProperties;
  const doc = (children: React.ReactNode) => <div className="pp-doc s-pp-doc" data-letters={style.lettering} style={paper}>{children}</div>;

  return (
    <section className="s-section" id="printed">
      <div className="s-wrap">
        <p className="s-kicker">On paper too</p>
        <h2 className="s-h2">A printed programme, ready for your tables</h2>
        <p className="s-lead">Your day plan and menu become a four-page card. Print it at home or take it to a print shop.</p>

        <div className="s-pp" role="img" aria-label="A printed programme card on a linen table: the folded front with the names and date, the back with a code for photos, and the card open with the programme and menu inside">
          <div className="s-pp-col">
            <div className="s-pp-closed">
              <div className="s-pp-card s-pp-front">{doc(<ProgrammeSheet s={front} style={style} />)}</div>
              <div className="s-pp-card s-pp-back">{doc(<ProgrammeSheet s={back} style={style} />)}</div>
            </div>
            <p className="s-pp-label">Front and back</p>
          </div>
          <div className="s-pp-col">
            <div className="s-pp-spread">
              <div className="s-pp-leaf">{doc(<ProgrammeSheet s={left} style={style} />)}</div>
              {right && <div className="s-pp-leaf">{doc(<ProgrammeSheet s={right} style={style} />)}</div>}
            </div>
            <p className="s-pp-label">Inside: programme and menu</p>
          </div>
        </div>
        <p className="s-pp-cap">Folds from one sheet of A4.</p>

        <div className="s-pp-points">
          <ul className="s-ticks"><li><Icon name="check" className="s-i" /><b>Nothing to type twice:</b> names, date, programme and menu are already there.</li></ul>
          <ul className="s-ticks"><li><Icon name="palette" className="s-i" /><b>Three styles:</b> Black tie, Gold line, or flowers to match some invitations.</li></ul>
          <ul className="s-ticks"><li><Icon name="qr" className="s-i" /><b>A code on the back:</b> guests scan it and add their photos.</li></ul>
        </div>
        <div className="s-pp-foot">
          <AppLink href="/new" className="s-btn s-btn-go"><Icon name="next" className="s-i" />Start free</AppLink>
          <p className="s-small">in2min2 does not print or post the cards.</p>
        </div>
      </div>
    </section>
  );
}
