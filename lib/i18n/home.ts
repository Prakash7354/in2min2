// The home page's own words (app/page.tsx), in each website language
// (plan: docs/PLAN-website-languages.md, stage 2). A language without its own
// set uses English. Plain data: `b` is the bold start of a line, `t` the rest.
//
// Not here: words inside the components the home page uses (hero devices,
// gallery, WhySection, PlanCards, TrustBand, footer, FAQ in lib/site-facts.ts),
// and the "How it works" phone, which shows the builder app (always English).

import type { Lang } from "./locales";

export type Bold = { b: string; t: string };

export type HomeWords = {
  meta: { title: string };
  hero: { pill: string; h1: string; h1Accent: string; lead: Bold; start: string; seeGuests: string; noApp: string; listPre: string; listBold: string; listSub: string };
  strip: { label: string; items: Bold[] };
  how: { kicker: string; h2: string; lead: string; steps: { title: string; line: string }[]; tryIt: string };
  invitations: { kicker: string; h2: string; lead: string; values: Bold[]; lines: Record<string, string> };
  words: { kicker: string; h2: string; lead: string; ticks: Bold[] };
  bigDays: { kicker: string; h2: string; lead: string; ticks: Bold[]; label: string; wedding: string; engagement: string; anniversary: string };
  onTheDay: { kicker: string; h2: string; lead: string; ticks: Bold[]; tryH3: string; tryLead: string };
  after: { kicker: string; h2: string; lead: string; ticks: Bold[] };
  bigger: { kicker: string; h2: string; lead: string; soon: string[]; soonPre: string; soonPost: string; photoAlt: string };
  prices: {
    kicker: string; h2: string; lead: string; offerTag: string; offerH: string; offerText: string; start: string; fromH3: string;
    more: (pack: string) => string;
    payH: string; paySub: string; payLabel: string; stripePre: string; stripePost: string; payTicks: string[];
  };
  why: { kicker: string; h2: string; leads: string[]; logoAlt: string; logoH3: string; meanings: Bold[] };
  questions: { kicker: string; h2: string };
  final: { h2: string; lead: string; start: string };
};

