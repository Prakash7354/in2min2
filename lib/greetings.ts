// Seasonal greeting links (30 Dec 2026, owner's "Authentic Connection" idea, docs/PLAN-authentic-connection.md): a card with the
// envelope and a short wish, no date to reply to, no database and no sign-in. One entry in GREETINGS is one occasion: the page
// /g/{slug}?from=Name&to=Name is drawn from it, /g makes the link and the captions, and the preview picture for WhatsApp is
// public/greetings/{slug}-og.jpg (scripts/dev/make-greeting-og.mjs). The owner reads all wording, and the Nepali, before it is used.

import { applyLook, frameLook, MARIGOLD_CASCADE, NEW_YEAR_GALA, TAMANG_LHOSAR, TAMU_LHOSAR, type Look } from "@/app/new/kinds";
import { applyType, newDraft, type Draft } from "@/lib/draft";

export type GreetingLang = "en" | "ne";
type Words = Record<GreetingLang, string>;

export type Greeting = {
  slug: string;
  short: string;           // the short address: in2min2.com/g/{short}/{from}/{to}, and {short}-ne for Nepali
  kind: string;            // the event type whose colours and starting choices it wears (EVENT_TYPES key)
  look: Look;
  date: string;            // the day itself, YYYY-MM-DD
  name: Words;             // the occasion in the caption: "Tamu Lhosar"
  title: Words;            // the card's headline
  message: Words;          // the wish on the card
  label: Words;            // what the envelope says it is
  tags: string[];          // hashtags for a social post, at most six
  note?: string;           // for the owner: what to check
  wish?: Words;            // a longer, warmer wish for the page under the card
  fireworks?: boolean;     // a fireworks show once the envelope has opened (components/event/fireworks-show.tsx)
  menu?: string;           // how the maker lists it, when two occasions share a name
  emoji?: string;          // the one after the wish in the link preview (default the envelope)
  photo?: string;          // a picture for the card's arch and the sharing picture (the owner's own photo, /site/...)
  onlyEnglish?: boolean;   // no Nepali card (Lunar New Year, Valentine's): the maker offers English only
};

