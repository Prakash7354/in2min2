// The data an event page is drawn from. The builder makes it from the host's
// draft; the public page (phase 2) will make it from public_event(). Both use
// components/event/event-view.tsx, so the preview is exactly what guests see.

import type { PaperChoice } from "@/lib/programme";
import type { EventCopy } from "@/lib/ai/copy";
import type { CoverFit, EffectKey, HeroMotion, Palette, Parking, PhotoStyle, Scale, Template, TextStyle, ToggleKey } from "@/lib/catalog";

export type ViewPerson = { relation: string; names: string };
export type MenuItem = { course: string; dish: string };
// One line of the running order. A meal can carry its menu (0003).
export type ViewFunction = {
  title: string; date: string; time: string; place: string;
  note?: string; meal?: boolean; menu?: MenuItem[];
};

// The line at the bottom left of the page that says who's behind the event
// (owner, 16 Nov 2026: "give credibility to the organiser: organised by …,
// hosted by …, in memory of …"). The host can change it or hide it; until
// they do, it's made from what they've already filled in.
export type Credit = { label: string; name: string };
export const CREDIT_LABELS = ["Hosted by", "Organised by", "With love from", "In memory of", "Presented by"] as const;
// The host's own choice: undefined = made for them, null = hidden.
export type CreditChoice = Credit | null | undefined;

// "Daughter of / Son of" lines on invitations that name the families (owner, 8 Dec 2026).
// Up to two sides, each a label and the parents' names, one parent to a line.
export type ParentSide = { label: string; names: string };
export function parentsOf(raw: unknown): ParentSide[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 2).map((x) => {
    const o = (x ?? {}) as Record<string, unknown>;
    const label = typeof o.label === "string" ? o.label.trim().slice(0, 30) : "";
    const names = typeof o.names === "string" ? o.names.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 3).join("\n").slice(0, 160) : "";
    return { label, names };
  }).filter((x) => x.names);
}

// Family names are typed one to a line; where they go in a sentence, join them.
export const oneLine = (names: string) => names.split("\n").map((x) => x.trim()).filter(Boolean).join(" & ");

export function defaultCredit(x: { scale: string; sensitive: boolean; organiserName: string; family: { relation: string; names: string }[] }): Credit | null {
  if (x.scale === "community") return x.organiserName.trim() ? { label: "Organised by", name: x.organiserName.trim() } : null;
  const fam = x.family.find((f) => f.names.trim());
  if (!fam) return null;
  return { label: x.sensitive ? "With love from" : "Hosted by", name: oneLine(fam.names) };
}

// The host's credit line as published (lib/publish.ts): { label, name }, or
// { hidden: true }; anything else means "made from the organiser or family".
export function creditChoice(v: unknown): CreditChoice {
  if (!v || typeof v !== "object") return undefined;
  const c = v as { hidden?: unknown; label?: unknown; name?: unknown };
  if (c.hidden === true) return null;
  return typeof c.label === "string" && typeof c.name === "string" ? { label: c.label, name: c.name } : undefined;
}

export function creditFor(choice: CreditChoice, made: Credit | null): Credit | null {
  if (choice === null) return null;
  if (choice && choice.name.trim()) return { label: choice.label.trim().slice(0, 30) || "Hosted by", name: choice.name.trim().slice(0, 80) };
  return made;
}

// The thank-you page's signature box. Left out: filled from People and the
// "Hosted by" line; "" hides that part. In feature_toggles.settings.signature.
export type SignOff = { top?: string; from?: string; family?: string; host?: string };
export const SIGN_LIMITS = { top: 40, from: 80, family: 300, host: 80 } as const;
export function signOffOf(raw: unknown): SignOff {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: SignOff = {};
  for (const k of ["top", "from", "family", "host"] as const) if (typeof o[k] === "string") out[k] = (o[k] as string).slice(0, SIGN_LIMITS[k]);
  return out;
}
export const SIGN_TOPS = ["With love and thanks", "With our blessings", "Thank you from us all"];
export const SIGN_TOPS_MEMORIAL = ["With our thanks", "With gratitude from the family"];

