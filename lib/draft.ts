// The host's event while they build it. Until sign-in is connected it is kept
// on their own phone (localStorage) and saved after every change; after sign-in
// it is saved to the database instead (events, event_people, sub_events,
// feature_toggles). Field names follow the database columns.

import { COPY_KEYS, type CopyKey, type EventCopy } from "@/lib/ai/copy";
import {
  centredShape,
  backdropFor,
  washOf,
  envelopeDecoOf,
  envelopeSealOf,
  envelopeShapeOf,
  STARTING_ENV_SHAPE,
  musicOf,
  photoRingOf,
  STARTING_MUSIC,
  STARTING_RING,
  ringForMemorial,
  eventType, heroMotionOf, isStationery, lightOnly, darkOnly, language, ORGANISER_TYPES, paletteFor, plan, togglesFor,
  type CoverFit, type EffectKey, type HeroMotion, type Parking, type PhotoStyle, type PlanKey, type Scale, type Template, type TextStyle, type ToggleKey,
} from "@/lib/catalog";
import { replyByOf, shortDate } from "@/lib/reply-by";
import { todayFor } from "@/lib/time";
import type { PaperChoice } from "@/lib/programme";
import type { GuestList } from "@/lib/guest-list";
import { asksFood, headingAbove, parentsOf, creditFor, defaultCredit, type CreditChoice, type EventViewData, type InviteWay, type ViewFunction, type ViewPerson, type DayWelcome, type SignOff } from "@/lib/event-view";

