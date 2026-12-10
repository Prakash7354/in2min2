// What WhatsApp and others say about a link (owner, 10 Dec 2026): each message
// the host sends gets its own title, line and picture. A message that shares the
// main page ends its link with ?for=…, because a preview is made from the
// address alone. The photos and TV pages have their own addresses, so no tag.

import { formatTime, type EventStageView, type EventViewData } from "@/lib/event-view";
import { shortDate } from "@/lib/reply-by";
import { todayFor } from "@/lib/time";

// "invite" has no tag: it is the plain link.
export type Message = "invite" | "reminder" | "today" | "thanks" | "reply" | "update";
// The four pictures kept beside the invitation's own (settings.cards).
export const CARDS = ["reminder", "today", "thanks", "photos"] as const;
export type Card = (typeof CARDS)[number];

// Their file names, as saved with the event.
export function cardKeysOf(raw: unknown): Partial<Record<Card, string>> {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return Object.fromEntries(CARDS.flatMap((c) => (typeof o[c] === "string" && /^[0-9a-f-]{36}\/share-[a-z0-9]{6,40}\.jpg$/.test(o[c] as string) ? [[c, o[c] as string]] : [])));
}

export const messageOf = (v: unknown): Message | undefined =>
  v === "reminder" || v === "today" || v === "thanks" || v === "reply" || v === "update" ? v : undefined;

// The same link, tagged. Keeps a guest's own ?g= and any #part.
export function tagged(url: string, message: string): string {
  if (!url || !messageOf(message)) return url;
  const [base, hash] = url.split("#");
  return `${base}${base.includes("?") ? "&" : "?"}for=${message}${hash ? `#${hash}` : ""}`;
}

// What the preview should say: the tag, unless the page has moved on. An old
// invitation or reminder shows "Today" on the day and "Thank you" afterwards.
export function messageNow(asked: Message | undefined, view: EventStageView, date: string, today: string): Message {
  if (view === "after") return "thanks";
  if (view === "live") return asked === "update" ? "update" : "today";
  // Before the day (the page goes live at midnight on the date).
  if (asked === "today") return date === today ? "today" : "reminder";
  return asked === "thanks" ? "invite" : asked ?? "invite";
}

export type Preview = { title: string; description: string; card: Card | null };

export function pagePreview(d: EventViewData, view: EventStageView, headline: string, asked: Message | undefined, today = todayFor(d.timezone)): Preview {
  const name = d.title.trim() || headline;
  const message = messageNow(asked, view, d.date, today);
  const when = [d.date && shortDate(d.date), formatTime(d.startTime)].filter(Boolean).join(", ");
  const where = [when, d.venueName].filter(Boolean).join(" · ");
  const lead = where ? `${where}. ` : "";
  const quiet = d.sensitive;
  const community = d.scale === "community";
  switch (message) {
    case "reminder":
      return { card: "reminder", title: `${quiet ? "A reminder" : "Reminder"} · ${name}`, description: `${lead}${d.venueName || d.venueAddress ? "Directions inside" : "All the details inside"}` };
    case "today": {
      const plan = d.toggles.schedule && d.functions.length ? "Today’s plan" : "Today’s details";
      const what = [plan, d.toggles.photo_wall && "photos"].filter(Boolean).join(" and ");
      return { card: "today", title: `Today · ${name}`, description: [what, d.venueName].filter(Boolean).join(" · ") };
    }
    case "thanks":
      return {
        card: "thanks", title: `${quiet ? "With thanks" : "Thank you"} · ${name}`,
        description: [quiet ? "Messages and memories" : "Thank you for being there", d.toggles.photo_wall && "See the photos and leave a message"].filter(Boolean).join(". "),
      };
    case "reply":
      return { card: null, title: `Please reply · ${name}`, description: `${lead}Yes, no or maybe: it only takes a moment` };
    case "update":
      return { card: null, title: `Update · ${name}`, description: `${lead}A new message from the ${quiet ? "family" : community ? "organisers" : "host"}` };
    default: {
      const by = d.toggles.rsvp && d.rsvpBy && d.rsvpBy >= today ? ` by ${shortDate(d.rsvpBy)}` : "";
      const ask = quiet ? "Details from the family" : community ? "Everyone is welcome" : d.toggles.rsvp ? `Tap to reply${by}` : "Tap for all the details";
      return {
        card: null,
        title: quiet || community ? name : `You’re invited · ${name}`,
        description: `${lead}${ask}`,
      };
    }
  }
}

export function photosPreview(name: string, sensitive: boolean, after: boolean): Preview {
  if (sensitive) return { card: "photos", title: `Photos and memories · ${name}`, description: "See the photos and leave a message. No app needed" };
  return after
    ? { card: "photos", title: `See the photos · ${name}`, description: "Everyone’s photos in one place. No app needed" }
    : { card: "photos", title: `Add your photos · ${name}`, description: "No app needed: tap and upload" };
}

export function tvPreview(name: string, sensitive: boolean): Preview {
  return { card: "photos", title: `TV slideshow · ${name}`, description: sensitive ? "The photos, on the big screen" : "Guests’ photos on the big screen" };
}

// The label and the line on a message's own picture. The invitation's picture is
// drawn as it always was; a thank-you carries no old date.
export function cardWords(card: Card, sensitive: boolean, photos: boolean): { label: string; line: string | null } {
  if (card === "reminder") return { label: sensitive ? "A reminder" : "Reminder", line: null };
  if (card === "today") return { label: "Today", line: null };
  if (card === "thanks") return { label: sensitive ? "With thanks" : "Thank you", line: photos ? "See the photos and leave a message" : "A message for you" };
  return { label: sensitive ? "Photos and memories" : "Add your photos", line: "No app needed" };
}
