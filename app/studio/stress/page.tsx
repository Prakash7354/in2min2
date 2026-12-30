// in2min2.com/studio/stress: every gallery design shown with the worst-case words (owner, 9 Dec 2026: "if the text is too
// long then it can be a problem on design and the space"). Never linked, never in the sitemap, kept out of search.
// The limits come from the builder's own boxes (names 58 each, event name 120, headline 45, invitation text 180, venue 120).

import type { Metadata } from "next";
import EventView from "@/components/event/event-view";
import { applyLook, designOf } from "@/app/new/kinds";
import { toViewData, type Draft } from "@/lib/draft";
import { kindDraft } from "@/lib/site-samples";

export const metadata: Metadata = { title: "Studio · text stress", robots: { index: false, follow: false } };
const NOW = Date.UTC(2026, 11, 6, 12);

const IDS = ["wedding-champagne", "wedding-frame-dahlia", "wedding-frame-blush", "wedding-frame-hydrangea", "wedding-frame-jasmine", "wedding-frame-jw_pearl", "wedding-frame-jw_ruby", "wedding-frame-jw_kundan", "engagement-frame-jw_peacock", "new-year-frame-jw_deco", "anniversary-frame-jw_diamond", "birthday-frame-jw_morganite", "wedding-frame-jw_aqua", "engagement-frame-jw_amethyst", "anniversary-frame-jw_moonstone", "corporate-frame-jw_laurel", "party-frame-jw_citrine", "christmas-frame-jw_snowflake", "birthday-frame-jw_blossom", "birthday-frame-jw_tiara", "christmas-frame-jw_emerald", "lhosar-frame-jw_himalaya", "engagement-frame-blossom", "anniversary-frame-peachlily", "birthday-frame-peony", "birthday-frame-sunflower", "ceremony-frame-marigold", "lhosar-frame-gurans", "christmas-frame-poinsettia", "memorial-frame-lily", "wedding-heirloom", "wedding-blush-rose", "wedding-crimson-dahlia", "wedding-blue-garden", "wedding-emerald", "birthday-blooms", "birthday-peonies", "birthday-roses", "birthday-balloons", "birthday-lanterns", "birthday-oval", "engagement-wreath", "pasni-marigold", "lhosar-himalayan", "christmas-own", "ceremony-own", "community-own", "charity-own"];
const LONG_BODY = "Together with their families, Alexandra-Louise and Christopher-James invite you to celebrate their wedding with an evening of dinner, music and dancing.";   // ~160 characters
type Case = { label: string; change: (d: Draft) => Partial<Draft>; copy?: Partial<Draft["copy"]> };

const CASES: Case[] = [
  { label: "The sample", change: () => ({}) },
  { label: "Longest words", change: (d) => ({
      title: "Alexandra-Louise & Christopher-James Montgomery-Smith",
      stars: { relation: d.stars.relation, names: "Alexandra-Louise Montgomery-Smith & Christopher-James Featherstonehaugh" },
      venueName: "The Grand Orangery at Hartley Park Walled Garden and Country Estate",
      venueAddress: "Hartley Wintney, Hook, Hampshire, United Kingdom", startTime: "13:30", endTime: "23:45",
    }), copy: { card_headline: "Alexandra-Louise & Christopher-James", card_invite_body: LONG_BODY } },
  { label: "One short name", change: () => ({ title: "Om", stars: { relation: "", names: "Om" }, venueName: "Home" }), copy: { card_headline: "Om", card_invite_body: "Join us." } },
  { label: "English and Nepali (long)", change: () => ({
      languages: ["en", "ne"],
      translation: { card_headline: "अलेक्जान्ड्रा-लुइस र क्रिस्टोफर-जेम्स", card_invite_body: "आफ्ना परिवारसँगै, अलेक्जान्ड्रा-लुइस र क्रिस्टोफर-जेम्सले तपाईंलाई आफ्नो विवाह समारोहमा रात्रिभोज, सङ्गीत र नृत्यसहित मनाउन हार्दिक निमन्त्रणा गर्दछन्।" } as Draft["translation"],
    }), copy: { card_invite_body: LONG_BODY } },
  { label: "No photo", change: () => ({ cover: "" }) },
];

function view(id: string, c: Case) {
  const dsg = designOf(id)!;
  const base = kindDraft(dsg.kind);
  const d = id.endsWith("-own") && !["ceremony", "bratabandha"].includes(dsg.kind) ? base : { ...applyLook(base, dsg.look), backdrop: undefined };
  const copy = { ...d.copy, ...(c.copy ?? {}) };
  return toViewData({ ...d, ...c.change(d), copy: copy as Draft["copy"] });
}

export default function Stress() {
  return (
    <main style={{ padding: 16, background: "#e9e6df", minHeight: "100vh" }}>
      {IDS.map((id) => (
        <section key={id} style={{ marginBottom: 40 }}>
          <h2 style={{ font: "700 20px system-ui", margin: "0 0 10px" }}>{id}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 320px)", gap: 14, alignItems: "start", overflowX: "auto" }}>
            {CASES.map((c) => (
              <figure key={c.label} style={{ margin: 0 }}>
                <figcaption style={{ font: "600 13px system-ui", marginBottom: 6 }}>{c.label}</figcaption>
                <div style={{ width: 320, borderRadius: 14, overflow: "hidden", boxShadow: "0 8px 20px rgba(0,0,0,.25)" }}>
                  <EventView data={view(id, c)} view="card" now={NOW} thumb />
                </div>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