// What the box says: the host's own words where given, otherwise made for them.
export function signParts(d: Pick<EventViewData, "sign" | "family" | "stars" | "credit" | "sensitive">): { top: string; from: string; family: string[]; host: { label: string; name: string } | null } {
  const sign = d.sign ?? {};
  const fam = d.family.filter((f) => f.names.trim());
  const auto = (!d.sensitive && d.stars?.names.trim()) || d.credit?.name || "";
  return {
    top: sign.top?.trim() || (d.sensitive ? SIGN_TOPS_MEMORIAL[0] : SIGN_TOPS[0]),
    from: sign.from !== undefined ? sign.from.trim() : auto,
    family: sign.family !== undefined ? sign.family.split("\n").map((x) => x.trim()).filter(Boolean) : fam.map((f) => (f.relation ? `${f.relation}: ${oneLine(f.names)}` : oneLine(f.names))),
    host: sign.host !== undefined ? (sign.host.trim() ? { label: "Hosted by", name: sign.host.trim() } : null) : d.credit && d.credit.name !== auto ? d.credit : null,
  };
}

export type EventViewData = {
  dayLink?: boolean;     // the invitation links to the On the day page (settings.day_link)
  sign?: SignOff;
  typeKey: string;
  typeLabel: string;
  greeting?: { label: string; kicker: string; tap: string }; // set only by the greeting pages (lib/greetings.ts): the envelope's label ("Tamu Lhosar greeting"), the line above the card and the "tap to open" words
  scale: Scale;
  sensitive: boolean;
  title: string;
  stars: ViewPerson | null;
  family: ViewPerson[];
  organiser: { name: string; typeLabel: string; forProfit: boolean | null; charityNumber: string; contact: string } | null;
  // Bottom left of the page: "Hosted by …", "Organised by …" (creditFor).
  credit: Credit | null;
  // A blessing line at the very top, e.g. "॥ श्री गणेशाय नमः ॥", or "".
  topLine: string;
  // A painted background behind the words (BACKDROPS key), or null.
  backdrop: string | null;
  // Music once the guest opens it (MUSIC key), and whether guests first see a
  // sealed envelope to tap (components/event/opening.tsx).
  music: string | null;
  envelope: boolean;
  // What the envelope says (envelopeFrom / envelopeTo below): the host's own
  // words, or "" to have them made from the names already given.
  envFrom: string;
  envTo: string;
  envColour?: string | null;   // ENVELOPE_COLOURS key; Royal red when empty
  envSeal?: string | null;     // "ribbon" | "bow" | empty = the gold wax seal (catalog ENVELOPE_SEALS)
  envShape?: string | null;    // "portrait" | empty = landscape (catalog ENVELOPE_SHAPES)
  envDeco?: string | null;     // "full" | "plain" | empty = chosen by the system (catalog ENVELOPE_DECOS)
  wash?: string | null;        // soft shading of the background (catalog WASHES); the palette's own when empty
  searchable?: boolean;        // the host chose "Show on Google" (public events only)
  photoRing?: string | null;   // a moving decoration round the photo (catalog PHOTO_RINGS)
  askFood?: boolean;           // the reply form asks about food needs (lib/draft.ts asksFood)
  parents?: ParentSide[];      // "Daughter of … / Son of …" (parentsOf), shown under the names
  rsvpBy?: string | null;      // YYYY-MM-DD the host asked for replies by, or null = none set (owner, 30 Nov 2026)
  date: string;       // YYYY-MM-DD in the event's own time zone
  startTime: string;   // HH:MM
  endTime: string;     // HH:MM or ""
  timezone: string;
  venueName: string;
  venueAddress: string;
  parking: Parking;
  parkingNote: string;
  functions: ViewFunction[];
  languages: string[];
  copy: EventCopy;
  translation: EventCopy | null;
  template: Template;
  palette: Palette;
  textStyle: TextStyle;
  border: string;     // BORDERS key in lib/catalog.ts
  photoStyle: PhotoStyle;
  motion: boolean;
  effect: EffectKey;    // a moving effect over the top of the page (0004)
  cover: string | null; // image URL (a data: URL while it's a draft)
  moreCovers: string[];  // up to four more photos for the top of the page (0007)
  heroMotion: HeroMotion; // how they change from one to the next
  day?: DayWelcome;       // the Welcome tab on the day
  paper?: PaperChoice;    // the printed programme's template (lib/programme.ts)
  coverFit: CoverFit;   // fill the space, or show the whole picture (logos, posters)
  toggles: Record<ToggleKey, boolean>;
  hideBranding: boolean;
  demo?: boolean;
};