export type Draft = {
  v: 1;
  eventType: string | null;
  scale: Scale;
  title: string;
  stars: ViewPerson;
  family: ViewPerson[];
  organiserName: string;
  organiserType: string;
  forProfit: boolean | null;
  charityNumber: string;
  organiserContact: string;
  date: string;
  startTime: string;
  endTime: string;
  timezone: string;
  venueName: string;
  venueAddress: string;
  parking: Parking;
  parkingNote: string;
  functions: (ViewFunction & { id: string })[];
  expectedGuests: number | null;
  venueCapacity: number | null;
  plan: PlanKey;
  languages: string[];
  tone: string;
  copy: EventCopy;
  translation: EventCopy;
  template: Template;
  palette: string;
  customColor: string;
  textStyle: TextStyle;
  border: string;
  photoStyle: PhotoStyle;
  motion: boolean;
  effect: EffectKey;
  cover: string | null;
  coverFit: CoverFit;
  moreCovers: string[];   // up to four more photos for the top of the page (0007), data: URLs
  heroMotion: HeroMotion; // how they change
  day?: DayWelcome;       // the Welcome tab on the day; its photos are data: URLs until uploaded
  paper?: PaperChoice;    // the printed programme's template (settings.paper)
  dayLink?: boolean;      // the invitation links to the On the day page (settings.day_link; off unless chosen)
  sign?: SignOff;         // the thank-you page's signature box (settings.signature)
  dayKeys?: string[];     // those photos in storage
  dayHash?: string;       // what they were made from
  toggles: Record<ToggleKey, boolean>;
  slug: string;
  isPrivate: boolean;
  offerCode: string;
  checked: boolean;
  step: number;
  // Once published (signed in): the event's id and address, and whether the code was used.
  eventId?: string;
  publishedPath?: string;
  shortPath?: string; // "/e/x9k2b": the short link, easy to read aloud or put on a poster
  offerClaimed?: boolean;
  publishedHash?: string; // fingerprint() when last published, to spot changes not yet live
  // The main photo and preview picture as stored (0005), and what they were made from.
  coverKey?: string | null;
  shareKey?: string | null;
  heroKeys?: string[];    // the four more, as stored (0007)
  heroHash?: string;      // what they were made from, so unchanged photos aren't sent again
  mediaHash?: string;
  // Builder 2.0 (/new), kept on this phone only: where the Quick start got
  // to, whether it's finished, who wrote the words (the AI, ready-made
  // suggestions, or the host), and a milestone such as "50th" for the title.
  quickAt?: string;
  wordsSeen?: boolean;   // the host has opened the invitation words (Home's "Next step"); kept on this phone only
  quickDone?: boolean;
  // An event not yet published, kept on this phone's shelf while another is
  // open (lib/my-events.ts): its name there.
  localId?: string;
  // The account this work belongs to (23 Dec 2026): another account signing in on
  // the same phone never sees it. None = made before signing in, and the next
  // account to sign in takes it.
  owner?: string;
  wordsBy?: "ai" | "suggested" | "host";
  // And box by box, so each one can say who wrote it (owner, 19 Nov 2026).
  copyBy?: Partial<Record<CopyKey, BoxBy>>;
  milestone?: string;
  // The line at the bottom left of the page (lib/event-view.ts creditFor):
  // left out = made from the organiser or family; null = hidden. Published
  // in feature_toggles.settings.credit.
  credit?: CreditChoice;
  // A blessing line at the very top of the card and page, such as
  // "॥ श्री गणेशाय नमः ॥" (owner, 16 Nov 2026). Published in
  // feature_toggles.settings.topline.
  topLine?: string;
  // A painted background (catalog BACKDROPS), in feature_toggles.settings.backdrop.
  backdrop?: string;
  // Music (catalog MUSIC) and the envelope guests tap to open, in
  // feature_toggles.settings.music and .envelope.
  music?: string;
  envelope?: boolean;
  // What the envelope says (lib/event-view.ts envelopeFrom/envelopeTo), in
  // feature_toggles.settings.envelope_from and .envelope_to; and, on this
  // phone only, which of the three ways the host is inviting.
  envFrom?: string;
  envTo?: string;
  // The envelope's colour (catalog ENVELOPE_COLOURS), in feature_toggles.settings.envelope_colour.
  envColour?: string;
  envShape?: string;  // the envelope's shape (catalog ENVELOPE_SHAPES), in settings.envelope_shape; landscape when empty
  envSeal?: string;   // how the envelope is closed (catalog ENVELOPE_SEALS), in settings.envelope_seal; the gold wax seal when empty
  envDeco?: string;   // the screen round the envelope (catalog ENVELOPE_DECOS), in settings.envelope_deco
  // Soft shading of the background (catalog WASHES), in feature_toggles.settings.wash; empty = the palette's own.
  wash?: string;
  // Show this page on Google and other search engines (owner, 23 Nov 2026; off unless chosen; never for a private event), in feature_toggles.settings.search.
  searchable?: boolean;
  // The date guests are asked to reply by (owner, 30 Nov 2026; on every card
  // from 1 Dec 2026). Left out = worked out from how far away the event is
  // (lib/reply-by.ts); rsvpDays = N days before the event, following the event
  // if its date moves; rsvpBy = an exact YYYY-MM-DD, or "" = no date, chosen.
  // In feature_toggles.settings.rsvp_by (the date) and .rsvp_days. Shown to
  // guests, and used to word the host's reminder to anyone who said Maybe.
  rsvpBy?: string;
  // "Daughter of / Son of" lines (lib/event-view.ts parentsOf), in feature_toggles.settings.parents.
  // Left out = the kind's own starting sides, empty; [] = switched off.
  parents?: { label: string; names: string }[];
  rsvpDays?: number;
  // A moving decoration round the photo (catalog PHOTO_RINGS), in
  // feature_toggles.settings.photo_ring; "" is none, chosen.
  photoRing?: string;
  inviteWay?: InviteWay;
  // Names kept before the invitations are made (0029; lib/guest-list.ts).
  guestList?: GuestList;
  listSkip?: string[];   // names on it left unticked for this invitation (20 Dec 2026)
  // Whether the reply form asks about food needs (catalog FOOD_NEEDS, 0014),
  // in feature_toggles.settings.food. Left out: yes, except for memorials.
  askFood?: boolean;
};

export const EMPTY_COPY: EventCopy = Object.fromEntries(COPY_KEYS.map((k) => [k, ""])) as EventCopy;

export function newDraft(): Draft {
  return {
    v: 1,
    // New invitations start with a soft top-to-bottom shading (owner, 27 Nov 2026); older pages keep their flat paper.
    wash: "up",
    eventType: null,
    scale: "personal",
    title: "",
    stars: { relation: "", names: "" },
    family: [],
    organiserName: "",
    organiserType: "",
    forProfit: null,
    charityNumber: "",
    organiserContact: "",
    date: "",
    startTime: "",
    endTime: "",
    timezone: "Europe/London",
    venueName: "",
    venueAddress: "",
    parking: "unknown",
    parkingNote: "",
    functions: [],
    expectedGuests: null,
    venueCapacity: null,
    plan: "popup",
    languages: ["en"],
    tone: "Formal and elegant",
    copy: { ...EMPTY_COPY },
    translation: { ...EMPTY_COPY },
    template: "classic",
    palette: "marigold_indigo",
    customColor: "#2E2A6E",
    textStyle: "classic",
    border: "none",
    photoStyle: "arch",
    motion: true,
    effect: "none",
    cover: null,
    coverFit: "fill",
    moreCovers: [],
    heroMotion: "zoomin",
    toggles: togglesFor(null),
    slug: "",
    isPrivate: false,
    offerCode: "",
    checked: false,
    step: 0,
  };
}

