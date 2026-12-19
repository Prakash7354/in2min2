// What in2min2 is, said once and used everywhere a reader or a machine looks
// (owner, 23 Nov 2026: "AI referral"): the home page's questions, the
// structured facts (JSON-LD) in the home page for Google, Bing and AI
// assistants, and /llms.txt, a plain summary for AI assistants. Prices come
// from PLANS, so they can't drift from the prices page. Only say what's built.

import { DRAFT } from "@/components/legal/legal-page";
import { FESTIVE_UNTIL, PLANS, formatPence, onlineWords, plan } from "@/lib/catalog";
import { KIND_PAGES } from "@/lib/kind-pages";

export const SITE = "https://in2min2.com";
const CONTACT = "hello@in2min2.com";

// One sentence that says what in2min2 is, the way an AI assistant would quote it.
// The short line for search results, sharing and the top of the page (owner, 23 Nov 2026).
export const TAGLINE = "in2min2 makes organising your event simple: a beautiful invitation in two minutes, replies counted for you, and everyone’s photos on one link. Free to start.";
// What search results show under the home page's title (owner, 10 Dec 2026).
export const META_DESCRIPTION = "Make a beautiful invitation card on your phone in 2 minutes. No design skills needed: tap, preview and send. Replies and photos in one place. Free to start.";
export const WHAT_IT_IS = "in2min2 makes organising your event simple, quick and affordable. "
  + "Make a beautiful invitation on your phone in about two minutes and share one link on WhatsApp, Viber or anywhere. "
  + "Guests reply in a tap, find the plan and directions, and share their photos, and you see every reply counted in one place.";

