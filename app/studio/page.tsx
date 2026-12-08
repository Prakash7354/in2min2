// in2min2.com/studio: our own workbench for the flagship designs (owner, 6 Dec 2026).
// Never linked, never in the sitemap, kept out of search (noindex and robots.txt).
// Each flagship is shown with the hard cases side by side (long words, two names, a second
// language, a photo), so a design is judged on more than its best sample. Later this is the
// stage the social-media clips are recorded from.

import type { Metadata } from "next";
import EventView from "@/components/event/event-view";
import { toViewData, type Draft } from "@/lib/draft";
import { kindDraft } from "@/lib/site-samples";
import { BACKDROPS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Studio", robots: { index: false, follow: false } };

const NOW = Date.UTC(2026, 11, 6, 12);

type Case = { label: string; change: Partial<Draft> };

const CHRISTMAS: Case[] = [
  { label: "The sample", change: {} },
  { label: "Long title and place", change: { title: "The Gurung family Christmas lunch", venueName: "St Mary’s Church Hall, 14 Greenfield Road, Reading", startTime: "13:00", endTime: "17:30" } },
  { label: "Two names", change: { title: "Sophia and Daniel", copy: { card_invite_body: "Sophia and Daniel invite you to their Christmas drinks." } as Draft["copy"] } },
  { label: "English and Nepali", change: { languages: ["en", "ne"], translation: { card_headline: "क्रिसमस पार्टी", card_invite_body: "परिवार र साथीहरूसँग राम्रो खाना र रमाइलोको साँझमा हामीसँग सामेल हुनुहोस्।", landing_page_story: "", guest_note_box: "", post_event_thank_you: "" } } },
  { label: "With a photo", change: { cover: "/site/christmas-s.jpg" } },
  { label: "Baubles and candles border", change: { border: "christmas_candles" } },
];

function view(kind: string, change: Partial<Draft>) {
  const d = kindDraft(kind);
  // a new title is the card's headline too, unless the case sets its own words
  const headline = change.title ? { card_headline: change.title } : {};
  return toViewData({ ...d, ...change, copy: { ...d.copy, ...headline, ...(change.copy ?? {}) } });
}

const BLUSH: Case[] = [
  { label: "The sample", change: {} },
  { label: "Long names and place", change: { title: "Alexandra & Christopher", stars: { relation: "The couple", names: "Alexandra & Christopher" }, venueName: "Hartley Park Walled Garden and Orangery, Basingstoke Road, Reading", startTime: "14:30", endTime: "23:00", copy: { card_headline: "Alexandra & Christopher" } as Draft["copy"] } },
  { label: "One name (a birthday)", change: { eventType: "birthday", title: "Amelia’s 30th birthday", stars: { relation: "The birthday star", names: "Amelia" }, milestone: "30th", copy: { card_headline: "Amelia’s 30th birthday", card_invite_body: "Come and celebrate Amelia’s 30th with us: champagne, dinner and dancing." } as Draft["copy"] } },
  { label: "English and Nepali", change: { languages: ["en", "ne"], translation: { card_headline: "इजाबेला र थोमस", card_invite_body: "इजाबेला र थोमसको विवाहमा तपाईंलाई हार्दिक निमन्त्रणा छ।", landing_page_story: "", guest_note_box: "", post_event_thank_you: "" } } },
  { label: "With a photo", change: { cover: "/site/w-heart-s.jpg" } },
];

const DAHLIA: Case[] = [
  { label: "The sample", change: {} },
  { label: "Long names and place", change: { title: "Alexandra & Christopher", stars: { relation: "The couple", names: "Alexandra & Christopher" }, venueName: "Ashdown Manor and Orangery, Wych Cross, Forest Row, East Sussex", startTime: "14:30", endTime: "23:00", copy: { card_headline: "Alexandra & Christopher" } as Draft["copy"] } },
  { label: "One name (a birthday)", change: { eventType: "birthday", title: "Grace’s 40th birthday", stars: { relation: "The birthday star", names: "Grace" }, milestone: "40th", copy: { card_headline: "Grace’s 40th birthday", card_invite_body: "Join us for dinner, drinks and dancing to celebrate Grace’s 40th." } as Draft["copy"] } },
  { label: "English and Nepali", change: { languages: ["en", "ne"], translation: { card_headline: "ओलिभिया र जेम्स", card_invite_body: "ओलिभिया र जेम्सको विवाहमा तपाईंलाई हार्दिक निमन्त्रणा छ।", landing_page_story: "", guest_note_box: "", post_event_thank_you: "" } } },
  { label: "With a photo", change: { cover: "/site/w-heart-s.jpg" } },
];

const BLUE: Case[] = [
  { label: "The sample", change: {} },
  { label: "Long names and place", change: { title: "Alexandra & Christopher", stars: { relation: "The couple", names: "Alexandra & Christopher" }, venueName: "Ashdown Manor and Orangery, Wych Cross, Forest Row, East Sussex", startTime: "14:30", endTime: "23:00", copy: { card_headline: "Alexandra & Christopher" } as Draft["copy"] } },
  { label: "One name (a birthday)", change: { eventType: "birthday", title: "Grace’s 40th birthday", stars: { relation: "The birthday star", names: "Grace" }, milestone: "40th", copy: { card_headline: "Grace’s 40th birthday", card_invite_body: "Join us for dinner, drinks and dancing to celebrate Grace’s 40th." } as Draft["copy"] } },
  { label: "English and Nepali", change: { languages: ["en", "ne"], translation: { card_headline: "सोफी र ड्यानियल", card_invite_body: "सोफी र ड्यानियलको विवाहमा तपाईंलाई हार्दिक निमन्त्रणा छ।", landing_page_story: "", guest_note_box: "", post_event_thank_you: "" } } },
  { label: "With a photo", change: { cover: "/site/w-heart-s.jpg" } },
];

const BIRTHDAY: Case[] = [
  { label: "The sample", change: {} },
  { label: "Long names and place", change: { title: "Alexandra & Christopher", stars: { relation: "The couple", names: "Alexandra & Christopher" }, venueName: "Ashdown Manor and Orangery, Wych Cross, Forest Row, East Sussex", startTime: "14:30", endTime: "23:00", copy: { card_headline: "Alexandra & Christopher" } as Draft["copy"] } },
  { label: "A longer title", change: { title: "Grace’s surprise 50th birthday garden party", stars: { relation: "The birthday star", names: "Grace" }, milestone: "50th", copy: { card_headline: "Grace’s surprise 50th birthday garden party", card_invite_body: "Join us for lunch, cake and dancing to celebrate Grace’s 50th. Shh, it’s a surprise!" } as Draft["copy"] } },
  { label: "English and Nepali", change: { languages: ["en", "ne"], translation: { card_headline: "मायाको ४०औँ जन्मदिन", card_invite_body: "मायाको ४०औँ जन्मदिनमा तपाईंलाई हार्दिक निमन्त्रणा छ।", landing_page_story: "", guest_note_box: "", post_event_thank_you: "" } } },
  { label: "With a photo", change: { cover: "/site/w-heart-s.jpg" } },
];

const STARLIGHT_CASES: Case[] = [
  { label: "The sample", change: {} },
  { label: "Long name and place", change: { title: "Alexander-James’s birthday celebration", stars: { relation: "The birthday star", names: "Alexander-James" }, venueName: "The Grand Pavilion and Terrace, Hartley Park, Reading", startTime: "17:30", endTime: "23:00", copy: { card_headline: "Alexander-James’s birthday celebration" } as Draft["copy"] } },
  { label: "English and Nepali", change: { languages: ["en", "ne"], translation: { card_headline: "मायाको जन्मदिन", card_invite_body: "मायाको जन्मदिनमा तपाईंलाई हार्दिक निमन्त्रणा छ।", landing_page_story: "", guest_note_box: "", post_event_thank_you: "" } } },
  { label: "With a photo", change: { cover: "/site/w-heart-s.jpg" } },
];

function Backgrounds() {
  const groups = ["satin", "patterned"] as const;
  return (
    <section style={{ marginBottom: 40 }}>
      <h1 style={{ fontSize: 20, margin: "0 0 4px" }}>Studio · New backgrounds (8 Dec 2026)</h1>
      <p style={{ margin: "0 0 20px", color: "#555", fontSize: 14 }}>Satin and patterned, each with its matching palette and the Starlight frame on top.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "flex-start" }}>
        {BACKDROPS.filter((b) => (groups as readonly string[]).includes(b.group)).map((b) => (
          <figure key={b.key} style={{ margin: 0, width: 300 }}>
            <figcaption style={{ fontSize: 13, color: "#444", margin: "0 0 6px" }}>{b.name}</figcaption>
            <EventView data={view("starlight-champagne", { backdrop: b.key, palette: b.palette })} view="card" now={NOW} />
          </figure>
        ))}
      </div>
    </section>
  );
}