// The envelope and music each kind starts with (owner, 19 Nov 2026: every
// kind should start as a complete, working page). Family and celebration
// events open with an envelope, with music where a tune plainly fits
// (catalog STARTING_MUSIC); public events and memorials start plain and quiet.
export function startingEnvelope(key: string | null): boolean {
  const t = eventType(key);
  return !!t && t.scale !== "community" && !t.sensitive;
}
export function startingMusic(key: string | null): string {
  return (key && STARTING_MUSIC[key]) || "";
}

// Choosing what you're celebrating fills in sensible starting choices.
// Anything the host has already typed (names, date, words) is kept, and so is
// an envelope or music they chose themselves; ones that came with the old
// kind follow the new one ("" is "no music", chosen).
export function applyType(d: Draft, key: string): Draft {
  const t = eventType(key);
  if (!t) return d;
  const scale = t.scale;
  const music = d.music === undefined || d.music === startingMusic(d.eventType) ? startingMusic(key) : d.music;
  const envelope = d.envelope === undefined || d.envelope === startingEnvelope(d.eventType) ? startingEnvelope(key) : d.envelope;
  // the envelope's shape: a kind's starting shape follows the kind until the host picks one
  const shapeOf = (k: string | null) => (k && STARTING_ENV_SHAPE[k]) || "";
  const envShape = (d.envShape ?? "") === shapeOf(d.eventType) ? shapeOf(key) : d.envShape;
  const ring = (k: string | null) => (k && STARTING_RING[k]) || "";
  let photoRing = d.photoRing === undefined || d.photoRing === ring(d.eventType) ? ring(key) : d.photoRing;
  // A memorial keeps only the quiet effects (1 Dec 2026).
  if (t.sensitive && photoRing && !ringForMemorial(photoRingOf(photoRing))) photoRing = "";
  return {
    ...d,
    music,
    envelope,
    envShape,
    photoRing,
    eventType: key,
    scale,
    stars: { ...d.stars, relation: headingAbove(t.starLabel) },
    template: isStationery(t.borders[0] ?? "none") ? "classic" : t.theme,   // painted designs use the classic layout (the database keeps each kind's own theme)
    palette: t.palette,
    textStyle: t.textStyle,
    border: t.borders[0] ?? "none",
    // a painted design starts with the arch; the host can still choose the wide photo
    photoStyle: isStationery(t.borders[0] ?? "none") && t.photoStyle === "hero" ? "arch" : t.photoStyle,
    motion: !t.sensitive,
    effect: t.sensitive ? "none" : t.effect ?? "none",
    tone: t.tone,
    toggles: togglesFor(key),
    plan: scale === "community" ? "community" : d.plan === "community" ? "popup" : d.plan,
  };
}

// Who wrote each box of words: the AI, the host, or ready-made.
export type BoxBy = "ai" | "host" | "ready";
export function boxBy(d: Draft, k: CopyKey): BoxBy {
  if (!d.wordsBy || d.wordsBy === "suggested") return "ready";
  return d.copyBy?.[k] ?? (d.wordsBy === "ai" ? "ai" : "host");
}
// Marks some boxes; the rest keep who wrote them (all ready-made, if until now
// the words were following the facts).
export function markBoxes(d: Draft, keys: CopyKey[], by: BoxBy): Partial<Record<CopyKey, BoxBy>> {
  const was = !d.wordsBy || d.wordsBy === "suggested" ? Object.fromEntries(COPY_KEYS.map((k) => [k, "ready" as BoxBy])) : d.copyBy ?? {};
  return { ...was, ...Object.fromEntries(keys.map((k) => [k, by])) };
}

