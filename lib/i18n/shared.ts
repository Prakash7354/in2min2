// The words in the shared parts of the website (header, footer, sections and
// cards), in each website language. A language without its own set uses
// English. Another language's set is translated from this one
// (scripts/i18n/export-site.mjs, then import-site.mjs): when you change words
// here, send them to be translated again. {name}, {text}, {time}, {n}, {who}
// and {price} are filled in by the page. Not here: words that stay English in
// every language (plan and design names, the sample invitations).

import { plan } from "@/lib/catalog";
import { KIND_PAGES } from "@/lib/kind-pages";
import { FAMILIES } from "@/lib/families";
import type { Lang } from "./locales";
import { SHARED_NE } from "./ne/shared";
import SHARED_HI from "./hi/shared.json";

const byName = <T extends { name: string }>(list: T[], key: (x: T) => string): Record<string, string> => Object.fromEntries(list.map((x) => [key(x), x.name]));

const en = {
  header: {
    invitations: "Invitations", seeAll: "See all invitations", how: "How it works", prices: "Prices", questions: "Questions", help: "Help",
  contact: "Contact us", signin: "Sign in", start: "Start free", menu: "Menu", main: "Main", open: "Open the menu", close: "Close the menu", home: "in2min2 home",
  },
  footer: {
    english: "English website",
    tagline: "Beautiful invitations and event pages, from the invitation to the thank-you.", make: "Make an event", start: "Start free", how: "How it works", prices: "Prices",
  questions: "Questions", guide: "Step-by-step guide", help: "Help library", install: "Install or add this app to your phone", contact: "Contact us", events: "Events",
  low: "© 2026 in2min2 · A GoChuchuro product · Made in the UK"
  },
  season: {
    christmas: { line: "Christmas get-together?", button: "Make your invitation free", label: "Christmas" },
    newYear: { line: "New Year party?", button: "Make your invitation free", label: "New Year" },
  },
  opening: {
    strong: "We’re opening soon.", pre: "For any comment or early access, please", link: "contact us", post: ".",
  },
  see: {
    steps: [
      "The message",
      "The envelope",
      "The invitation",
    ],
    alt: "An in2min2 invitation arriving on a phone held in two hands", tap: "Tap the message",
  },
  hero: {
    examples: "Examples", example: "{name} example", openAsGuest: "Open this invitation as a guest", open: "Open the invitation",
  },
  demo: {
    title: "What your guests get", close: "Close", make: "Make mine",
  },
  gallery: {
    kinds: "Kinds of invitation", more: "More designs", tryIt: "Try it free", whole: "See the whole page →", wholeEnglish: "See the whole page →", note: "Free until you publish. Nothing is sent until you press Publish.", replay: "Replay the envelope",
  tags: { new: "New", pick: "Our pick", traditional: "Traditional" },
  },
  why: {
    kicker: "Why in2min2", h2: "Why not just a WhatsApp message?", lead: "Keep using the apps you love. Send your in2min2 link on WhatsApp, Viber, Messenger or Facebook, by text or email, or print its QR code on a card. Then in2min2 does what a chat can’t:", seeH: "See it before you send", seeP: "Check how your message looks and open the envelope, just as your guests will.",
    cards: [
      { title: "Made for every culture", line: "Weddings with mehndi and sangeet, Pasni, naming ceremonies, Lhosar and regimental days come with the right questions, day plans, dishes and designs. Diwali, Eid or Lunar New Year? Name your party your way." },
      { title: "In your languages", line: "The AI writer drafts your words in English and Nepali, with Hindi, Punjabi, Gujarati, Bengali, Tamil and more in beta, so grandparents and grandchildren read the same invitation." },
      { title: "Personal to every guest", line: "Each guest can have their own link, with their name on the envelope. They open it with a tap, like a real card, with music." },
      { title: "Looks as special as your day", line: "A beautiful invitation and a full event page, not just a line of text lost in a chat. Guests remember it." },
      { title: "Every reply in one place", line: "Every card asks guests to reply by a date. Who’s coming, how many people, food needs and places left, numbered in one list. No counting messages in a group." },
      { title: "Private and safe", line: "Guests don’t share their phone numbers with each other. Only you see replies and food needs, kept in the UK and Europe under UK data protection law." },
      { title: "Together on the day", line: "Everyone’s photos on one wall and on the big screen, comments and cheers, and a thank-you page to keep." },
      { title: "A fair, simple price", line: "Free to start. Need more people, photos or time? One price for the whole event, from £9. No adverts." },
    ],
  },
  replies: {
    kicker: "Replies", h2: "Why counted replies matter",
    points: [
      "One link, one accurate number — no scrolling a WhatsApp or Viber group counting “yes” replies by hand.",
      "Nothing missed, nothing double-counted, nothing lost halfway down a chat.",
      "Every card says “Please reply by” a date, set for you (2 weeks before, say), so answers arrive in time to plan.",
      "See who hasn’t replied yet, and send a reminder in one tap — not from memory.",
      "Real numbers for the caterer, the venue and the seating plan, not a guess.",
      "One figure everyone helping you can trust: you, your co-host, whoever’s cooking.",
      "Guests can still greet you or leave a kind message — you just also get a number you can work with.",
      "Your event deserves the same care as a professionally run one, whatever its size.",
    ],
  },
  trust: {
    kicker: "No strings", h2: "Use it when you need it. Stop when you like.", gdprH: "Your data, protected",
    privacy: "Read our privacy notice", ico: "Registered with the ICO:",
    noStrings: [
      { title: "Nothing to download", line: "Works in any phone’s web browser, for you and for every guest." },
      { title: "No subscription, no contract", line: "Free to start. Pay once, only if you want more." },
      { title: "Stop whenever you like", line: "Close your page at any time, without asking anyone." },
    ],
    data: [
      "We collect only what your event needs.",
      "Kept in the UK and Europe, protected by UK data protection law (UK GDPR).",
      "Only your event’s hosts see replies, messages and food needs.",
      "Never sold. No adverts. No tracking cookies.",
      "Guests’ details and photos are deleted 30 days after your page closes.",
      "See, correct or delete your data at any time: just email hello@in2min2.com.",
    ],
  },
  printed: {
    kicker: "On paper too", h2: "A printed programme, ready for your tables", lead: "Your day plan and menu become a four-page card. Print it at home or take it to a print shop.",
    img: "A printed programme card on a linen table: the folded front with the names and date, the back with a code for photos, and the card open with the programme and menu inside",
    frontBack: "Front and back", inside: "Inside: programme and menu", cap: "Folds from one sheet of A4.",
    points: [{ b: "Nothing to type twice:", t: " names, date, programme and menu are already there." }, { b: "Three styles:", t: " Black tie, Gold line, or flowers to match some invitations." }, { b: "A code on the back:", t: " guests scan it and add their photos." }],
    start: "Start free", foot: "in2min2 does not print or post the cards.",
  },
  tryTv: {
    copy: "Copy", copied: "Copied ✓", copyLabel: "Copy {text}", start: "Start the live demo",
  s1: "On a TV, open its Internet or Browser app and type", s2a: "Type the code", s2b: "and press", or: "or", s2end: ".",
  s3a: "On your phone, go to", s3b: "or scan this code.", s4: "Tap a picture. It turns up on the TV in a few seconds.", s4b: "That is how it works on the day.",
  scan: "Scan to open the phone demo", tv: "Open the TV demo", phone: "Open the phone demo",
  wifi: "The TV and your phone do not need the same wifi. Each only needs internet.",
  sample: "Sample pictures only. Nothing you tap is kept for long, and nobody can add their own words or photos to the demo.",
  },
  share: {
    label: "Send it on", sms: "Text", email: "Email", qr: "QR code",
  },
  plans: {
    pick: "Our pick", freeUntil: "Free until 31 January", then: "then {price}", fromFeb: "from 1 February", always: "always", bestFor: "Best for: {who}",
    onlineFromPublish: "{time} online from publishing", onlineAfter: "Online until {time} after the event", people: "{n} people", photos: "{n} photos", aiWrites: "{n} AI writes",
    lastKeepsake: "Full-quality download, no in2min2 badge", lastPopup: "Every design, envelope and music", lastSeason: "Everything in Free", lastOther: "Everything in Season",
    durations: { d14: "14 days", d90: "90 days", m6: "6 months", m12: "12 months" },
    best: { popup: plan("popup").bestFor, season: plan("season").bestFor, half_year: plan("half_year").bestFor, keepsake: plan("keepsake").bestFor },
  },
  pricing: {
    terms: "terms",
    months: {
      January: "January", February: "February", March: "March", April: "April", May: "May", June: "June",
      July: "July", August: "August", September: "September", October: "October", November: "November", December: "December",
    } as Record<string, string>,
  },
  chat: {
    starters: ["How do I send my invitation?", "How much does it cost?", "How do guests add photos?"],
    nudge: "Questions? Ask me.", fab: "Ask AI", fabLabel: "Ask the in2min2 helper", dialog: "in2min2 helper", title: "in2min2 helper", close: "Close the helper", hideNudge: "Hide this",
    hello: "Hello! I’m the in2min2 helper, an AI. Ask me how to do something. I can’t see your account.", thinking: "Thinking…", writing: "Writing",
    person: "Talk to a person", placeholder: "Type your question", questionLabel: "Your question", send: "Send",
    foot: "AI can be wrong. Please don’t type passwords or personal details.",
    failed: "That didn’t send. Please check your signal and try again, or talk to a person.", stopped: "The answer stopped part-way. Please try again, or talk to a person.",
  },
  langNote: {
    text: "This page was translated with AI and is being checked. The in2min2 app is in English, so button names stay in English.", link: "Read in English",
  },
  contact: {
    replyInEnglish: "We reply in English.",
  },
  kinds: { party: "Party", ...byName(KIND_PAGES, (k) => k.type) } as Record<string, string>,
  families: byName(FAMILIES, (f) => f.id),
};

export type SharedWords = typeof en;
export const SHARED_EN: SharedWords = en;

const SETS: Partial<Record<Lang, SharedWords>> = { en, ne: SHARED_NE, hi: SHARED_HI };
export const sharedWords = (lang: Lang): SharedWords => SETS[lang] ?? en;

// "Online until {time} after the event" with its value put in.
export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k: string) => String(values[k] ?? m));