// The home page's "Good to know" (also in the structured facts, as a FAQ).
export const QUESTIONS = [
  { q: "What is in2min2?", a: `${WHAT_IT_IS} Nothing to download, free to start, and you can stop whenever you like. Made in the UK, for families and communities of every culture.` },
  { q: "Is it really free?", a: "Yes. Until 31 January 2027 every family page is free, with up to 300 people and 300 photos, online until 90 days after your event. From 1 February the Free plan is free for ever: up to 100 people and 25 photos, online for 14 days from the day you publish. Paid plans, from £9, add more people and photos and keep your page online until 90, 6 or 12 months after the event. Memorials are always free." },
  { q: "Do my guests need an app or an account?", a: "No. They open your link on any phone, tablet or computer. Only you, the host, sign in, with a code we email you." },
  { q: "Is there an app to download?", a: "You don’t need one. in2min2 works in your browser on a phone, tablet or computer, with nothing to download from a shop. If you like, you can add it to your home screen from your browser, so it opens like an app with its own icon, and take it off again by pressing and holding the icon. Your events stay in your account. Guests never install anything." },
  { q: "Which cultures and celebrations is it made for?", a: "Every culture. Weddings with mehndi, sangeet and haldi, Pasni (Annaprashan), Bratabandha, naming ceremonies, Lhosar, birthdays, Christmas, reunions and regimental days each come with their own questions, designs and ready-made words. For Diwali, Eid, Vaisakhi, Holi or Lunar New Year, choose a party or community event and name it your way." },
  { q: "Which languages can I use?", a: "English and Nepali are ready, in Nepali script or in English letters. Hindi and Punjabi (in their own script or in English letters), Gujarati, Bengali, Tamil, Tagalog, Polish, Romanian, Portuguese, Spanish and Italian are in beta. You can put two languages on one invitation." },
  { q: "Can I ask guests to reply by a certain date?", a: "Yes, and every invitation does it for you. The card says “Please reply by” with a date, right by the Reply button, and the page says it again above the reply buttons. We suggest a date from how far away your event is, and you can choose 3 days, 5 days, 1, 2 or 3 weeks or a month before, pick any date on the calendar, or leave it out. Anyone who says Maybe is asked for a firm answer by then. If someone opens the invitation after that date, it stays on the card with a note asking them to check with you before they reply, so your planning is respected." },
  { q: "Can I put “Daughter of / Son of” and the parents’ names on the invitation?", a: "Yes. For weddings and engagements there are two sides, “Daughter of” and “Son of”, each with the parents’ names, as on printed cards. Pasni, Bratabandha and birthdays have one, “Son of”, and you can change the words. It only appears for the events where it makes sense, and stays hidden until you type a name." },
  { q: "Can I print a programme for the day?", a: "Yes. It fills itself in from what you have typed: names, date, place, welcome words, programme and menu. It is four pages, to fold from one sheet of A4. Choose black and white, a gold line border with your colour, or, with some invitation designs, matching flowers, with or without calligraphy. Then print it or save it as a PDF." },
  { q: "Can I start with my guest list, and invite a whole community group?", a: "Yes, if you want to; a list is never needed. There’s a quick link on the home page to start one before you’ve even picked a design, and it needs no sign-in. Add or paste your names before anything else is ready, and when you publish they become personal invitations. For a community group, send one link to your contact there: each family replies for itself, and you see which group each reply came from." },
  { q: "Can I see who hasn’t replied, and remind them?", a: "Yes, for personal invitations. The Reply dashboard lists who hasn’t replied, and one tap opens a gentle reminder to that guest in your own WhatsApp, with their own link. in2min2 never messages your guests itself." },
  { q: "Can guests tell me about food needs?", a: "Yes. When they reply, guests can tick vegetarian, vegan, halal, gluten-free, nut allergy or dairy-free. You see the totals for the caterer and can copy the numbered list. You can switch the question off." },
  { q: "How is it different from a WhatsApp group or a paper card?", a: "A paper card can’t collect replies, and in a WhatsApp group the replies get lost in the chat. With in2min2 each guest replies on the page, and you see who is coming, how many people and their messages in one numbered list. The same link then shows the day plan, directions and everyone’s photos." },
  { q: "Can I still use WhatsApp, Viber or text messages?", a: "Yes, that’s how most people share it. Send your link in a WhatsApp, Viber or text message, or in a group chat, and guests tap it to open the invitation. in2min2 even gives you ready-made messages for each step, from the invitation to the reminder and the thank-you. For a personal touch, send each guest their own link." },
  { q: "Can I see what guests will get before I send it?", a: "Yes. Each ready-made message shows roughly how it will look in WhatsApp, and you can open the envelope and page first. Before your first send, a short check shows the name, date, time, place and reply-by date." },
  { q: "Can I change things after I’ve sent the link?", a: "Yes, any time. Change the time, the place or the words and press Update. The link stays the same." },
  { q: "How long does my page stay online, and can I close it sooner?", a: "Your page is live from the moment you publish. Until 31 January 2027 it stays online until 90 days after your event, free. From 1 February the Free plan keeps it for 14 days from publishing, and a paid plan keeps it until 90 days, 6 months or 12 months after the event. You can close it at any time, without asking: open your event, tap Settings, then Close the page now. You can open it again within 30 days." },
  { q: "Who can see my event?", a: "Only people you send the link to. For a private event, each guest gets their own link with their name on the envelope. For a public event, such as a mela or a tournament, you can also choose Show on Google, so people can find it by searching. Guests’ photos are never shown on Google." },
  { q: "Can I use it for a big community event?", a: "Yes. Make the event page, share the programme, post updates on the day and collect photos. Ticketing, stalls and sponsors are coming soon." },
  { q: "How do I get help?", a: `Email ${CONTACT} and a real person will reply.` },
];

const FAMILY_PLANS = PLANS.filter((p) => ["popup", "season", "half_year", "keepsake"].includes(p.key));
const limits = (p: (typeof PLANS)[number]) =>
  `${onlineWords(p)}, up to ${p.guestLimit?.toLocaleString("en-GB")} people and ${p.photoLimit?.toLocaleString("en-GB")} photos`;

