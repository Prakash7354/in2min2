// in2min2.com/studio: our own workbench for the flagship designs (owner, 6 Dec 2026).
// Never linked, never in the sitemap, kept out of search (noindex and robots.txt).
// Each flagship is shown with the hard cases side by side (long words, two names, a second
// language, a photo), so a design is judged on more than its best sample. Later this is the
// stage the social-media clips are recorded from.

import type { Metadata } from "next";
import EventView from "@/components/event/event-view";
import { toViewData, type Draft } from "@/lib/draft";
import { kindDraft } from "@/lib/site-samples";

export const metadata: Metadata = { title: "Studio", robots: { index: false, follow: false } };

const NOW = Date.UTC(2026, 11, 6, 12);

type Case = { label: string; change: Partial<Draft> };

const CHRISTMAS: Case[] = [
  { label: "The sample", change: {} },
  { label: "Long title and place", change: { title: "The Gurung family Christmas lunch", venueName: "St Mary’s Church Hall, 14 Greenfield Road, Reading", startTime: "13:00", endTime: "17:30" } },
  { label: "Two names", change: { title: "Sophia and Daniel", copy: { card_invite_body: "Sophia and Daniel invite you to their Christmas drinks." } as Draft["copy"] } },
  { label: "English and Nepali", change: { languages: ["en", "ne"], translation: { card_headline: "क्रिसमस पार्टी", card_invite_body: "परिवार र साथीहरूसँग राम्रो खाना र रमाइलोको साँझमा हामीसँग सामेल हुनुहोस्।", landing_page_story: "", guest_note_box: "", post_event_thank_you: "" } } },
  { label: "With a photo", change: { cover: "/site/christmas-s.jpg" } },
];

function view(kind: string, change: Partial<Draft>) {
  const d = kindDraft(kind);
  // a new title is the card's headline too, unless the case sets its own words
  const headline = change.title ? { card_headline: change.title } : {};
  return toViewData({ ...d, ...change, copy: { ...d.copy, ...headline, ...(change.copy ?? {}) } });
}

export default function Studio() {
  return (
    <main style={{ background: "#e9e4da", minHeight: "100dvh", padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: 20, margin: "0 0 4px" }}>Studio · Christmas bow</h1>
      <p style={{ margin: "0 0 20px", color: "#555", fontSize: 14 }}>Flagship design 1 of 5. Cards at phone width, then the guest page.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
        {CHRISTMAS.map((c) => (
          <figure key={c.label} style={{ margin: 0, width: 360 }}>
            <figcaption style={{ fontSize: 13, color: "#444", margin: "0 0 6px" }}>{c.label}</figcaption>
            <EventView data={view("christmas", c.change)} view="card" now={NOW} />
          </figure>
        ))}
        <figure style={{ margin: 0, width: 390 }}>
          <figcaption style={{ fontSize: 13, color: "#444", margin: "0 0 6px" }}>Guest page</figcaption>
          <EventView data={view("christmas", {})} view="page" now={NOW} />
        </figure>
      </div>
    </main>
  );
}
