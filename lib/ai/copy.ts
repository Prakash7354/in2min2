// The five text boxes the AI fills in, shared by the API route and the builder.
// Change a limit here and both the AI schema and the on-screen counters follow.
// The same limits are enforced by the database (supabase/migrations/0001_init.sql).

export const COPY_FIELDS = {
  card_headline: {
    label: "Card headline",
    max: 45,
    hint: "The big line on the digital card, e.g. 'Subha Pasni', 'Kickoff 2026', 'James & Angeeta'.",
  },
  card_invite_body: {
    label: "Invitation message",
    max: 180,
    hint: "The warm invitation text on the digital card.",
  },
  landing_page_story: {
    label: "About your event",
    max: 450,
    hint: "A welcoming overview for the event web page, in exactly two short paragraphs separated by a blank line.",
  },
  guest_note_box: {
    label: "Note for guests",
    max: 140,
    hint: "One short note for guests. Use a practical fact only if the host gave one (dress code, parking, gifts, arrival time); otherwise a courteous line, such as asking guests to reply.",
  },
  post_event_thank_you: {
    label: "Thank-you message",
    max: 220,
    hint: "Shown automatically after the event ends, thanking guests for coming.",
  },
} as const;

// The Gemini model, unless the Worker's GEMINI_MODEL setting names another.
export const DEFAULT_MODEL = "gemini-3.5-flash-lite";

// The Anthropic model, unless the Worker's ANTHROPIC_MODEL setting names another.
export const ANTHROPIC_MODEL = "claude-haiku-5-5";

export type CopyKey = keyof typeof COPY_FIELDS;
export type EventCopy = Record<CopyKey, string>;

export const COPY_KEYS = Object.keys(COPY_FIELDS) as CopyKey[];

// A box outside the five: the Welcome words on the day page (written one at a
// time, never by "Generate text"; kept in feature_toggles.settings.day).
export const DAY_FIELD = {
  label: "Welcome words on the day",
  max: 450,
  hint: "Welcome words for guests who are at the event today, on the day page's Welcome tab. Two or three short sentences in the present tense. No date, time or address.",
} as const;
export type AiKey = CopyKey | "day_welcome";
export const AI_FIELDS: Record<AiKey, { label: string; max: number; hint: string }> = { ...COPY_FIELDS, day_welcome: DAY_FIELD };

// Quick changes to one box (Builder 2.0): the host taps "Shorter", "Warmer"…
// and only that box is written again.
export const ADJUSTMENTS = {
  shorter: { label: "Shorter", ask: "noticeably shorter, keeping the meaning" },
  warmer: { label: "Warmer", ask: "warmer and more personal" },
  formal: { label: "More formal", ask: "more formal and dignified" },
  fun: { label: "More fun", ask: "more fun and playful" },
  again: { label: "Try again", ask: "fresh, written a different way" },
} as const;
export type Adjustment = keyof typeof ADJUSTMENTS;

// What the host types in before pressing Generate.
export type CopyRequest = {
  eventType: string;
  hostNames: string;
  dateAndVenue: string;
  languageMix: string;
  tone: string;
  // Optional: a second language to write the same five boxes in (the page
  // shows both), and extra facts such as the family to honour or parking.
  secondLanguage?: string;
  details?: string;
  // Optional: write only this box again, changed as asked (ADJUSTMENTS).
  only?: string;
  current?: string;
  adjust?: string;
};

// The reply: the five boxes, plus the same five in the second language if one
// was asked for. With `only`, just that one box (and its translation).
export type CopyResponse = EventCopy & { translation?: EventCopy };
export type OneBoxResponse = Partial<EventCopy> & { translation?: Partial<EventCopy> };

// Character count as people (and Postgres char_length) see it, so an emoji or
// a Devanagari letter counts once rather than as two UTF-16 units.
export function charCount(s: string): number {
  return Array.from(s).length;
}

// Keep a string within `max` characters. Prefer ending on a full sentence,
// then on a whole word, and only cut mid-word as a last resort.
export function clampText(s: string, max: number): string {
  const chars = Array.from(s.trim());
  if (chars.length <= max) return chars.join("");
  const cut = chars.slice(0, max).join("");
  const sentenceEnd = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "), cut.lastIndexOf("\n"));
  if (sentenceEnd >= max * 0.6) return cut.slice(0, sentenceEnd + 1).trim();
  const lastSpace = cut.lastIndexOf(" ");
  if (lastSpace >= max * 0.6) return cut.slice(0, lastSpace).replace(/[,;:\-–—]+$/, "").trim();
  return cut.trim();
}