// The price Offers, as schema.org data, for the home page (inside the app) and the prices page. They repeat what the
// prices page says: the numbers come from PLANS.
export function offersFor(now: number) {
  const festive = plan("festive");
  return [
    ...(now < FESTIVE_UNTIL ? [{ "@type": "Offer", name: "Festive launch", price: "0.00", priceCurrency: "GBP", validThrough: "2027-01-31",
      description: `Every family event made before 31 January 2027, ${limits(festive)}.` }] : []),
    ...FAMILY_PLANS.map((p) => ({ "@type": "Offer", name: p.name, price: (p.pricePence / 100).toFixed(2), priceCurrency: "GBP", description: `${limits(p)}.` })),
    { "@type": "Offer", name: "Memorials and funerals", price: "0.00", priceCurrency: "GBP", description: "Free, with no need to ask. Online until 90 days after the day." },
  ];
}

// Structured facts for the prices page (/pricing): the same offers as a catalogue, so search engines and AI assistants
// can quote the prices from the page itself.
export function pricingJsonLd(now: number) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${SITE}/pricing#page`, url: `${SITE}/pricing`, name: "Prices and fair fees", inLanguage: "en-GB",
        isPartOf: { "@id": `${SITE}/#website` }, mainEntity: { "@id": `${SITE}/pricing#prices` } },
      { "@type": "OfferCatalog", "@id": `${SITE}/pricing#prices`, name: "in2min2 prices (UK pounds, paid once per event)", itemListElement: offersFor(now) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "in2min2", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Prices and fair fees", item: `${SITE}/pricing` },
      ] },
    ],
  };
}

// Structured facts for the home page (schema.org JSON-LD). They repeat what
// the page itself says; search engines ignore facts that aren't on the page.
export function siteJsonLd(now: number) {
  const org = { "@id": `${SITE}/#org` };
  const offers = offersFor(now);
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", ...org, name: "in2min2", alternateName: ["In2Min2", "in 2 min 2"], url: `${SITE}/`,
        logo: `${SITE}/brand/icon-512.png`, email: CONTACT, slogan: "Create, invite, celebrate", description: TAGLINE, areaServed: "GB" },
      { "@type": "WebSite", "@id": `${SITE}/#website`, name: "in2min2", url: `${SITE}/`, inLanguage: "en-GB", publisher: org },
      { "@type": "WebApplication", "@id": `${SITE}/#app`, name: "in2min2", url: `${SITE}/new`, description: WHAT_IT_IS,
        applicationCategory: "LifestyleApplication", installUrl: `${SITE}/help/add-to-home-screen`, operatingSystem: "Any (works in a web browser)", inLanguage: ["en-GB", "ne"],
        publisher: org, offers,
        featureList: ["Online invitations and event pages", "Add to your home screen like an app, with no app store", "Replies (RSVP) with numbers, food needs and places left", "Personal invitation links with each guest's name",
          "AI writer in English and Nepali", "Day plan, menu, map and directions", "Guests' photo wall and live comments", "TV slideshow with a QR code", "Thank-you page after the event"] },
      { "@type": "FAQPage", "@id": `${SITE}/#questions`, mainEntity: QUESTIONS.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) },
    ],
  };
}