export function applyScale(d: Draft, scale: Scale): Draft {
  return { ...d, scale, plan: scale === "community" ? "community" : d.plan === "community" ? "popup" : d.plan };
}

const KEY = "in2min2.draft.v1";

export function loadDraft(): Draft {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return newDraft();
    const parsed = JSON.parse(raw) as Partial<Draft>;
    if (parsed?.v !== 1) return newDraft();
    const base = newDraft();
    return { ...base, ...parsed, copy: { ...base.copy, ...parsed.copy }, translation: { ...base.translation, ...parsed.translation },
      toggles: { ...base.toggles, ...parsed.toggles }, heroMotion: heroMotionOf(parsed.heroMotion) };
  } catch {
    return newDraft();
  }
}

// Returns false if the phone refused (private browsing, or storage full).
export function saveDraft(d: Draft): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(d));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* nothing saved to clear */
  }
}

// in2min2.com/{type}/{slug}: lower case, digits and single hyphens (as the database requires).
export function slugify(text: string): string {
  const s = text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  return s.length >= 3 ? s : "";
}

export function slugOk(slug: string): boolean {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && slug.length >= 3 && slug.length <= 60;
}

// A short fingerprint of everything that publishing sends, so the builder can
// say "you have changes that aren't live yet". The photo isn't sent yet
// (photo storage comes later), so it's left out.
const LOCAL_ONLY = ["step", "checked", "eventId", "publishedPath", "shortPath", "offerClaimed", "publishedHash", "cover", "offerCode",
  "coverKey", "shareKey", "mediaHash", "moreCovers", "dayKeys", "dayHash", "heroKeys", "heroHash", "quickAt", "quickDone", "wordsBy", "copyBy", "milestone", "inviteWay", "localId", "owner", "guestList", "listSkip", "wordsSeen"] as const;