function Section({ title, note, cases, kind }: { title: string; note: string; cases: Case[]; kind: string }) {
  return (
    <section style={{ marginBottom: 40 }}>
      <h1 style={{ fontSize: 20, margin: "0 0 4px" }}>{title}</h1>
      <p style={{ margin: "0 0 20px", color: "#555", fontSize: 14 }}>{note}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
        {cases.map((c) => (
          <figure key={c.label} style={{ margin: 0, width: 360 }}>
            <figcaption style={{ fontSize: 13, color: "#444", margin: "0 0 6px" }}>{c.label}</figcaption>
            <EventView data={view(kind, c.change)} view="card" now={NOW} />
          </figure>
        ))}
        <figure style={{ margin: 0, width: 390 }}>
          <figcaption style={{ fontSize: 13, color: "#444", margin: "0 0 6px" }}>Guest page</figcaption>
          <EventView data={view(kind, {})} view="page" now={NOW} />
        </figure>
      </div>
    </section>
  );
}

export default function Studio() {
  return (
    <main style={{ background: "#e9e4da", minHeight: "100dvh", padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <Backgrounds />
      <Section title="Studio · Starlight · champagne" note="Birthday border for any age (8 Dec 2026), name in capitals and script. Four colourways." cases={STARLIGHT_CASES} kind="starlight-champagne" />
      <Section title="Studio · Starlight · blush (a girl)" note="Same design, blush and rose gold." cases={STARLIGHT_CASES.slice(0, 2)} kind="starlight-blush" />
      <Section title="Studio · Starlight · sky (a boy)" note="Same design, sky blue and navy." cases={STARLIGHT_CASES.slice(0, 2)} kind="starlight-sky" />
      <Section title="Studio · Starlight · midnight (a man, a night party)" note="Same design, navy and gold on a dark page." cases={STARLIGHT_CASES.slice(0, 2)} kind="starlight-midnight" />
      <Section title="Studio · Gold balloons · champagne" note="Gold balloons and gifts (8 Dec 2026): painted art on cream." cases={STARLIGHT_CASES.slice(0, 3)} kind="balloons-champagne" />
      <Section title="Studio · Gold balloons · blush" note="Same art on blush." cases={STARLIGHT_CASES.slice(0, 3)} kind="balloons-blush" />
      <Section title="Studio · Gold balloons · midnight" note="Same art on dark navy." cases={STARLIGHT_CASES.slice(0, 3)} kind="balloons-midnight" />
      <Section title="Studio · Lanterns · emerald" note="Lanterns and gifts: on emerald." cases={STARLIGHT_CASES.slice(0, 3)} kind="lanterns-emerald" />
      <Section title="Studio · Lanterns · midnight" note="Same art on dark navy." cases={STARLIGHT_CASES.slice(0, 3)} kind="lanterns-midnight" />
      <Section title="Studio · Lanterns · ivory" note="Same art on ivory." cases={STARLIGHT_CASES.slice(0, 3)} kind="lanterns-ivory" />
      <Section title="Studio · Christmas bow" note="Flagship design 1 of 5. Cards at phone width, then the guest page." cases={CHRISTMAS} kind="christmas" />
      <Section title="Studio · Blush rose" note="Flagship design 2 of 5. The envelope: /studio/envelope?kind=blush-rose (try &fx=petals, glow, confetti, sparkle)." cases={BLUSH} kind="blush-rose" />
      <Section title="Studio · Birthday blooms" note="Flagship design 5 of 5. The envelope: /studio/envelope?kind=birthday-blooms (try &fx=confetti, sparkle, glow)." cases={BIRTHDAY} kind="birthday-blooms" />
      <Section title="Studio · Blue garden" note="Flagship design 4 of 5. The envelope: /studio/envelope?kind=blue-garden (try &fx=petals, glow, sparkle)." cases={BLUE} kind="blue-garden" />
      <Section title="Studio · Crimson dahlia" note="Flagship design 3 of 5. The envelope: /studio/envelope?kind=crimson-dahlia (try &fx=petals, glow, sparkle)." cases={DAHLIA} kind="crimson-dahlia" />
    </main>
  );
}