// /llms.txt: a plain summary for AI assistants (the llms.txt convention).
export function llmsText(now: number): string {
  const festive = plan("festive");
  const prices = [
    ...(now < FESTIVE_UNTIL ? [`- **Festive launch:** every family event made before 31 January 2027 is free, ${limits(festive)}.`] : []),
    ...FAMILY_PLANS.map((p) => `- **${p.name}:** ${p.pricePence ? formatPence(p.pricePence) : "free"}, ${limits(p)}.`),
    "- More people: £3 for each extra 100.",
    "- Memorials and funerals are free.",
  ];
  const links = [
    `- [Home page](${SITE}/): what in2min2 does, with real example invitations`,
    `- [Make an event](${SITE}/new): the builder; free to try, and no sign-in is needed until you use the AI writer or publish`,
    `- [How it works](${SITE}/new/guide): a two-minute guide`,
    `- [Help library](${SITE}/help): step-by-step answers to every how-to, from the first invitation to photos, plans and privacy`,
    `- [This summary and every help article in one file](${SITE}/llms-full.txt)`,
    `- [Add in2min2 to your home screen](${SITE}/help/add-to-home-screen): how to install it as an app on iPhone, Android or a computer, and how to remove it (${SITE}/help/remove-the-app)`,
    ...(DRAFT ? [] : [`- [Prices](${SITE}/pricing)`, `- [Privacy](${SITE}/privacy)`, `- [Terms](${SITE}/terms)`]),
  ];
  return `# in2min2

> ${TAGLINE}

${WHAT_IT_IS} Made in the UK for families and communities of every culture: English and Nepali are ready, and Hindi, Punjabi, Gujarati, Bengali, Tamil and more are in beta.

## What hosts and guests get

- The host answers a few questions (mostly taps), picks a look, and the AI writer drafts the words in English, Nepali or both. The host checks every word before publishing.
- There is no app to download from a store: in2min2 is a website. Hosts can add it to their phone's home screen (iPhone: Share, then Add to Home Screen; Android: the browser menu, then Install app) or install it on a computer, so it opens like an app with its own icon, and remove it any time by pressing and holding the icon. Removing it never deletes events. Guests never install anything.
- Guests open one link on any phone. No app and no account. With a personal link, they open an envelope with their own name on it.
- Optional guest list from the start: the host types or pastes names before publishing; they become personal invitations. A community group gets one group link, the envelope is addressed to the group, each family replies for itself, and each reply is labelled with the group. One person can be given a title (Mr, Mrs, Ms, Miss, Dr, Mr & Mrs) for their envelope. The host then sends the personal invitations one guest at a time, each from their own WhatsApp.
- Weddings and engagements can show "Daughter of" and "Son of" with the parents' names under the couple's names; Pasni, Bratabandha and birthdays can show one "Son of" line. Hidden until names are typed.
- Guests reply yes, maybe or no, with how many people, a message and any food needs (vegetarian, vegan, halal, gluten-free, nut allergy, dairy-free). Every invitation card says "Please reply by" a date (set from how far away the event is, or chosen by the host: days or weeks before, or any calendar date).
- The host sees every reply, numbered, with totals in people, food needs, days to go and places left at the venue, and can copy the list for the caterer.
- For personal invitations the host also sees who has not replied, and can send each one a reminder with their own link from the host's own WhatsApp. in2min2 never messages guests.
- Printed programme: filled from the event’s details, a four-page folded card in three styles, to print at home or at a print shop, or save as PDF.
- On the day: the running order, the menu, a map with directions, a photo wall guests add to, live comments, and a TV slideshow with a QR code.
- Afterwards: a thank-you page and everyone's photos, and the host can send each guest a personal thank-you with their own link, one tap each from the Reply dashboard.

## Events it's made for

Birthdays, weddings and receptions, engagements, wedding anniversaries, Pasni (rice feeding), Bratabandha, family ceremonies, Christmas and New Year's Eve parties, reunions and regimental days, memorials and funerals, Lhosar (Tamu, Sonam and Gyalpo), melas and festivals, charity and community events, and work parties. For Diwali, Eid, Vaisakhi, Holi or Lunar New Year, hosts choose a party or community event and name it. Ticketing, stalls, sponsors and tournament scores for big community events are coming in early 2027.

## Languages

English and Nepali (Nepali script or English letters). Hindi and Punjabi (in their own script or in English letters), Gujarati, Bengali, Tamil, Tagalog, Polish, Romanian, Portuguese, Spanish and Italian are in beta. One invitation can show two languages.

## Prices (UK pounds)

${prices.join("\n")}

## Privacy

Event pages are open only to people with the link and are not listed by search engines, unless the host of a public event chooses to show theirs. Guests' photos are never listed. Replies and food needs are seen only by the hosts. Replies and photos are stored in the UK and Europe. No adverts and no tracking cookies.

## A page for each kind of event

${KIND_PAGES.map((k) => `- [${k.h1}](${SITE}/${k.type}): ${k.description}`).join("\n")}

## Links

${links.join("\n")}
- Contact: ${CONTACT} (a real person replies)
`;
}