export type EventStageView = "card" | "page" | "live" | "after";

// The Welcome tab on the day: its own words, note and photos, apart from the
// invitation (owner, 10 Dec 2026). Left empty, ready-made words and the
// invitation's photos are used. photos: the first is the main one, then up to four.
export type DayWelcome = { heading?: string; words?: string; second?: string; note?: string; photos?: string[] };
export const DAY_LIMITS = { heading: 60, words: 600, note: 200 } as const;
export const DAY_PHOTOS_MAX = 5;
export const DAY_WORDS: [string, string][] = [
  ["Warm", "We are so happy you are here with us today. Make yourself at home, enjoy the day and share your photos with us."],
  ["Formal", "Welcome, and thank you for joining us today. We are honoured to have you with us."],
  ["Fun", "You made it! Grab a drink, say hello and take plenty of photos."],
];
export const DAY_WORDS_MEMORIAL = "Thank you for being with us today. Please share your memories and photos.";

// The text parts only, trimmed and cut to length; empty ones left out.
export function dayText(raw: unknown): Omit<DayWelcome, "photos"> {
  const from = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: Omit<DayWelcome, "photos"> = {};
  for (const [key, max] of [["heading", DAY_LIMITS.heading], ["words", DAY_LIMITS.words], ["second", DAY_LIMITS.words], ["note", DAY_LIMITS.note]] as const) {
    const v = from[key];
    if (typeof v === "string" && v.trim()) out[key] = v.trim().slice(0, max);
  }
  return out;
}

export function dayKeysOf(raw: unknown): string[] {
  const keys = (raw as { keys?: unknown } | null | undefined)?.keys;
  return Array.isArray(keys) ? keys.filter((k): k is string => typeof k === "string").slice(0, DAY_PHOTOS_MAX) : [];
}

// The Welcome tab's photos: its own, or the invitation's when it has none.
export function dayPhotos(d: { day?: DayWelcome; cover: string | null; moreCovers?: string[] }): string[] {
  const own = (d.day?.photos ?? []).filter(Boolean);
  return (own.length ? own : d.cover ? [d.cover, ...(d.moreCovers ?? [])] : []).slice(0, DAY_PHOTOS_MAX);
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function parseDate(date: string): { y: number; m: number; d: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
}

// "Saturday 6 February 2027". Worked out from the calendar date itself, so the
// viewer's own time zone can never shift it to the day before.
export function formatDate(date: string, withYear = true): string {
  const p = parseDate(date);
  if (!p) return "";
  const dow = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
  return `${DAYS[dow]} ${p.d} ${MONTHS[p.m - 1]}${withYear ? " " + p.y : ""}`;
}

// "Saturday 2 January 2026": the whole day name and the year, for planning screens.
export function longDate(date: string): string {
  const p = parseDate(date);
  if (!p) return "";
  return new Date(Date.UTC(p.y, p.m - 1, p.d)).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

// "12 noon", "2pm", "2:30pm"
export function formatTime(time: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!m) return "";
  const h = +m[1], min = +m[2];
  if (h === 12 && min === 0) return "12 noon";
  if (h === 0 && min === 0) return "midnight";
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return min ? `${h12}:${String(min).padStart(2, "0")}${suffix}` : `${h12}${suffix}`;
}

// The date and time now on the event's own clock, as "YYYY-MM-DD" and "HH:MM".
export function zonedNow(now: number, timezone: string): { date: string; time: string } {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
    }).formatToParts(now).map((x) => [x.type, x.value]));
    return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
  } catch {
    const iso = new Date(now).toISOString();
    return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
  }
}