export const GREETINGS: Greeting[] = [
  {
    slug: "tamu-lhosar", short: "tamu", kind: "lhosar", look: TAMU_LHOSAR, date: "2026-12-30", photo: "/site/lhosar-s.webp",
    name: { en: "Tamu Lhosar", ne: "तमु ल्होसार" },
    title: { en: "Happy Tamu Lhosar", ne: "तमु ल्होसारको हार्दिक शुभकामना" },
    message: {
      en: "Wishing you and your family a joyful Tamu Lhosar. May the new year bring you good health, peace and happiness.",
      ne: "तपाईं र तपाईंको परिवारमा तमु ल्होसारको हार्दिक मङ्गलमय शुभकामना! नयाँ वर्षले सुस्वास्थ्य, शान्ति र खुसी ल्याओस्।",
    },
    label: { en: "Tamu Lhosar greeting", ne: "तमु ल्होसारको शुभकामना" },
    tags: ["#TamuLhosar", "#LhuLho", "#UKNepali", "#GurungCommunity", "#NepaliInUK", "#in2min2"],
    note: "Tamu (Gurung) art only; never mix with Tamang. The owner's hashtags had a year (2083): left out because the Tamu year is not the Bikram year.",
  },
  {
    slug: "happy-new-year", short: "ny", kind: "new-year", look: NEW_YEAR_GALA, date: "2027-01-01", menu: "Happy New Year (fireworks)", emoji: "🎆", fireworks: true,
    name: { en: "New Year", ne: "नयाँ वर्ष" },
    title: { en: "Happy New Year", ne: "नयाँ वर्षको हार्दिक शुभकामना" },
    message: {
      en: "Wishing you a happy and healthy New Year.",
      ne: "नयाँ वर्षमा सुस्वास्थ्य, शान्ति र खुसी मिलोस्।",
    },
    wish: {   // the owner's own words, 31 Dec 2026
      en: "On this auspicious occasion of the New Year, heartfelt auspicious wishes for happiness, peace, prosperity, good health, and continuous progress to you and your entire family! May this New Year bring new hope, enthusiasm, and countless joys into your life.",
      ne: "नयाँ वर्षको पावन अवसरमा यहाँ र यहाँको सम्पूर्ण परिवारमा सुख, शान्ति, समृद्धि, सु-स्वास्थ्य र उत्तरोत्तर प्रगतिको हार्दिक मङ्गलमय शुभकामना! यो नयाँ वर्षले तपाईंको जीवनमा नयाँ आशा, उमङ्ग र अनगिन्ती खुसीहरू लिएर आओस्।",
    },
    label: { en: "New Year greeting", ne: "नयाँ वर्षको शुभकामना" },
    tags: ["#HappyNewYear", "#NewYear", "#FamilyCelebrations", "#in2min2"],
  },
  {
    slug: "new-year-2027", short: "ny27", menu: "New Year 2027 (black and diamonds)", kind: "new-year", look: frameLook("jw_deco"), date: "2027-01-01",
    name: { en: "New Year", ne: "नयाँ वर्ष" },
    title: { en: "Happy New Year 2027", ne: "नयाँ वर्ष 2027 को शुभकामना" },
    message: {
      en: "Wishing you and your family a happy, healthy and peaceful 2027, with plenty of good moments together.",
      ne: "तपाईं र तपाईंको परिवारमा नयाँ वर्ष 2027 को हार्दिक शुभकामना! यो वर्ष सुस्वास्थ्य, शान्ति र खुसीले भरिपूर्ण होस्।",
    },
    label: { en: "New Year greeting", ne: "नयाँ वर्षको शुभकामना" },
    tags: ["#HappyNewYear2027", "#UKFamilies", "#FamilyCelebrations", "#DigitalInvitation", "#in2min2"],
  },
  {
    slug: "sonam-lhosar", short: "sonam", kind: "lhosar", look: TAMANG_LHOSAR, date: "2027-02-07",
    name: { en: "Sonam Lhosar", ne: "सोनाम ल्होसार" },
    title: { en: "Happy Sonam Lhosar", ne: "सोनाम ल्होसारको हार्दिक शुभकामना" },
    message: {
      en: "Wishing you and your family a happy and peaceful Sonam Lhosar. May the new year bring good health and happiness to your home.",
      ne: "तपाईं र तपाईंको परिवारमा सोनाम ल्होसारको हार्दिक मङ्गलमय शुभकामना! नयाँ वर्षले घरमा सुस्वास्थ्य र खुसी ल्याओस्।",
    },
    label: { en: "Sonam Lhosar greeting", ne: "सोनाम ल्होसारको शुभकामना" },
    tags: ["#SonamLhosar", "#TamangLhosar", "#UKNepali", "#NepaliCulture", "#in2min2"],
    note: "Tamang art (Sonam Lhosar, Sun 7 Feb 2027: Nepal's Home Ministry list 24 Magh 2083; Hamro Patro agrees). Gyalpo Lhosar is a different day (Tue 9 Mar 2027) and not made yet. Hashtags had 2083 in the owner's brief: left out.",
  },
  {
    slug: "maghe-sankranti", short: "maghe", kind: "community", look: MARIGOLD_CASCADE, date: "2027-01-15", emoji: "🪔",
    name: { en: "Maghe Sankranti", ne: "माघे सङ्क्रान्ति" },
    title: { en: "Happy Maghe Sankranti", ne: "माघे सङ्क्रान्तिको हार्दिक शुभकामना" },
    message: {
      en: "Wishing you and your family a warm and happy Maghe Sankranti. May the new month bring good health, togetherness and sweet moments.",
      ne: "तपाईं र तपाईंको परिवारमा माघे सङ्क्रान्तिको हार्दिक मङ्गलमय शुभकामना! नयाँ महिनाले सुस्वास्थ्य, एकता र मीठा क्षणहरू ल्याओस्।",
    },
    wish: {
      en: "On this first day of Magh, may your table be warm with ghee, sesame sweets and yam, and your home full of family and friends. Wishing you good health, peace and happiness all through the month.",
      ne: "माघको पहिलो दिनमा तपाईंको भान्सा घ्यू, चाकु, तरुल र तिलका लड्डुले भरिपूर्ण होस्, र घर परिवार तथा साथीभाइले रमाइलो होस्। पूरै महिना सुस्वास्थ्य, शान्ति र खुसी मिलिरहोस्।",
    },
    label: { en: "Maghe Sankranti greeting", ne: "माघे सङ्क्रान्तिको शुभकामना" },
    tags: ["#MagheSankranti", "#Magh", "#NepaliCulture", "#UKNepali", "#in2min2"],
    note: "Fri 15 Jan 2027 (Magh 1, 2083; officeholidays.com, the sun enters Makara about 9:29 pm on 14 Jan Kathmandu time). The Nepali and the foods are mine: Gemini and the owner check them.",
  },
  {
    slug: "lunar-new-year", short: "lny", kind: "community", look: frameLook("lunar"), date: "2027-02-06", emoji: "🧧", onlyEnglish: true,
    name: { en: "Lunar New Year", ne: "Lunar New Year" },
    title: { en: "Happy Lunar New Year", ne: "Happy Lunar New Year" },
    message: {
      en: "Wishing you and your family good health, happiness and good fortune in the year ahead.",
      ne: "Wishing you and your family good health, happiness and good fortune in the year ahead.",
    },
    wish: {
      en: "May the new year bring your family closer, fill your home with joy and your table with good food. Wishing you a peaceful and prosperous Lunar New Year.",
      ne: "May the new year bring your family closer, fill your home with joy and your table with good food. Wishing you a peaceful and prosperous Lunar New Year.",
    },
    label: { en: "Lunar New Year greeting", ne: "Lunar New Year greeting" },
    tags: ["#LunarNewYear", "#HappyLunarNewYear", "#FamilyReunion", "#in2min2"],
    note: "Sat 6 Feb 2027. English only. Wording is mine: the owner checks it. Peonies and plum blossom frame.",
  },
  {
    slug: "valentines-day", short: "vday", kind: "engagement", look: frameLook("valentine"), date: "2027-02-14", emoji: "💕", onlyEnglish: true, menu: "Happy Valentine's Day",
    name: { en: "Valentine's Day", ne: "Valentine's Day" },
    title: { en: "Happy Valentine's Day", ne: "Happy Valentine's Day" },
    message: {
      en: "Sending you love today and every day.",
      ne: "Sending you love today and every day.",
    },
    wish: {
      en: "To the people who make life warmer: thank you for every kindness. Wishing you a day full of love, laughter and little surprises.",
      ne: "To the people who make life warmer: thank you for every kindness. Wishing you a day full of love, laughter and little surprises.",
    },
    label: { en: "Valentine's Day greeting", ne: "Valentine's Day greeting" },
    tags: ["#ValentinesDay", "#HappyValentinesDay", "#LoveAndFriendship", "#in2min2"],
    note: "Sun 14 Feb 2027. English only, for partners, family and friends alike. Red rose and peony frame.",
  },
];

