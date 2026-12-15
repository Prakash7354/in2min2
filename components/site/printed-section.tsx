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
import type { Lang } from "@/lib/i18n/locales";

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

const WORDS = {
  en: { kicker: "On paper too", h2: "A printed programme, ready for your tables", lead: "Your day plan and menu become a four-page card. Print it at home or take it to a print shop.",
    img: "A printed programme card on a linen table: the folded front with the names and date, the back with a code for photos, and the card open with the programme and menu inside",
    frontBack: "Front and back", inside: "Inside: programme and menu", cap: "Folds from one sheet of A4.",
    points: [{ b: "Nothing to type twice:", t: " names, date, programme and menu are already there." }, { b: "Three styles:", t: " Black tie, Gold line, or flowers to match some invitations." }, { b: "A code on the back:", t: " guests scan it and add their photos." }],
    start: "Start free", foot: "in2min2 does not print or post the cards." },
  ne: { kicker: "कागजमा पनि", h2: "टेबलमा राख्न तयार, छापिएको कार्यतालिका", lead: "तपाईंको दिनको कार्यतालिका र मेनु चार पेजको कार्ड बन्छ। घरमै छाप्नुहोस् वा प्रिन्ट पसलमा लैजानुहोस्।",
    img: "लिनेनको टेबलमा छापिएको कार्यतालिका कार्ड: नाम र मितिसहितको पट्याइएको अगाडिको भाग, फोटोका लागि कोडसहितको पछाडिको भाग, र भित्र कार्यतालिका र मेनुसहित खुला कार्ड",
    frontBack: "अगाडि र पछाडि", inside: "भित्र: कार्यतालिका र मेनु", cap: "A4 को एउटै पानाबाट पट्याइन्छ।",
    points: [{ b: "दुई पटक टाइप गर्नु पर्दैन:", t: " नाम, मिति, कार्यतालिका र मेनु पहिल्यै भरिएका हुन्छन्।" }, { b: "तीन शैली:", t: " Black tie, Gold line, वा केही निमन्त्रणासँग मिल्ने फूल।" }, { b: "पछाडि एउटा कोड:", t: " पाहुनाले स्क्यान गरेर आफ्ना फोटो थप्छन्।" }],
    start: "निःशुल्क सुरु गर्नुहोस्", foot: "in2min2 ले कार्ड छाप्दैन वा हुलाकबाट पठाउँदैन।" },
};
const POINT_ICONS = ["check", "palette", "qr"] as const;

export function PrintedSection({ lang = "en" }: { lang?: Lang }) {
  const w = lang === "ne" ? WORDS.ne : WORDS.en;
  const data = sampleDay();
  const style = printStyle(undefined, data.border);
  const { front, left, right, back } = programmePages(data, data.title.trim(), style, { live: "https://in2min2.com/e/demo", tv: null });
  const paper = { "--pp-main": style.main, "--pp-line": style.line } as CSSProperties;
  const doc = (children: React.ReactNode) => <div className="pp-doc s-pp-doc" data-letters={style.lettering} style={paper}>{children}</div>;

  return (
    <section className="s-section" id="printed">
      <div className="s-wrap">
        <p className="s-kicker">{w.kicker}</p>
        <h2 className="s-h2">{w.h2}</h2>
        <p className="s-lead">{w.lead}</p>

        <div className="s-pp" role="img" aria-label={w.img}>
          <div className="s-pp-col">
            <div className="s-pp-closed">
              <div className="s-pp-card s-pp-front">{doc(<ProgrammeSheet s={front} style={style} />)}</div>
              <div className="s-pp-card s-pp-back">{doc(<ProgrammeSheet s={back} style={style} />)}</div>
            </div>
            <p className="s-pp-label">{w.frontBack}</p>
          </div>
          <div className="s-pp-col">
            <div className="s-pp-spread">
              <div className="s-pp-leaf">{doc(<ProgrammeSheet s={left} style={style} />)}</div>
              {right && <div className="s-pp-leaf">{doc(<ProgrammeSheet s={right} style={style} />)}</div>}
            </div>
            <p className="s-pp-label">{w.inside}</p>
          </div>
        </div>
        <p className="s-pp-cap">{w.cap}</p>

        <div className="s-pp-points">
          {w.points.map((x, i) => <ul key={x.b} className="s-ticks"><li><Icon name={POINT_ICONS[i]!} className="s-i" /><b>{x.b}</b>{x.t}</li></ul>)}
        </div>
        <div className="s-pp-foot">
          <AppLink href="/new" className="s-btn s-btn-go"><Icon name="next" className="s-i" />{w.start}</AppLink>
          <p className="s-small">{w.foot}</p>
        </div>
      </div>
    </section>
  );
}