export function fingerprint(d: Draft): string {
  const rest: Record<string, unknown> = { ...d };
  for (const k of LOCAL_ONLY) delete rest[k];
  // The showcase photos (0007) count as a change, by a cheap signature rather
  // than the whole pictures.
  if (d.moreCovers?.length) rest.photoSig = [d.cover, ...d.moreCovers].map((u) => (u ? `${u.length}${u.slice(-40)}` : "")).join("|");
  if (d.day?.photos?.length) rest.day = { ...d.day, photos: d.day.photos.map((u) => `${u.length}${u.slice(-40)}`) };
  const s = JSON.stringify(rest);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export function unpublishedChanges(d: Draft): boolean {
  return !!d.eventId && !!d.publishedHash && d.publishedHash !== fingerprint(d);
}

// What still has to be filled in before the event can be published, and the
// step (0-based) where each thing is asked. `words`: Builder 2.0 asks for it on Words.
export function missingForPublish(d: Draft): { text: string; step: number; words?: true }[] {
  const t = eventType(d.eventType);
  const community = d.scale === "community";
  const slug = d.slug || slugify(d.title || d.stars.names);
  const missing: { text: string; step: number; words?: true }[] = [];
  if (!t) missing.push({ text: "What you're celebrating", step: 0 });
  if (!d.title.trim()) missing.push({ text: "The name of the event", step: 1, words: true });
  if (community && !d.organiserName.trim()) missing.push({ text: "The organiser's name", step: 1 });
  if (community && !d.organiserType) missing.push({ text: "What kind of organiser", step: 1 });
  if (community && d.forProfit === null) missing.push({ text: "Whether anyone makes a profit", step: 1 });
  if (!d.date) missing.push({ text: "The date", step: 2 });
  if (!d.startTime) missing.push({ text: "The start time", step: 2 });
  // A guest seeing "where" or the words missing thinks it's half done (owner, 19 Nov 2026).
  if (!d.venueName.trim()) missing.push({ text: "Where it is", step: 2 });
  if (!d.copy.card_headline.trim() || !d.copy.card_invite_body.trim()) missing.push({ text: "The title and message", step: 3 });
  if (!slugOk(slug)) missing.push({ text: "A web address", step: 6 });
  return missing;
}

export function people(d: Draft): number {
  return Math.max(0, Math.floor(d.expectedGuests ?? 0));
}

// Readability guard (owner, 9 Dec 2026: dark letters on a red background): a dark painted background always gets light
// lettering and a light one dark lettering. If the colour set doesn't match, the background's own set is used instead.
function readablePalette(d: Draft) {
  const pal = paletteFor(d.palette, d.customColor);
  const bd = backdropFor(d.border, d.backdrop);   // a picture border takes only the calm backgrounds that suit it
  if (lightOnly(d.border) && pal.dark) return paletteFor(eventType(d.eventType)?.palette ?? "heirloom_ivory", d.customColor);
  if (darkOnly(d.border) && !pal.dark) return paletteFor("dhaka_slate", d.customColor);
  return bd && !!pal.dark !== bd.dark ? paletteFor(bd.palette, d.customColor) : pal;
}

// Photos stay inside their frame (owner, 9 Dec 2026: "no images outside the invitation card"): see centredShape.
function framedPhotoStyle(d: Draft) {
  return centredShape(d.photoStyle, d.border);
}

export function toViewData(d: Draft): EventViewData {
  const t = eventType(d.eventType);
  const organiserLabel = ORGANISER_TYPES.find((o) => o.key === d.organiserType)?.label ?? "";
  return {
    typeKey: d.eventType ?? "party",
    typeLabel: t?.label ?? "Your event",
    scale: d.scale,
    sensitive: t?.sensitive ?? false,
    title: d.title,
    stars: d.stars.names.trim() ? d.stars : null,
    family: d.family,
    organiser: d.scale === "community" && d.organiserName.trim()
      ? { name: d.organiserName.trim(), typeLabel: organiserLabel, forProfit: d.forProfit, charityNumber: d.charityNumber.trim(), contact: d.organiserContact.trim() }
      : null,
    date: d.date,
    startTime: d.startTime,
    endTime: d.endTime,
    timezone: d.timezone,
    venueName: d.venueName,
    venueAddress: d.venueAddress,
    parking: d.parking,
    parkingNote: d.parkingNote,
    functions: d.functions,
    languages: d.languages.filter((c) => language(c)),
    copy: d.copy,
    translation: d.languages.length > 1 ? d.translation : null,
    template: d.template,
    palette: readablePalette(d),
    textStyle: d.textStyle,
    border: d.border,
    photoStyle: framedPhotoStyle(d),
    motion: d.motion,
    effect: d.effect,
    cover: d.cover,
    coverFit: d.coverFit,
    moreCovers: d.cover ? d.moreCovers ?? [] : [],
    heroMotion: heroMotionOf(d.heroMotion),
    day: d.day,
    paper: d.paper,
    dayLink: !!d.dayLink,
    sign: d.sign,
    toggles: d.toggles,
    hideBranding: plan(d.plan).hideBranding,
    credit: creditFor(d.credit, defaultCredit({ scale: d.scale, sensitive: t?.sensitive ?? false, organiserName: d.organiserName, family: d.family })),
    topLine: (d.topLine ?? "").trim().slice(0, 40),
    backdrop: backdropFor(d.border, d.backdrop)?.key ?? null,
    music: musicOf(d.music)?.key ?? null,
    envelope: !!d.envelope,
    photoRing: photoRingOf(d.photoRing),
    envFrom: (d.envFrom ?? "").trim().slice(0, 60),
    envTo: (d.envTo ?? "").trim().slice(0, 60),
    envColour: d.envColour || null,
    envDeco: envelopeDecoOf(d.envDeco),
    envSeal: envelopeSealOf(d.envSeal),
    envShape: envelopeShapeOf(d.envShape),
    wash: washOf(d.wash),
    searchable: !!d.searchable && !d.isPrivate,
    askFood: asksFood(d.askFood, t?.sensitive ?? false),
    rsvpBy: replyByOfDraft(d),
    parents: parentsOf(d.parents),
  };
}

// " by Sat 12 Dec" to add to an invitation message, or "" when replies are off,
// no date is set or the date has gone.
export function replyByWords(d: Draft): string {
  const today = todayFor(d.timezone);
  const by = d.toggles.rsvp ? replyByOfDraft(d, today) : null;
  return by && by >= today ? ` by ${shortDate(by)}` : "";
}

// The reply-by date this draft will show and publish, or null for none.
export function replyByOfDraft(d: Draft, today = todayFor(d.timezone)): string | null {
  return replyByOf({ date: d.date, rsvpBy: d.rsvpBy, rsvpDays: d.rsvpDays, sensitive: eventType(d.eventType)?.sensitive ?? false }, today);
}