export const greetingOf = (slug: string) => GREETINGS.find((g) => g.slug === slug || g.short === slug || `${g.short}-ne` === slug || `${g.short}-both` === slug);
/** "ny-ne" is the short address of the Nepali card. */
export const slugLang = (slug: string): GreetingLang | undefined => (GREETINGS.some((g) => `${g.short}-ne` === slug) ? "ne" : undefined);
/** "ny-both" shows English and Nepali on one card. */
export const slugDual = (slug: string): boolean => GREETINGS.some((g) => `${g.short}-both` === slug);

// Names in the short address: spaces are written as an underscore ("Prakash_Gurung"), "_" alone means no name.
const pathName = (v: string | undefined) => { try { return cleanName(decodeURIComponent(v ?? "").replace(/_/g, " ")); } catch { return ""; } };
/** From, To and language from the address: the short path first, the older ?from=&to=&lang= still works. */
export function readGreeting(slug: string, who: string[] | undefined, q: Record<string, string | string[] | undefined>): { from: string; to: string; lang: GreetingLang; dual: boolean } {
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  const from = pathName(who?.[0]) || cleanName(one(q.from) ?? one(q.f)), to = pathName(who?.[1]) || cleanName(one(q.to) ?? one(q.t));
  const ql = one(q.lang) ?? one(q.l);
  return { from, to, lang: slugLang(slug) ?? greetingLang(ql), dual: slugDual(slug) || ql === "both" };
}
/** The short link to send. */
export function greetingLink(g: Greeting, o: { from: string; to: string; lang: GreetingLang; dual?: boolean }): string {
  const enc = (n: string) => encodeURIComponent(cleanName(n).replace(/ /g, "_"));
  const from = cleanName(o.from), to = cleanName(o.to);
  const tail = from || to ? `/${from ? enc(from) : "_"}${to ? `/${enc(to)}` : ""}` : "";
  return `https://in2min2.com/g/${g.short}${o.dual ? "-both" : o.lang === "ne" ? "-ne" : ""}${tail}`;
}