const en: HomeWords = {
  meta: { title: "in2min2 · Easy online invitations with RSVP and photos" },
  hero: {
    pill: "Free until 31 January 2027",
    h1: "Create. Invite. ", h1Accent: "Celebrate.",
    lead: { b: "Your event online in two minutes.", t: " One link on WhatsApp, Viber or Facebook. Replies, photos and messages all come back to one place." },
    start: "Start free",
    seeGuests: "See what your guests get",
    noApp: "No app to download. Works on any phone.",
    listPre: "Planning an event? ", listBold: "Start your guest list", listSub: "Free. No sign-in needed.",
  },
  strip: {
    label: "What you get",
    items: [
      { b: "Your languages", t: " English, Nepali, Hindi, Punjabi and more" },
      { b: "AI writer", t: " Your first draft in seconds" },
      { b: "On the day", t: " Photos, comments and the TV wheel" },
      { b: "Fair price", t: " Free to start, from £9 to keep longer" },
    ],
  },
  how: {
    kicker: "How it works", h2: "Four simple steps",
    lead: "You don’t need to be good with computers. The builder asks one thing at a time, and most answers are a tap.",
    steps: [
      { title: "Choose your event", line: "Birthday, wedding, mehndi, Pasni, a Diwali or Eid party, Lhosar or a tournament. Each one comes with the right questions." },
      { title: "Answer a few questions", line: "Mostly taps: names, the date and the place. Then pick a look you like." },
      { title: "Let the AI write it", line: "In English, your language or both, warm, fun or formal. You check every word." },
      { title: "Share and celebrate", line: "Send one link. Guests open an envelope with their name on it, reply, and add photos on the day." },
    ],
    tryIt: "Try it now, it’s free",
  },
  invitations: {
    kicker: "The invitations", h2: "Invitations that look made for you",
    lead: "This is what your guests get on their phone: a card they open like an envelope, with the date, the place and a reply button. Pick one you love and try it free. Nothing is sent until you press Publish.",
    values: [
      { b: "Looks designed", t: "Rich colours, borders and lettering, ready in two minutes." },
      { b: "Fun to open", t: "An envelope, a seal and music, then your page." },
      { b: "Easy for everyone", t: "One link on WhatsApp. Guests reply in one tap, and you see every answer." },
    ],
    // The one line under each kind's invitation: what the host gets (owner, 9 Dec 2026). The gallery's order is GALLERY in app/page.tsx.
    lines: {
      wedding: "Every ceremony on one link, in the languages your guests read, for hundreds of people.",
      birthday: "Looks like a party before it starts. Music, cake and everyone’s photos.",
      pasni: "The day plan, the menu and Nepali beside English, on one page.",
      anniversary: "Twenty-five years or fifty: a card worth keeping.",
      christmas: "A warm card that opens like a real envelope.",
      engagement: "Announce it beautifully, then watch the replies come in.",
      "new-year": "Count down together, wherever everyone is.",
      party: "House-warming, graduation, or just because.",
      bratabandha: "A sacred day, shown with the care it deserves.",
      ceremony: "Pujas and naming days, simple to send to every relative.",
      lhosar: "Tamu, Sonam and Gyalpo Lhosar, for the whole community.",
      reunion: "Old friends, one link, a day to remember.",
      corporate: "A smart invitation, and a head count for the venue.",
      mela: "The programme, the stalls and the music in one place.",
      sport: "Teams, fixtures and supporters, with photos on the day.",
      charity: "Show the cause, count the guests, thank your helpers.",
      community: "Meetings and gatherings with a clear count of who is coming.",
      memorial: "Gentle and respectful, and always free.",
    },
  },
  words: {
    kicker: "Your words, your way", h2: "Written for you, in your languages",
    lead: "The AI writes your invitation in seconds. Then you make it yours.",
    ticks: [
      { b: "Two languages on one card,", t: " for example English with Nepali, Hindi or Punjabi underneath, so grandparents and grandchildren can both read it." },
      { b: "Choose the tone:", t: " warm, formal, fun or festive." },
      { b: "Ready to send:", t: " messages for WhatsApp, Facebook and text, with the right link, for each step from the invitation to the thank-you." },
      { b: "You’re in charge.", t: " The AI only suggests. Nothing goes live until you check it and press Publish." },
    ],
  },
  bigDays: {
    kicker: "The big days", h2: "Made for big celebrations",
    lead: "Weddings, receptions, engagements and milestone anniversaries bring hundreds of guests and more than one event. in2min2 keeps it all on one link, and looks the part.",
    ticks: [
      { b: "Every event, one link:", t: " mehndi, sangeet, haldi, the ceremony and the reception, each with its own day, time and place." },
      { b: "Every guest by name:", t: " personal invitations with their name on the envelope, and replies counted in people, with food needs for the caterer." },
      { b: "Both families, both languages:", t: " English with Nepali, Hindi or Punjabi on the same invitation." },
      { b: "On the day:", t: " everyone’s photos on the big screen at the reception, your photographer’s work with their name, and a thank-you page to keep." },
      { b: "Room for everyone:", t: " plans for 300, 400 or 500 guests, more at £3 for each 100, and your page and photos kept for up to 12 months." },
    ],
    label: "A wedding invitation opening, then the whole page, as guests see it",
    wedding: "See wedding pages", engagement: "Engagements", anniversary: "Anniversaries",
  },
  onTheDay: {
    kicker: "On the day", h2: "Everyone joins in",
    lead: "Guests add photos from their own phones. No app, no sign-up.",
    ticks: [
      { b: "The photo wheel:", t: " everyone’s photos turn on a wheel. Tap the heart to love one." },
      { b: "Comments and cheers", t: " float up live, like on a video." },
      { b: "On the big screen:", t: " go to in2min2.com/tv on the venue’s TV or a laptop and type your code. No cables, no app, and a QR code so more guests join in." },
      { b: "Updates:", t: " “Food is served”, “Car park full”: guests see it straight away." },
    ],
    tryH3: "Try it on a TV, right now",
    tryLead: "This is the real thing, with sample pictures. You can run it on any TV or laptop and your own phone.",
  },
  after: {
    kicker: "Afterwards", h2: "A memory to keep",
    lead: "The day after, your page turns into a thank-you page by itself, with your message and everyone’s photos in one gallery. Most events just go quiet the next day; this one doesn’t have to.",
    ticks: [
      { b: "Thank each guest by name,", t: " with your words and everyone’s photos, sent from the Reply dashboard, one tap each." },
      { b: "Save any photo", t: " to your phone, free." },
      { b: "Guests’ messages", t: " stay with the photos, to read again later." },
      { b: "Online until 90 days after the day,", t: " free. Longer plans from February." },
    ],
  },
  bigger: {
    kicker: "Bigger events", h2: "For societies, clubs and organisers",
    lead: "Melas, tournaments, charity days and cultural shows can already have their own page, programme, updates and photo wall.",
    soon: ["Online tickets", "Business stalls", "Sponsors", "Team entries and fixtures"],
    soonPre: "These are coming soon. Running a big event in 2027? Email ", soonPost: " and we’ll help you set it up.",
    photoAlt: "A football tournament with teams, tents and supporters",
  },
  prices: {
    kicker: "Prices", h2: "Prices", lead: "Pay once per event. No subscription.",
    offerTag: "Festive offer", offerH: "Completely free until 31 January 2027",
    offerText: "Every family event, for up to 300 people and 300 photos, online for 90 days after the day. No card needed.",
    start: "Start free", fromH3: "From 1 February 2027",
    more: (pack) => `Run out on the day? Add 100 people for ${pack}, or move up a plan and pay only the difference. Memorials are always free. Community events: a free page, and a small fee only on online ticket sales (coming soon).`,
    payH: "Safe, simple payments", paySub: "Paid plans open in February 2027", payLabel: "Ways to pay",
    stripePre: "Secure checkout by ", stripePost: ". Your card details go straight to Stripe: we never see them.",
    payTicks: ["Pay once per event, no subscription", "No card needed to start", "Cancel within 14 days, as UK law allows", "If we let you down, you may get your money back"],
  },
  why: {
    kicker: "Why we made in2min2", h2: "Your special day shouldn’t be hard work",
    leads: [
      "We love a good celebration. But planning one can be expensive and complicated. in2min2 helps you make the invitation, set the mood on the day, and keep the memories, without the cost and without the stress.",
      "We keep it simple, creative and fun, and we add new features all the time.",
    ],
    logoAlt: "The in2min2 logo: two people celebrating as they rise from an open envelope, with a heart on it and a swoosh around them",
    logoH3: "What our logo means",
    meanings: [
      { b: "The envelope:", t: " your invitation, shared with one link." },
      { b: "The two people:", t: " you and your guests, celebrating together." },
      { b: "The swoosh:", t: " quick. Your invitation is ready in about two minutes." },
      { b: "The heart:", t: " made with care, for the people you love." },
    ],
  },
  questions: { kicker: "Questions", h2: "Good to know" },
  final: { h2: "Ready when you are", lead: "Your first invitation takes about two minutes. It’s free.", start: "Start free" },
};

const SETS: Partial<Record<Lang, HomeWords>> = { en };

export const homeWords = (lang: Lang): HomeWords => SETS[lang] ?? en;