// The running order in time order, and which item is on now and which is next.
export function runningOrder(items: ViewFunction[], fallbackDate: string, now: number, timezone: string) {
  const sorted = items
    .map((f) => ({ ...f, date: f.date || fallbackDate }))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const z = zonedNow(now, timezone);
  const at = `${z.date} ${z.time}`;
  let current = -1;
  sorted.forEach((f, i) => { if (`${f.date} ${f.time || "00:00"}` <= at) current = i; });
  const next = current + 1 < sorted.length ? current + 1 : -1;
  return { items: sorted, current, next, multiDay: new Set(sorted.map((f) => f.date)).size > 1 };
}

// Whole days from today (in the event's time zone) to the event date.
export function daysUntil(date: string, timezone: string, now: number): number | null {
  const p = parseDate(date);
  if (!p) return null;
  let today: string;
  try {
    today = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  } catch {
    today = new Date(now).toISOString().slice(0, 10);
  }
  const t = parseDate(today);
  if (!t) return null;
  return Math.round((Date.UTC(p.y, p.m - 1, p.d) - Date.UTC(t.y, t.m - 1, t.d)) / 86_400_000);
}

// The days-to-go badge's ring (9 Dec 2026, owner): a thin ring that fills over the last 60 days.
// Its colour is one smooth gradient that moves a little every day: calm blue far away, then teal,
// green, deep amber and red, ending in crimson on the day. Deep tones, so they read on the gold badge.
const RING_STOPS: [number, [number, number, number]][] = [
  [0, [30, 111, 208]], [0.3, [16, 151, 165]], [0.52, [31, 154, 90]], [0.74, [184, 98, 10]], [0.88, [201, 56, 31]], [1, [168, 16, 48]],
];
export function ringColour(t: number): string {
  const x = Math.min(1, Math.max(0, t));
  let i = 1;
  while (i < RING_STOPS.length - 1 && x > RING_STOPS[i][0]) i++;
  const [t0, c0] = RING_STOPS[i - 1], [t1, c1] = RING_STOPS[i];
  const k = (x - t0) / (t1 - t0);
  return `rgb(${c0.map((v, n) => Math.round(v + (c1[n] - v) * k)).join(",")})`;
}
// `deg` is how far round the ring is filled; `gradient` is a CSS conic-gradient's colour stops along that arc.
export function countdownRing(days: number): { done: number; deg: number; start: string; end: string; gradient: string } {
  const done = days <= 0 ? 1 : 1 - Math.min(days, 60) / 60;
  const deg = Math.max(done, 0.05) * 360;
  const N = 14;
  const gradient = Array.from({ length: N + 1 }, (_, i) => `${ringColour((i / N) * done)} ${((i / N) * deg).toFixed(1)}deg`).join(", ");
  return { done, deg, start: ringColour(0), end: ringColour(done), gradient };
}

export function directionsUrl(d: Pick<EventViewData, "venueName" | "venueAddress">): string | null {
  const q = [d.venueName, d.venueAddress].filter(Boolean).join(", ");
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null;
}

// The small heading above the names. The builder's own labels for "who is it for" ("Who it's for",
// "The birthday person", "The child", "The boy") are not words for a card, so each prints as guest words, on pages
// already published too. A host's own heading is printed as typed; an empty one shows nothing.
const BUILDER_LABELS: Record<string, string> = {
  "who it's for": "With love from",
  "the birthday person": "The birthday star",
  "the child": "Our little one",
  "the organisation": "Hosted by",
  "who's coming together": "",
  "the boy": "Our son",
};
export function headingAbove(relation: string): string {
  const t = relation.trim();
  return BUILDER_LABELS[t.toLowerCase().replace("’", "'")] ?? t;
}
export const HEADING_CHOICES = ["With love from", "Hosted by", "Join us"];