export const cleanName = (v: unknown, max = 40): string => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max) : "");
export const greetingLang = (v: unknown): GreetingLang => (v === "ne" ? "ne" : "en");

// The draft behind a greeting: the occasion's own look, an envelope, and nothing that asks for a reply.
export function greetingDraft(g: Greeting, o: { from: string; to: string; lang: GreetingLang; dual?: boolean }): Draft {
  const base = applyLook(applyType(newDraft(), g.kind), g.look);
  const lang: GreetingLang = o.dual ? "en" : o.lang;
  const wordsIn = (l: GreetingLang) => ({
    card_headline: g.title[l], card_invite_body: g.message[l], landing_page_story: g.wish?.[l] ?? g.message[l],
    guest_note_box: o.from ? (l === "ne" ? `शुभकामनासहित, ${o.from}` : `With love, ${o.from}`) : "",
  });
  return {
    ...base,
    title: g.name[lang], stars: { relation: "", names: "" }, organiserName: o.from, date: g.date, startTime: "", endTime: "", venueName: "", venueAddress: "",
    credit: null, languages: o.dual ? ["en", "ne"] : [lang], cover: g.photo ?? null, coverFit: "fill", moreCovers: [], music: "", envelope: true, envFrom: o.from, envTo: o.to || (lang === "ne" ? "तपाईं र तपाईंको परिवार" : "You and your family"),
    toggles: { ...base.toggles, rsvp: false, countdown: false, schedule: false, menu: false, map_directions: false, photo_wall: false },
    wordsBy: "host",
    copy: { ...base.copy, ...wordsIn(lang), post_event_thank_you: "" },
    translation: o.dual ? { ...base.translation, ...wordsIn("ne"), post_event_thank_you: "" } : base.translation,
  };
}

// What the link shows in WhatsApp and the like (owner, 31 Dec 2026: special, so it is opened): the wish, who it is from, and a reason to tap.
export function greetingPreview(g: Greeting, from: string, lang: GreetingLang, to = "", dual = false): { title: string; description: string } {
  const e = g.emoji ?? "💌";
  if (dual) return { title: `${e} ${g.title.en}${to ? `, ${to}` : ""}! ${g.title.ne}${from ? ` · ${from}` : ""}`, description: "Tap to open your envelope ✨ खाम खोल्न थिच्नुहोस्। A special wish is waiting inside." };
  return lang === "ne"
    ? { title: `${e} ${g.title.ne}${to ? `, ${to}` : ""}!${from ? ` ${from} बाट एउटा सानो उपहार` : ""}`, description: "खाम खोल्न थिच्नुहोस् ✨ भित्र तपाईंका लागि एउटा विशेष सन्देश पर्खिरहेको छ।" }
    : { title: `${e} ${g.title.en}${to ? `, ${to}` : ""}!${from ? ` A little surprise from ${from}` : ""}`, description: "Tap to open your envelope ✨ A special wish is waiting inside." };
}

// Ready-made captions (owner's brief, 30 Dec 2026). No prices and no sales pitch in the message itself.
export type CaptionKind = "personal" | "group" | "social";
export function caption(g: Greeting, kind: CaptionKind, lang: GreetingLang, o: { link: string; guest?: string; founder?: boolean }): string {
  const ev = g.name[lang], guest = o.guest?.trim();
  if (lang === "ne") {
    if (kind === "personal") return `${ev} को हार्दिक शुभकामना${guest ? ` ${guest} जी` : ""}! तपाईं र परिवार सबैमा सुस्वास्थ्य र खुसीको कामना। तपाईंका लागि सानो अनलाइन कार्ड बनाएको छु — कुनै एप वा साइन इन चाहिँदैन, लिङ्क थिचेर खाम खोल्नुहोला है: ${o.link}${o.founder ? "\n\nम यो सानो वेबसाइट (in2min2.com) परिवारका निमन्त्रणा र शुभकामनाका लागि बनाउँदै छु — कार्डले मुस्कान ल्याओस्!" : ""}`;
    if (kind === "group") return `समूहका सबै जनामा ${ev} को हार्दिक मङ्गलमय शुभकामना! सबैका लागि सानो अनलाइन शुभकामना कार्ड बनाएको छु — कुनै एप वा साइन इन चाहिँदैन, लिङ्क थिचेर खाम खोल्नुहोस्: ${o.link}${o.founder ? "\n\nम यो सानो वेबसाइट (in2min2.com) परिवारका निमन्त्रणा र शुभकामनाका लागि बनाउँदै छु — कार्डले मुस्कान ल्याओस्!" : ""}`;
    return `${ev} को हार्दिक शुभकामना!\n\nयो सानो कार्ड मैले यसैले बनाएँ कि बेलायत र नेपालमा रहेका हजुरबा-हजुरआमा र नातिनातिनाहरू एउटै लिङ्कमा उत्सव मनाउन सकून् — कुनै एप वा साइन इन चाहिँदैन। खाम खोल्नुहोस्: ${o.link}\n\nआफ्नै परिवारको कार्यक्रमका लागि बनाउन चाहनुहुन्छ भने २ मिनेट लाग्छ। तपाईंको विचार तल लेख्नुहोला।\n\n${g.tags.join(" ")}`;
  }
  if (kind === "personal") return `Wishing you and your family a very happy ${ev}${guest ? `, ${guest}` : ""}! I made a little interactive card for you — just tap the link and open the envelope (no app or sign-in needed): ${o.link}${o.founder ? "\n\nI've been building this small UK site (in2min2.com) for family invitations and greetings — hope this card brings a smile!" : ""}`;
  if (kind === "group") return `Wishing everyone a joyful and peaceful ${ev}! I made a little interactive greeting card for the group — tap the link to open the envelope (no app or login needed): ${o.link}${o.founder ? "\n\nI've been building this small UK site (in2min2.com) for family invitations and greetings — hope this card brings a smile!" : ""}`;
  return `Happy ${ev}!\n\nI made this little card because I wanted grandparents and grandchildren, in the UK and in Nepal, to be able to share a celebration on one link — no app, no sign-in. Open the envelope: ${o.link}\n\nIf you'd like to make one for your own family event, it takes about two minutes. Tell me what you think below.\n\n${g.tags.join(" ")}`;
}

/** English and Nepali in one message: the link appears once, at the end of the English part. */
export function captionBoth(g: Greeting, kind: CaptionKind, o: { link: string; guest?: string; founder?: boolean }): string {
  const en = caption(g, kind, "en", o);
  const ne = caption(g, kind, "ne", { ...o, link: "§LINK§" }).replace(/\s*[:：]\s*§LINK§/, "।").replace("§LINK§", "");
  return `${en}\n\n${ne}`;
}

// The envelope's own words for a greeting, so nothing on it says "invited".
export const greetingWords = (g: Greeting, lang: GreetingLang) => ({
  label: g.label[lang],
  kicker: lang === "ne" ? "तपाईंका लागि शुभकामना" : "A greeting for you",
  tap: lang === "ne" ? "खोल्न जहाँसुकै थिच्नुहोस्" : "Tap anywhere to open",
});