// Up to two initials for the photo placeholder: "Meenu & Jose" → "MJ".
export function monogram(text: string): string {
  const words = text.split(/[\s&+,]+|\band\b/i).map((w) => w.trim()).filter(Boolean);
  return words.slice(0, 2).map((w) => Array.from(w)[0]?.toUpperCase() ?? "").join(words.length > 1 ? "·" : "");
}

// Remembers, for this tab only, that a guest has opened an event's envelope
// (components/event/opening.tsx and the guest page's early check).
export const openedKey = (id: string) => `in2min2:opened:${id}`;

// ── The envelope's "From" and "To" (owner, 19 Nov 2026: like a real
// envelope, so the invitation is personal and plainly not spam) ──

// From: the host's own words, else the credit line's name ("Hosted by the
// Gurung family"), else the stars' names, else the organiser.
export function envelopeFrom(d: Pick<EventViewData, "envFrom" | "credit" | "stars" | "organiser">): string {
  return d.envFrom.trim() || d.credit?.name.trim() || d.stars?.names.trim() || d.organiser?.name.trim() || "";
}

// One envelope for all three stages; only the line on its front changes,
// by kind of event and stage (owner, 13 Dec 2026).
export type EnvelopeStage = "page" | "live" | "after";
const KIND_WORDS: Record<string, string> = {
  birthday: "Birthday", pasni: "Pasni", party: "Party", ceremony: "Ceremony", wedding: "Wedding", engagement: "Engagement",
  anniversary: "Anniversary", bratabandha: "Bratabandha", reunion: "Reunion", mela: "Mela", sport: "Tournament",
  charity: "Charity", community: "Community", christmas: "Christmas", "new-year": "New Year’s Eve", lhosar: "Lhosar",
};
export function envelopeLabel(d: Pick<EventViewData, "typeKey" | "sensitive" | "greeting">, stage: EnvelopeStage = "page"): string {
  if (d.greeting) return d.greeting.label;
  const part = stage === "live" ? "Order of the day" : stage === "after" ? "With thanks" : null;
  if (d.sensitive) return part ?? "In loving memory";
  const kind = KIND_WORDS[d.typeKey];
  if (!part) return kind ? `${kind} invitation` : "Invitation";
  return kind ? `${kind} · ${part}` : part;
}

// Three ways to invite (owner, 19 Nov 2026), and what the envelope says:
// personal links carry each guest's own name; one shared link and an open
// invitation say the host's "To" line.
export type InviteWay = "personal" | "shared" | "open";
export const TO_LINES: Record<Exclude<InviteWay, "personal">, string[]> = {
  shared: ["Our family and friends", "Family and friends", "Our dear friends", "You and your family"],
  open: ["Everyone, all welcome", "Teams, stalls and sponsors", "Our whole community", "Friends old and new"],
};
export function defaultTo(d: Pick<EventViewData, "scale" | "sensitive">): string {
  return d.scale === "community" ? "Everyone, all welcome" : d.sensitive ? "Family and friends" : "Our family and friends";
}
// To: the guest's own name from their personal link, else the host's line.
export function envelopeTo(d: Pick<EventViewData, "envTo" | "scale" | "sensitive">, guestName?: string | null): string {
  return guestName?.trim() || d.envTo.trim() || defaultTo(d);
}

// Whether the reply form asks about food needs (catalog FOOD_NEEDS, 0014):
// the host's choice, or yes except for memorials (sensitive kinds).
export function asksFood(choice: boolean | undefined, sensitive: boolean): boolean {
  return choice ?? !sensitive;
}
