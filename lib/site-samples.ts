// Sample invitations for the website (owner, 21 Nov 2026: real examples, not
// blank boxes). Made with the builder's own starting choices for each kind of
// event (applyType + the ready-made words), so what visitors see is exactly
// what the builder makes. Photos are the site's own (public/site).

import { applyLook, frameLook, designOf, DHAKA_WEAVE, HELPING_HANDS, FOOTBALL_TROPHY, MARIGOLD_CASCADE, MARIGOLD_RUBY, MARIGOLD_TORAN, TORAN_RUBY, HIMALAYAN_BLOOMS, HIMALAYAN_NIGHT, BIRTHDAY_BLOOMS, BLUE_GARDEN, BLUSH_ROSE, CRIMSON_DAHLIA, DAHLIA_RELIEF, DAHLIA_RELIEF_CORNERS, DAHLIA_RELIEF_CROWN, BALLOONS_BLUSH, BALLOONS_CHAMPAGNE, BALLOONS_MIDNIGHT, LANTERNS_EMERALD, LANTERNS_IVORY, LANTERNS_MIDNIGHT, BUBBLY_PEONIES_CHAMPAGNE, BUBBLY_PEONIES_MIDNIGHT, BUBBLY_ROSES_BLUSH, BUBBLY_ROSES_SKY, DISHES, kindOf, planFor, suggestedWords } from "@/app/new/kinds";
import type { EventCopy } from "@/lib/ai/copy";
import { FRAME_SETS, type FoodNeed, type FrameId } from "@/lib/catalog";
import { applyType, newDraft, toViewData, type Draft } from "@/lib/draft";
import type { EventViewData } from "@/lib/event-view";

// A date a few weeks ahead, so "Saturday 12 December" never looks out of date.
function saturdayAhead(weeks: number, from = new Date()): string {
  const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  d.setUTCDate(d.getUTCDate() + ((6 - d.getUTCDay() + 7) % 7 || 7) + weeks * 7);
  return d.toISOString().slice(0, 10);
}

// Any words given replace the ready-made ones, box by box.
type Choices = Partial<Omit<Draft, "copy">> & { copy?: Partial<EventCopy> };
function draftOf(kind: string, o: Choices, weeks = 3): Draft {
  const { copy, ...rest } = o;
  const base = applyType(newDraft(), kind);
  const d: Draft = { ...base, date: saturdayAhead(weeks), startTime: "18:00", venueName: "Community hall", wordsBy: "suggested", ...rest };
  return { ...d, copy: { ...suggestedWords(d), ...copy } };
}

export function heroSample(): EventViewData {
  return toViewData(heroDraft());
}
function heroDraft(): Draft {
  return draftOf("birthday", {
    // 23, as on the balloons in the photo; named for who the photo actually
    // shows at the centre, candle and all (owner, 27 Nov 2026).
    title: "Sagar’s 23rd birthday", stars: { relation: "The birthday star", names: "Sagar" }, milestone: "23rd",
    venueName: "Riverside Hall", cover: "/site/birthday-s.webp", coverFit: "fill", languages: ["en", "ne"], palette: "plum_foil", border: "bubbly_blooms", textStyle: "name_script", template: "classic",
    copy: { card_invite_body: "Come and celebrate Sagar’s 23rd birthday with us. There’ll be food, fun and cake, and we’d love you to be there." },
    translation: { card_headline: "", card_invite_body: "सागरको 23औँ जन्मदिनको उत्सवमा तपाईंलाई हार्दिक निमन्त्रणा छ। खाना, रमाइलो र केकको व्यवस्था हुनेछ। तपाईंको उपस्थितिले हामीलाई अझ खुसी बनाउनेछ।",
      landing_page_story: "", guest_note_box: "", post_event_thank_you: "" },
  });
}

// The two-language example for "Your words, your way": a rich red wedding
// card with a traditional gold border and three photos in a stack, as
// weddings matter most (owner, 21 Nov 2026; not the arch, used too often).
export function heroWedding(): EventViewData {
  return toViewData(weddingDraft());
}

// "Your words, your way" (owner, 23 Nov 2026: a different look and photo from
// the top's wedding): ivory and gold with golden roses, a wide photo, and
// Hindi under the English, as the site is for every culture.
export function wordsSample(): EventViewData {
  return toViewData(draftOf("wedding", { title: "Priya & Arjun", stars: { relation: "The couple", names: "Priya & Arjun" }, venueName: "The Manor House", startTime: "12:00",
    cover: "/site/pt-wedding-marigold-s.webp", coverFit: "fill", photoStyle: "arch", palette: "heirloom_ivory", textStyle: "gold_foil", border: "watercolour_frame", envColour: "ivory",
    languages: ["en", "hi"],
    copy: { card_headline: "Priya & Arjun", card_invite_body: "You are warmly invited.",
      landing_page_story: "", guest_note_box: "", post_event_thank_you: "" },
    translation: { card_headline: "प्रिया और अर्जुन का शुभ विवाह", card_invite_body: "आप सादर आमंत्रित हैं।",
      landing_page_story: "", guest_note_box: "", post_event_thank_you: "" },
  }, 6));
}

// "The big days" (owner, 23 Nov 2026: not the same as the other weddings):
// emerald and gold, and two days of events, so the auto-playing phone shows
// the envelope, then the whole page with the mehndi, sangeet, ceremony and
// reception, each with its own day, time and place, and the dinner menu.
export function bigDaySample(): EventViewData {
  const d = draftOf("wedding", { parents: [{ label: "Daughter of", names: "Mr Harpreet Gill\nMrs Jasleen Gill" }, { label: "Son of", names: "Mr Balwinder Sandhu\nMrs Kuldeep Sandhu" }],
    title: "Harleen & Jaspreet", stars: { relation: "The couple", names: "Harleen & Jaspreet" }, venueName: "The Grand Hall", startTime: "11:00",
    cover: "/site/pt-wedding-panjabi-s.webp", coverFit: "fill", photoStyle: "arch", palette: "emerald_gold", backdrop: "jali_emerald", border: "wedding_lines", envColour: "emerald",
    copy: { card_headline: "Harleen & Jaspreet are getting married", card_invite_body: "Two families, one celebration. Join us for the mehndi, the sangeet, our wedding and the reception." },
  }, 7);
  const friday = new Date(`${d.date}T12:00:00Z`);
  friday.setUTCDate(friday.getUTCDate() - 1);
  const fri = friday.toISOString().slice(0, 10);
  const menu = [{ course: "Starter", dish: "Samosas and pakoras" }, { course: "Main", dish: "Butter chicken" }, { course: "Main", dish: "Paneer tikka masala" }, { course: "Dessert", dish: "Gulab jamun" }];
  const functions = [
    { id: "b1", title: "Mehndi", date: fri, time: "16:00", place: "Our family home", note: "", meal: false, menu: [] },
    { id: "b2", title: "Sangeet", date: fri, time: "19:30", place: "Our family home", note: "", meal: false, menu: [] },
    { id: "b3", title: "Wedding ceremony", date: d.date, time: "11:00", place: "Riverside Gardens", note: "", meal: false, menu: [] },
    { id: "b4", title: "Reception and dinner", date: d.date, time: "18:30", place: "The Grand Hall", note: "", meal: true, menu },
  ];
  return toViewData({ ...d, functions });
}
function weddingDraft(): Draft {
  return draftOf("wedding", {
    title: "Meenu & Jose", stars: { relation: "The couple", names: "Meenu & Jose" }, venueName: "The Grand Hall", startTime: "11:00",
    parents: [{ label: "Daughter of", names: "Mr Ram Thapa\nMrs Sita Thapa" }, { label: "Son of", names: "Mr Thomas Joseph\nMrs Mary Joseph" }],
    cover: "/site/petals-s.webp", moreCovers: ["/site/w-heart-s.webp", "/site/w-ceremony-s.webp"], photoStyle: "polaroid",
    palette: "sindoor", backdrop: "luminous_red", border: "ornate_flowers",
    languages: ["en", "ne"],
    copy: { card_headline: "Meenu & Jose are getting married", card_invite_body: "With joy in our hearts, we invite you to celebrate our wedding with us.",
      landing_page_story: "", guest_note_box: "", post_event_thank_you: "" },
    translation: { card_headline: "मीनु र जोसको शुभविवाह", card_invite_body: "हाम्रो शुभविवाहमा तपाईंलाई सादर निमन्त्रणा गर्दछौं।",
      landing_page_story: "", guest_note_box: "", post_event_thank_you: "" },
  }, 6);
}

// Kinds shown as their own invitation, each in a look the builder offers,
// and between them every photo shape (owner's choices, 21 Nov 2026): Pasni in
// ritual red with a gold frame (arch), the anniversary with painted roses
// (heart), the memorial dark green with fine gold lines and no one's name, so
// it suits any memorial (arch), Lhosar and the reunion panoramic (hero).
const MEMORIAL_WORDS = "Family and friends are warmly invited to remember a much-loved life, share memories and support one another.";
export function kindSample(kind: string): EventViewData {
  return toViewData(kindDraft(kind));
}
// Every kind's sample (the website's page for each kind, lib/kind-pages.ts):
// the owner's photos where there is one, else the site's stock photos, else
// the monogram on the event's colours.
// The birthday gallery cards (owner, 9 Dec 2026: not one photo and one name on every card): each its own person, age and
// real photo (Pexels, docs/reference/site-images.md), in English only; the look (colours, border) comes from the design.
// Painted borders keep the arch; "Heirloom portrait" is the one with another shape (the gold-ringed oval).
const birthday = (title: string, name: string, milestone: string, cover: string, venueName: string, body: string, more: Partial<Draft> = {}): Partial<Draft> & { body: string } => ({
  title, stars: { relation: "The birthday star", names: name }, milestone, cover, moreCovers: [], coverFit: "fill", venueName, languages: ["en"],
  photoRing: "sparkle",   // not the balloons: they float over the face
  body, ...more,
});
// The wedding gallery cards (owner, 9 Dec 2026): each its own couple and real photo, English only and no parents' lines, so
// the home page's weddings read as neutral and for everyone (the longer two-language wedding is the "Your words" sample).
const wedding = (names: string, cover: string, venueName: string, body: string, more: Partial<Draft> = {}): Partial<Draft> & { body: string } => ({
  title: names, stars: { relation: "The couple", names }, cover, moreCovers: [], coverFit: "fill", venueName, parents: [], languages: ["en"],
  photoRing: "sparkle", body, ...more,
});
// The sample card of each set 10 frame (30 Dec 2026): made-up events, no people and no photo, so they read for everyone. The owner
// checks the seasonal wording. Used by the studio (frameDraft) and, through BIRTHDAY_CARDS, by the gallery.
const FRAME_WORDS: Record<string, { title: string; venue: string; time: string; body: string }> = {
  lunar: { title: "Lunar New Year Celebration", venue: "Community Hall", time: "18:00", body: "Join us for a feast, music and good wishes for the year ahead." },
  valentine: { title: "Valentine’s Supper", venue: "The Rose Room", time: "19:00", body: "Join us for a special evening of good food and good company." },
  springbouquet: { title: "Mother’s Day Afternoon Tea", venue: "The Garden Room", time: "15:00", body: "Join us for tea, cake and flowers to say thank you." },
  daffodil: { title: "Spring Family Lunch", venue: "The Old Rectory", time: "13:00", body: "Come for a long, happy lunch in the spring sunshine." },
  vaisakhi: { title: "Vaisakhi Celebration", venue: "Community Hall", time: "12:00", body: "Join us for music, dance and a shared meal to welcome the harvest." },
  eid: { title: "Eid Gathering", venue: "Hartley Hall", time: "13:00", body: "Join us to share good food and good company." },
  nowruz: { title: "Nowruz Celebration", venue: "Community Hall", time: "17:00", body: "Join us to welcome the spring and the new year." },
  frangipani: { title: "Summer Garden Party", venue: "The Orangery", time: "16:00", body: "Join us for food, music and a warm evening together." },
};
const BIRTHDAY_CARDS: Record<string, Partial<Draft> & { body?: string }> = {
  "wedding-champagne": wedding("Charlotte & William", "/site/w-mist-s.webp", "Ashdown Manor, Forest Row", "Together with our families, we invite you to celebrate our wedding."),
  // The other full frames in the gallery (28 Dec 2026): each its own people and a picture from the site's own set.
  "wedding-frame-dahlia": wedding("Nina & Theo", "/site/w-heart-s.webp", "Ashdown Manor, Forest Row", "We are getting married, and we would love you to be there with us."),
  "wedding-frame-blush": wedding("Grace & Henry", "/site/show-bride-s.webp", "The Walled Garden, Hartley Park", "With love, we invite you to celebrate our wedding day."),
  "wedding-frame-hydrangea": wedding("Lena & Tom", "/site/pt-wedding-blue-s.webp", "The Orchard Barn", "Together with our families, we invite you to celebrate our wedding."),
  // The jewel frames (29 Dec 2026): an evening wedding on black velvet, and a red-and-gold wedding on ruby.
  "wedding-frame-jw_pearl": wedding("Isabelle & Julian", "/site/pt-wedding-arch-s.webp", "The Grand Ballroom, Ashdown Manor", "Together with our families, we invite you to an evening of dinner, music and dancing to celebrate our wedding."),
  "wedding-frame-jw_ruby": wedding("Simran & Rohan", "/site/pt-wedding-panjabi-s.webp", "Kingsway Banqueting Hall", "Together with our families, we invite you to celebrate our wedding."),
  // Set 8 jewel frames (30 Dec 2026): each on the kind of event it suits.
  "wedding-frame-jw_kundan": wedding("Anjali & Dev", "/site/pt-wedding-marigold-s.webp", "The Royal Orchid, Harrow", "Together with our families, we invite you to celebrate our wedding."),
  "engagement-frame-jw_peacock": wedding("Meera & Kiran", "/site/pt-engagement-rings-s.webp", "The Jade Pavilion, Wembley", "We said yes! Please join us as we celebrate our engagement."),
  "new-year-champagne-fireworks": { title: "Midnight Countdown", cover: "/site/pt-newyear-s.webp", moreCovers: [], coverFit: "fill", venueName: "The Rooftop, Riverside", languages: ["en"], body: "Fireworks at midnight, music all evening and a glass in hand. Come and see the new year in with us." },
  "new-year-colour-fireworks": { title: "New Year’s Eve Fireworks Party", cover: "/site/pt-newyear-s.webp", moreCovers: [], coverFit: "fill", venueName: "Community Hall", languages: ["en"], body: "Food, dancing and a big countdown for the whole family. Bring everyone and let’s light up the new year." },
  "new-year-skyline-fireworks": { title: "Rooftop New Year Party", cover: "/site/pt-newyear-s.webp", moreCovers: [], coverFit: "fill", venueName: "The Rooftop, Riverside", languages: ["en"], body: "Watch the city light up at midnight with good company, music and a toast to the new year." },
  "new-year-sparklers": { title: "Sparkler Night", cover: "/site/pt-newyear-s.webp", moreCovers: [], coverFit: "fill", venueName: "The Garden Room", languages: ["en"], body: "Bring a warm coat and your brightest smile. We light the sparklers together as the year turns." },
  "new-year-disco-confetti": { title: "New Year Disco Party", cover: "/site/pt-newyear-s.webp", moreCovers: [], coverFit: "fill", venueName: "Community Hall", languages: ["en"], body: "Dance shoes on! Music, balloons and a confetti countdown to midnight." },
  "new-year-lantern-sky": { title: "Lunar New Year Dinner", cover: "/site/pt-newyear-s.webp", moreCovers: [], coverFit: "fill", venueName: "Jade Garden Restaurant", languages: ["en"], body: "Red lanterns, a long table and the whole family together. Come and welcome the new year with us." },
  "new-year-frame-jw_deco": { title: "New Year’s Eve Gala", cover: "/site/pt-newyear-s.webp", moreCovers: [], coverFit: "fill", venueName: "The Grand Ballroom, Mayfair", languages: ["en"], body: "Dinner, dancing and champagne at midnight. Black tie, and all your sparkle." },
  "anniversary-frame-jw_diamond": wedding("Ruth & David", "/site/pt-anniversary-walk-s.webp", "The Garden Room, Oakwell", "Twenty-five years of love. Please join us for dinner and a toast.", { milestone: "25th" }),
  "birthday-frame-jw_tiara": birthday("Aisha’s 18th birthday", "Aisha", "18th", "/site/pt-birthday-child-close-s.webp", "The Ritz Banqueting Suite", "Aisha is turning 18! Come for dinner, dancing and cake."),
  "christmas-frame-jw_emerald": { title: "Christmas dinner", cover: "/site/christmas-s.webp", moreCovers: [], coverFit: "fill", venueName: "The Santos home, Reading", languages: ["en"], body: "Come for dinner, carols and a very long evening of fun." },
  "lhosar-frame-jw_himalaya": { title: "Tamu Lhosar", cover: "/site/pt-tihar-community-s.webp", moreCovers: [], coverFit: "fill", venueName: "Community Hall, Aldershot", languages: ["en"], body: "Join us to welcome the new year with food, music and dance." },
  "birthday-frame-jw_morganite": birthday("Maya’s 30th birthday", "Maya", "30th", "/site/pt-birthday-30-close-s.webp", "The Rooftop Lounge, Soho", "Maya is turning 30! Come for cocktails, music and cake."),
  // Set 9 jewel frames (30 Dec 2026)
  "wedding-frame-jw_aqua": wedding("Chloe & Marcus", "/site/pt-wedding-blue-s.webp", "The Boathouse, Henley", "Together with our families, we invite you to celebrate our wedding by the river."),
  "engagement-frame-jw_amethyst": wedding("Neha & Sam", "/site/pt-wedding-blush-s.webp", "The Violet Room, Kensington", "We said yes! Please join us as we celebrate our engagement."),
  "anniversary-frame-jw_moonstone": wedding("Elena & Marco", "/site/pt-anniversary-walk-s.webp", "The Moonlight Terrace, Oakwell", "Ten years together. Please join us for an evening under the stars.", { milestone: "10th" }),
  "corporate-frame-jw_laurel": { title: "Annual Awards Dinner", cover: "/site/pt-dinner-hall-s.webp", moreCovers: [], coverFit: "fill", venueName: "The Grand Hotel, Leeds", languages: ["en"], body: "An evening to celebrate our people and a year of great work." },
  "party-frame-jw_citrine": { title: "Harvest Supper", cover: "/site/pt-cultural-evening-s.webp", moreCovers: [], coverFit: "fill", venueName: "The Old Barn, Cheltenham", languages: ["en"], body: "Join us for a long table, good food and golden autumn light." },
  "christmas-frame-jw_snowflake": { title: "Winter Gala", cover: "/site/christmas-s.webp", moreCovers: [], coverFit: "fill", venueName: "The Winter Garden, York", languages: ["en"], body: "An evening of dinner, dancing and a little sparkle." },
  "birthday-frame-jw_blossom": birthday("Sophie’s 21st birthday", "Sophie", "21st", "/site/pt-birthday-30-close-s.webp", "The Blossom Room, Bath", "Sophie is turning 21! Come for afternoon tea, music and cake."),
  "wedding-frame-jasmine": wedding("Zara & Idris", "/site/pt-wedding-emerald-s.webp", "Lakeside Pavilion, Windermere", "Join us for the ceremony, a long dinner and an evening of dancing."),
  "engagement-frame-blossom": wedding("Isla & Noah", "/site/pt-engagement-rings-s.webp", "The Orangery, Kew", "We said yes! Come and celebrate our engagement with us."),
  "anniversary-frame-peachlily": wedding("Margaret & Frank", "/site/pt-anniversary-walk-s.webp", "The Garden Room, Oakwell", "Forty years together. Please join us for lunch, cake and a few stories.", { milestone: "40th" }),
  "birthday-frame-peony": birthday("Ella’s 6th birthday", "Ella", "6th", "/site/pt-birthday-child-close-s.webp", "The Village Hall", "Ella is turning 6! Come for games, cake and a lot of fun."),
  "birthday-frame-sunflower": birthday("Zoe’s 9th birthday", "Zoe", "9th", "/site/w-cake-s.webp", "The Garden Room", "Come and celebrate Zoe’s 9th birthday with us. There will be games, food and cake."),
  "ceremony-frame-marigold": { cover: "/site/pt-pasni-s.webp", moreCovers: [], coverFit: "fill", title: "Aarav’s Annaprashan", stars: { relation: "The child", names: "Aarav" }, body: "Please join our family as Aarav tastes his first rice." },
  "lhosar-frame-gurans": { cover: "/site/lhosar-s.webp", moreCovers: [], coverFit: "fill" },
  "christmas-frame-poinsettia": { cover: "/site/christmas-s.webp", moreCovers: [], coverFit: "fill" },
  "memorial-frame-lily": { cover: "/site/memorial-s.webp", moreCovers: [], coverFit: "fill" },
  "wedding-heirloom": wedding("Emma & James", "/site/pt-wedding-arch-s.webp", "Hartwell House, Aylesbury", "With joy in our hearts, we invite you to celebrate our wedding with us."),
  "wedding-blush-rose": wedding("Olivia & Ethan", "/site/pt-wedding-blush-s.webp", "The Walled Garden, Hartley Park", "Please join us as we say “I do”. Dinner, dancing and a day to remember."),
  "wedding-crimson-dahlia": wedding("Anjali & Arjun", "/site/pt-wedding-marigold-s.webp", "Ashdown Manor", "We are getting married, and we would love you to be there with us."),
  "wedding-blue-garden": wedding("Hannah & Leo", "/site/pt-wedding-blue-s.webp", "The Orchard Barn", "Together with our families, we invite you to celebrate our wedding."),
  "engagement-wreath": wedding("Chloe & Ben", "/site/pt-engagement-rings-s.webp", "The Garden Room, Oakwell",
    "We said yes! Come and raise a glass with us.", { photoRing: "wreath_marigold" }),
  "wedding-emerald": wedding("Isabella & Marco", "/site/pt-wedding-emerald-s.webp", "Lakeside Pavilion, Windermere", "Join us for the ceremony, a long dinner and an evening of dancing."),
  "birthday-peonies": birthday("Sophie’s 30th birthday", "Sophie", "30th", "/site/pt-birthday-30-close-s.webp", "The Rooftop Room", "Join us for dinner, drinks and a toast to Sophie turning 30. Say yes and bring your dancing shoes."),
  "birthday-roses": birthday("Margaret’s 65th birthday", "Margaret", "65th", "/site/pt-birthday-65-s.webp", "Ashford Garden Room", "Come and celebrate Margaret’s 65th with a family lunch, cake and lots of stories."),
  "birthday-balloons": birthday("Oliver’s 5th birthday", "Oliver", "5th", "/site/pt-birthday-child-close-s.webp", "The Village Hall", "Oliver is turning 5! Come for games, cake and lots of balloons."),
  "birthday-lanterns": birthday("Grandad’s 74th birthday", "Grandad", "74th", "/site/pt-birthday-74-s.webp", "Home, with the family", "The whole family is coming to celebrate Grandad’s 74th. Tea, cake and a few speeches."),
  "birthday-oval": birthday("Mark’s 50th birthday", "Mark", "50th", "/site/pt-birthday-50-s.webp", "Hartwell House, Aylesbury", "Fifty years young! Join the family for a long lunch and a very big cake.", { photoStyle: "oval" }),
  // The owner's painted pictures (Nano Banana, 17 Dec 2026; scripts/art/painted-photos.sh) on the cards he chose:
  // atmospheric and drawn, so they sit with the painted borders. Each kind page keeps its own photo (PAGE_DESIGNS).
  "pasni-marigold": { cover: "/site/pt-pasni-s.webp", moreCovers: [], coverFit: "fill" },
  "anniversary-own": { cover: "/site/pt-anniversary-walk-s.webp", moreCovers: [], coverFit: "fill", photoRing: "sparkle" },   // floating hearts covered the couple
  "mela-own": { cover: "/site/pt-mela-stage-s.webp", moreCovers: [], coverFit: "fill" },
  "party-own": { title: "Sam’s graduation party", stars: { relation: "", names: "Sam" }, cover: "/site/pt-graduation-close-s.webp", moreCovers: [], coverFit: "fill",
    body: "Sam has graduated! Join us for food, drinks and a toast to what comes next." },
  "new-year-own": { cover: "/site/pt-newyear-s.webp", moreCovers: [], coverFit: "fill" },
  "charity-own": { cover: "/site/pt-charity-s.webp", moreCovers: [], coverFit: "fill" },
  "sport-own": { cover: "/site/pt-sport-arch-s.webp", moreCovers: [], coverFit: "fill" },
  "corporate-own": { cover: "/site/pt-dinner-hall-s.webp", moreCovers: [], coverFit: "fill" },
  "community-own": { title: "Tihar evening", cover: "/site/pt-tihar-community-s.webp", moreCovers: [], coverFit: "fill",
    body: "Lights, marigolds and sel roti. Join the community for an evening of Tihar together." },
};

// A gallery card (app/new/kinds.ts `Design`): the kind's sample wearing that design's complete look, as the builder starts it.
for (const [id, w] of Object.entries(FRAME_WORDS)) {
  BIRTHDAY_CARDS[`${FRAME_SETS[id as FrameId].sample}-frame-${id}`] = { title: w.title, stars: { relation: "", names: "" }, cover: null, moreCovers: [], venueName: w.venue, startTime: w.time, parents: [], languages: ["en"], body: w.body };
}
export function designSample(id: string): EventViewData | null {
  const d = designDraft(id);
  return d ? showcase(toViewData(d)) : null;
}
/** The draft behind a gallery design (the social-clip stage reads it too). */
export function designDraft(id: string): Draft | null {
  const dsg = designOf(id);
  if (!dsg) return null;
  const kd = kindDraft(dsg.kind);
  const { body, ...card } = BIRTHDAY_CARDS[id] ?? {};
  const mine: Draft = { ...kd, ...card };
  // the words are made from the person's own name and age (not Sagar's), then the card's own invitation line
  const base: Draft = body ? { ...mine, copy: { ...suggestedWords(mine), card_invite_body: body } } : mine;
  // kinds whose own look is a new rich design wear it in the gallery; the others keep their hand-made sample
  const fresh = ["ceremony", "bratabandha", "community", "charity", "mela"].includes(dsg.kind);
  return id.endsWith("-own") && !fresh ? base : { ...applyLook(base, dsg.look), backdrop: undefined, ...(card.photoStyle ? { photoStyle: card.photoStyle } : {}) };
}

// The home page's showcase shows the card only (owner, 9 Dec 2026): a name, the date, the place and the reply
// button, so a headline such as "Meenu & Jose are getting married" is just "Meenu & Jose". The longer words
// are for the demo and the page itself.
const shortTitle = (t: string) => t.replace(/\s+are getting married$/i, "").replace(/\s+are engaged$/i, "");
export function showcase(v: EventViewData): EventViewData {
  return { ...v, copy: { ...v.copy, card_headline: shortTitle(v.copy.card_headline) },
    translation: v.translation ? { ...v.translation, card_headline: "" } : v.translation };
}

// The colours a showcase design stands on: a deep version of its main colour with a lit middle, and its accent.
const mix = (hex: string, to: number, f: number) => {
  const n = parseInt(hex.replace("#", ""), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((x) => Math.round(x + (to - x) * f));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
};
export function designTone(data: EventViewData): { glow: string; deep: string; accent: string; paper: string } {
  const pal = data.palette;
  return { glow: mix(pal.dark ? pal.bg : pal.main, 0, 0.4), deep: mix(pal.dark ? pal.bg : pal.main, 0, 0.78), accent: pal.accent, paper: pal.bg };
}


// A card for each full frame, on the kind of event it is mainly offered to (FRAME_SETS[id].sample), no photo.
function frameDraft(id: FrameId): Draft {
  const f = FRAME_SETS[id];
  const by: Record<string, Choices> = {
    wedding: { title: "Amelia & Oliver", venueName: "Ashdown Manor, Forest Row", startTime: "16:00", parents: [{ label: "Daughter of", names: "Mr Abdul Rahman\nMrs Fatima Rahman" }, { label: "Son of", names: "Mr Michael Brown\nMrs Susan Brown" }],
      copy: { card_headline: "Amelia & Oliver", card_invite_body: "Together with their families, Amelia and Oliver request the pleasure of your company at their wedding." } },
    engagement: { title: "Chloe & Ben", venueName: "The Orangery, Kew", startTime: "17:00", copy: { card_headline: "Chloe & Ben", card_invite_body: "Join us as we celebrate their engagement." } },
    anniversary: { title: "Ruth & David", venueName: "The Garden Room", startTime: "13:00", copy: { card_headline: "Ruth & David", card_invite_body: "Please join us to celebrate twenty-five years of love." } },
    birthday: { title: "Maya’s 30th birthday", stars: { relation: "The birthday star", names: "Maya" }, milestone: "30th", venueName: "The Garden Room", startTime: "15:00", copy: { card_headline: "Maya’s 30th birthday", card_invite_body: "Come and celebrate with us. There will be food, music and cake." } },
    ceremony: { title: "Aarav’s Annaprashan", venueName: "Riverside Hall", startTime: "11:00", copy: { card_headline: "Aarav’s Annaprashan", card_invite_body: "Please join our family as Aarav tastes his first rice." } },
    lhosar: { title: "Sonam Lhosar", venueName: "Community Hall", startTime: "13:00", copy: { card_headline: "Sonam Lhosar", card_invite_body: "Please join us for food, dance and music to welcome the new year." } },
    christmas: { title: "Christmas lunch", venueName: "The Old Rectory", startTime: "13:00", copy: { card_headline: "Christmas lunch", card_invite_body: "Come and share a warm, festive day with us." } },
    memorial: { stars: { relation: "", names: "" }, title: "Remembering with love", venueName: "Community hall", startTime: "14:00", copy: { card_headline: "Remembering with love", card_invite_body: "Please join us to remember and celebrate a life well loved." } },
  };
  const w = FRAME_WORDS[id];
  const o = w ? { title: w.title, stars: { relation: "", names: "" }, venueName: w.venue, startTime: w.time, parents: [], languages: ["en" as const], copy: { card_headline: w.title, card_invite_body: w.body } } : by[f.sample] ?? by.wedding;
  return applyLook(draftOf(f.sample, { cover: null, moreCovers: [], ...o }, 33), frameLook(id));
}

export function kindDraft(kind: string): Draft {
  // Full paper-flower frames (28 Dec 2026): "frame-<id>" shows that frame on a card for the kind of event it suits.
  if (kind.startsWith("frame-")) return frameDraft(kind.slice(6) as FrameId);
  const community = { organiserName: "Our community group", organiserType: "community_group" as const, forProfit: false };
  switch (kind) {
    case "birthday": return heroDraft();
    case "wedding": return weddingDraft();
    case "pasni": return applyLook(draftOf("pasni", { parents: [{ label: "Daughter of", names: "Mr Sanjay Gurung\nMrs Pema Gurung" }], stars: { relation: "", names: "Jeena" }, title: "Jeena’s Pasni", startTime: "10:00",
      cover: "/site/jeena-s.webp", languages: ["en", "ne"],
      copy: { card_invite_body: "Our daughter Jeena will taste her first rice at this happy ceremony. Please join us and share in the blessing." },
      translation: { card_headline: "", card_invite_body: "हाम्री छोरी जीनाको पास्नीको खुसीको अवसरमा तपाईंलाई हार्दिक निमन्त्रणा छ। कृपया उपस्थित भई आशीर्वाद दिनुहोला।",
        landing_page_story: "", guest_note_box: "", post_event_thank_you: "" } }), MARIGOLD_TORAN);
    case "lhosar": return applyLook(draftOf("lhosar", { title: "Tamu Lhosar", organiserName: "Gurung community", organiserType: "community_group", forProfit: false, startTime: "11:00",
      cover: "/site/lhosar-s.webp",
      copy: { card_invite_body: "Join us to welcome the Tamu new year with music, dance and a shared feast for all the family." } }, 5), HIMALAYAN_BLOOMS);
    case "memorial": return draftOf("memorial", { stars: { relation: "", names: "" }, title: "Remembering with love", venueName: "Community hall", startTime: "14:00",
      cover: "/site/memorial-s.webp",   // on the kind's own White lotus look (owner, 17 Dec 2026)
      copy: { card_headline: "Remembering with love", card_invite_body: MEMORIAL_WORDS, landing_page_story: MEMORIAL_WORDS, guest_note_box: "",
        post_event_thank_you: "Thank you for being with us, and for your kind words and support." } });
    case "reunion": return draftOf("reunion", { title: "25th Year Reunion 2027", venueName: "The Regimental Club", startTime: "12:00",
      cover: "/site/reunion-s.webp", photoStyle: "hero", palette: "royal_blue_gold", backdrop: "glow_royal", border: "khukuri",
      copy: { card_invite_body: "25 years on, it’s time to get together again: old friends, good food and plenty of stories." } }, 8);
    case "anniversary": return draftOf("anniversary", { stars: { relation: "", names: "Hari & Sita" }, title: "Hari & Sita’s anniversary", startTime: "19:00",
      cover: "/site/harisita-s.webp", photoStyle: "heart", palette: "royal_navy_foil", textStyle: "gold_foil", border: "golden_lotus",
      copy: { card_invite_body: "Many happy years together, and many more to come. Please join us as we celebrate with family and friends." } });
    case "bratabandha": return draftOf("bratabandha", { parents: [{ label: "Son of", names: "Mr Bikash Adhikari\nMrs Laxmi Adhikari" }], stars: { relation: "", names: "Rohan" }, title: "Rohan’s Bratabandha", startTime: "08:00",
      cover: "/site/bratabandha-s.webp", palette: "sand_gold", wash: "diagonal", languages: ["en", "ne"],
      copy: { card_invite_body: "Rohan will receive the sacred thread in this age-old ceremony. Your blessings and presence would mean so much to our family." },
      translation: { card_headline: "", card_invite_body: "आज रोहनको व्रतबन्ध संस्कार हो। यस पवित्र अवसरमा तपाईंको आशीर्वाद र उपस्थितिको हार्दिक अपेक्षा गर्दछौं।",
        landing_page_story: "", guest_note_box: "", post_event_thank_you: "" } });
    case "ceremony": return draftOf("ceremony", { title: "Naming ceremony for our daughter", startTime: "10:00", palette: "rose_dust",
      copy: { card_invite_body: "We'd love for you to be there as we welcome our daughter with her name, blessings and a small family gathering." } });
    case "engagement": return draftOf("engagement", { parents: [{ label: "Daughter of", names: "Mr John Fernandes\nMrs Maria Fernandes" }, { label: "Son of", names: "Mr Anil Mehta\nMrs Kavita Mehta" }], stars: { relation: "", names: "Asha & Rohit" }, title: "Asha & Rohit’s engagement", startTime: "17:00",
      cover: "/site/w-heart-s.webp", photoStyle: "heart",
      copy: { card_invite_body: "Asha and Rohit are engaged! Join us for an evening of celebration as we look ahead to the big day." } }, 5);
    case "party": return draftOf("party", { title: "House-warming party", cover: "/site/pt-house-warming-s.webp", coverFit: "fill", startTime: "19:00",
      copy: { card_invite_body: "Come and see the new place! Food, drinks and good company, no need to bring a thing but yourself." } });
    // The first flagship design, Christmas bow (owner, 6 Dec 2026): stationery look, no photo.
    case "christmas": return draftOf("christmas", { title: "Christmas party", venueName: "The Old Barn, Mill Lane", startTime: "19:00",
      copy: { card_invite_body: "Join us for an evening of good food, mulled wine and festive cheer with family and friends." } }, 2);
    // The second flagship design, Blush rose (owner, 6 Dec 2026): a wedding on the Blush rose look, two names, no photo.
    case "blush-rose": return applyLook(draftOf("wedding", { parents: [{ label: "Daughter of", names: "Mr Richard Hale\nMrs Eleanor Hale" }, { label: "Son of", names: "Mr Kenji Tanaka\nMrs Yuki Tanaka" }], title: "Isabella & Thomas", stars: { relation: "The couple", names: "Isabella & Thomas" },
      venueName: "The Walled Garden, Hartley Park", startTime: "15:00", cover: null, moreCovers: [],
      copy: { card_headline: "Isabella & Thomas", card_invite_body: "Together with their families, Isabella and Thomas invite you to celebrate their wedding." } }, 26), BLUSH_ROSE);
    // The third flagship design, Crimson dahlia (owner, 6 Dec 2026): a wedding on the Crimson dahlia look, two names, no photo.
    case "crimson-dahlia": return applyLook(draftOf("wedding", { parents: [{ label: "Daughter of", names: "Mr Abdul Rahman\nMrs Fatima Rahman" }, { label: "Son of", names: "Mr Michael Brown\nMrs Susan Brown" }], title: "Olivia & James", stars: { relation: "The couple", names: "Olivia & James" },
      venueName: "Ashdown Manor, Forest Row", startTime: "16:00", cover: null, moreCovers: [],
      copy: { card_headline: "Olivia & James", card_invite_body: "Together with their families, Olivia and James request the pleasure of your company at their wedding." } }, 33), CRIMSON_DAHLIA);
    // Dahlia relief (Suites, 24 Dec 2026): the same wedding on each of the three layouts, no photo.
    case "dahlia-relief": case "dahlia-relief-corners": case "dahlia-relief-crown": return applyLook(draftOf("wedding", { parents: [{ label: "Daughter of", names: "Mr Abdul Rahman\nMrs Fatima Rahman" }, { label: "Son of", names: "Mr Michael Brown\nMrs Susan Brown" }], title: "Anjali & Arjun",
      venueName: "Ashdown Manor, Forest Row", startTime: "16:00", cover: null, moreCovers: [],
      copy: { card_headline: "Anjali & Arjun", card_invite_body: "Together with their families, Anjali and Arjun request the pleasure of your company at their wedding." } }, 33),
      kind === "dahlia-relief" ? DAHLIA_RELIEF : kind === "dahlia-relief-corners" ? DAHLIA_RELIEF_CORNERS : DAHLIA_RELIEF_CROWN);
    // The fourth flagship design, Blue garden (owner, 6 Dec 2026): a wedding on the Blue garden look, two names, no photo.
    case "blue-garden": return applyLook(draftOf("wedding", { parents: [{ label: "Daughter of", names: "Mr Tenzin Sherpa\nMrs Dolma Sherpa" }, { label: "Son of", names: "Mr Peter Novak\nMrs Eva Novak" }], title: "Sophie & Daniel", stars: { relation: "The couple", names: "Sophie & Daniel" },
      venueName: "Hartwell House, Aylesbury", startTime: "14:00", cover: null, moreCovers: [],
      copy: { card_headline: "Sophie & Daniel", card_invite_body: "Together with their families, Sophie and Daniel invite you to celebrate their wedding." } }, 40), BLUE_GARDEN);
    // The fifth flagship design, Birthday blooms (owner, 6 Dec 2026): a 40th birthday on the Birthday blooms look, one name, no photo.
    case "birthday-blooms": return applyLook(draftOf("birthday", { parents: [{ label: "Daughter of", names: "Mr Rajan Thapa\nMrs Sunita Thapa" }], title: "Maya’s 40th birthday", stars: { relation: "The birthday star", names: "Maya" }, milestone: "40th",
      venueName: "The Orangery, Kew Gardens", startTime: "18:00", cover: null, moreCovers: [],
      copy: { card_headline: "Maya’s 40th birthday", card_invite_body: "Join us for an evening of food, music and dancing to celebrate Maya turning 40." } }, 21), BIRTHDAY_BLOOMS);
    // Peonies and bubbly, Roses and bubbly (owner, 9 Dec 2026): the champagne-toast birthday borders in four colourways; the name in capitals and a big script word.
    case "bubbly-peonies-champagne": return applyLook(draftOf("birthday", { title: "Arjun’s birthday", stars: { relation: "The birthday star", names: "Arjun" },
      venueName: "The Garden Terrace", startTime: "18:00", cover: null, moreCovers: [],
      copy: { card_headline: "Arjun’s birthday", card_invite_body: "Join us for an evening of good company, great food and birthday cheer!" } }, 19), BUBBLY_PEONIES_CHAMPAGNE);
    case "bubbly-roses-blush": return applyLook(draftOf("birthday", { title: "Olivia’s 30th birthday party", stars: { relation: "The birthday star", names: "Olivia" }, milestone: "30th",
      venueName: "The Rosewood Rooms", startTime: "19:00", cover: null, moreCovers: [],
      copy: { card_headline: "Olivia’s 30th birthday party", card_invite_body: "Come and raise a glass, share a slice of cake and make beautiful memories with us!" } }, 21), BUBBLY_ROSES_BLUSH);
    case "bubbly-roses-sky": return applyLook(draftOf("birthday", { title: "Kabir’s 40th birthday", stars: { relation: "The birthday star", names: "Kabir" }, milestone: "40th",
      venueName: "The Terrace Rooms", startTime: "18:00", cover: null, moreCovers: [],
      copy: { card_headline: "Kabir’s 40th birthday", card_invite_body: "Good food, good company and a toast to forty years. Come and celebrate with us!" } }, 12), BUBBLY_ROSES_SKY);
    case "bubbly-peonies-midnight": return applyLook(draftOf("birthday", { title: "David’s 50th birthday", stars: { relation: "The birthday star", names: "David" }, milestone: "50th",
      venueName: "The Skyline Rooms", startTime: "19:30", cover: null, moreCovers: [],
      copy: { card_headline: "David’s 50th birthday", card_invite_body: "An evening of dinner, drinks and dancing to celebrate David turning 50." } }, 14), BUBBLY_PEONIES_MIDNIGHT);
    case "balloons-champagne": return applyLook(draftOf("birthday", { title: "Aarav’s 1st birthday", stars: { relation: "The birthday star", names: "Aarav" }, milestone: "1st",
      venueName: "The Garden Room", startTime: "14:00", cover: null, moreCovers: [],
      copy: { card_headline: "Aarav’s 1st birthday", card_invite_body: "Join us for cake, balloons and lots of joy as Aarav turns one!" } }, 9), BALLOONS_CHAMPAGNE);
    case "balloons-blush": return applyLook(draftOf("birthday", { title: "Sophia’s 30th birthday", stars: { relation: "The birthday star", names: "Sophia" }, milestone: "30th",
      venueName: "Rosewood Terrace", startTime: "19:00", cover: null, moreCovers: [],
      copy: { card_headline: "Sophia’s 30th birthday", card_invite_body: "Champagne, dinner and dancing to celebrate Sophia turning 30." } }, 23), BALLOONS_BLUSH);
    case "balloons-midnight": return applyLook(draftOf("birthday", { title: "Rohan’s 40th birthday", stars: { relation: "The birthday star", names: "Rohan" }, milestone: "40th",
      venueName: "The Skyline Rooms", startTime: "19:30", cover: null, moreCovers: [],
      copy: { card_headline: "Rohan’s 40th birthday", card_invite_body: "An evening of dinner, drinks and dancing to celebrate Rohan turning 40." } }, 16), BALLOONS_MIDNIGHT);
    case "lanterns-emerald": return applyLook(draftOf("birthday", { title: "Meera’s birthday celebration", stars: { relation: "The birthday star", names: "Meera" },
      venueName: "The Orangery, Kew Gardens", startTime: "18:30", cover: null, moreCovers: [],
      copy: { card_headline: "Meera’s birthday celebration", card_invite_body: "Lanterns, good food and good company. Come and celebrate with us!" } }, 18), LANTERNS_EMERALD);
    case "lanterns-midnight": return applyLook(draftOf("birthday", { title: "Imran’s 50th birthday", stars: { relation: "The birthday star", names: "Imran" }, milestone: "50th",
      venueName: "The Lantern Hall", startTime: "19:00", cover: null, moreCovers: [],
      copy: { card_headline: "Imran’s 50th birthday", card_invite_body: "An evening under the lanterns to celebrate Imran turning 50." } }, 27), LANTERNS_MIDNIGHT);
    case "lanterns-ivory": return applyLook(draftOf("birthday", { title: "Grace’s birthday garden party", stars: { relation: "The birthday star", names: "Grace" },
      venueName: "The Walled Garden", startTime: "15:00", cover: null, moreCovers: [],
      copy: { card_headline: "Grace’s birthday garden party", card_invite_body: "Tea, cake and fairy lights in the garden. Do join us!" } }, 13), LANTERNS_IVORY);
    // Marigold cascade (Pasni) and Himalayan blooms (Lhosar), owner, 9 Dec 2026: the studio's samples (the website's own Pasni and Lhosar cards are the cases above).
    case "marigold-cascade": return applyLook(draftOf("pasni", { parents: [{ label: "Daughter of", names: "Mr Sanjay Gurung\nMrs Pema Gurung" }], stars: { relation: "", names: "Jeena" }, title: "Jeena’s Pasni", startTime: "10:00",
      venueName: "Gurkha Community Hall", cover: null, moreCovers: [],
      copy: { card_headline: "Jeena’s Pasni", card_invite_body: "Our daughter Jeena will taste her first rice at this happy ceremony. Please join us and share in the blessing." } }, 4), MARIGOLD_CASCADE);
    case "marigold-ruby": return applyLook(draftOf("pasni", { parents: [{ label: "Son of", names: "Mr Dil Rai\nMrs Sunita Rai" }], stars: { relation: "", names: "Aarav" }, title: "Aarav’s Pasni", startTime: "11:00",
      venueName: "Community Centre", cover: null, moreCovers: [],
      copy: { card_headline: "Aarav’s Pasni", card_invite_body: "Our son Aarav will taste his first rice. Please join us for the blessing and a family lunch." } }, 5), MARIGOLD_RUBY);
    case "marigold-toran": return applyLook(draftOf("pasni", { parents: [{ label: "Daughter of", names: "Mr Sanjay Gurung\nMrs Pema Gurung" }], stars: { relation: "", names: "Jeena" }, title: "Jeena’s Pasni", startTime: "10:00",
      venueName: "Gurkha Community Hall", cover: null, moreCovers: [],
      copy: { card_headline: "Jeena’s Pasni", card_invite_body: "Our daughter Jeena will taste her first rice at this happy ceremony. Please join us and share in the blessing." } }, 4), MARIGOLD_TORAN);
    case "toran-ruby": return applyLook(draftOf("pasni", { parents: [{ label: "Son of", names: "Mr Dil Rai\nMrs Sunita Rai" }], stars: { relation: "", names: "Aarav" }, title: "Aarav’s Pasni", startTime: "11:00",
      venueName: "Community Centre", cover: null, moreCovers: [],
      copy: { card_headline: "Aarav’s Pasni", card_invite_body: "Our son Aarav will taste his first rice. Please join us for the blessing and a family lunch." } }, 5), TORAN_RUBY);
    case "himalayan-blooms": return applyLook(draftOf("lhosar", { title: "Tamu Lhosar", organiserName: "Gurung community", organiserType: "community_group", forProfit: false, startTime: "11:00",
      venueName: "Community hall", cover: null, moreCovers: [],
      copy: { card_headline: "Tamu Lhosar", card_invite_body: "Join us to welcome the Tamu new year with music, dance and a shared feast for all the family." } }, 5), HIMALAYAN_BLOOMS);
    case "himalayan-night": return applyLook(draftOf("lhosar", { title: "Sonam Lhosar", organiserName: "Tamang community", organiserType: "community_group", forProfit: false, startTime: "18:00",
      venueName: "Community hall", cover: null, moreCovers: [],
      copy: { card_headline: "Sonam Lhosar", card_invite_body: "Come and welcome the new year together with music, dance and good food." } }, 6), HIMALAYAN_NIGHT);
    case "new-year": return draftOf("new-year", { title: "New Year’s Eve party", cover: "/site/pt-newyear-s.webp", coverFit: "fill", startTime: "19:30",
      copy: { card_invite_body: "See out the old year and welcome the new one with us: music, dancing and a midnight countdown together." } }, 4);
    case "corporate": return draftOf("corporate", { title: "Annual dinner", cover: "/site/pt-dinner-hall-s.webp", coverFit: "fill", venueName: "The Grand Hotel", startTime: "19:00",
      copy: { card_invite_body: "You are warmly invited to our annual dinner: an evening to celebrate the year, recognise our people and look ahead together." } });
    case "mela": return draftOf("mela", { ...community, title: "Summer Mela", cover: "/site/pt-mela-stage-s.webp", coverFit: "fill", venueName: "Town park", startTime: "11:00",
      copy: { card_invite_body: "A day of music, food and dance for the whole community. Bring the family and join the celebration." } }, 8);
    // the Gold trophy border on royal navy (17 Dec 2026; before: Floodlight stadium on Navy & Gold, 1 Dec 2026)
    case "sport": return applyLook(draftOf("sport", { ...community, title: "Football tournament", cover: "/site/sport-s.webp", venueName: "Sports ground", startTime: "09:00",
      copy: { card_invite_body: "Teams from across the community come together for a day of football, cheering and friendly rivalry." } }, 8), FOOTBALL_TROPHY);
    case "charity": return applyLook(draftOf("charity", { ...community, title: "Charity fun day", cover: "/site/pt-charity-s.webp", coverFit: "fill", venueName: "Village green", startTime: "11:00",
      copy: { card_invite_body: "Games, stalls and good company for a good cause. Every penny raised goes straight to the charity." } }, 6), HELPING_HANDS);
    case "community": return applyLook(draftOf("community", { ...community, title: "Cultural evening", cover: "/site/pt-cultural-evening-s.webp", coverFit: "fill", startTime: "18:00",
      copy: { card_invite_body: "An evening of music, dance and food celebrating our community's culture. All are warmly welcome." } }, 5), DHAKA_WEAVE);
    default: return draftOf(kind, {});
  }
}

// The whole page for a kind (what guests see after the envelope): its sample
// with the day plan ready and a few popular dishes on the menu.
export function fullSample(kind: string): EventViewData {
  return wholePage(kind, kindDraft(kind));
}
function wholePage(kind: string, d: Draft): EventViewData {
  const dishes = DISHES[kindOf(kind).dishes];
  const menu = [dishes.find(([c]) => c === "Starter"), ...dishes.filter(([c]) => c === "Main").slice(0, 2), dishes.find(([c]) => c === "Dessert")]
    .filter((x): x is [string, string] => !!x).map(([course, dish]) => ({ course, dish }));
  const functions = planFor(d).map((f, i) => ({ ...f, id: `s${i}`, menu: f.meal && kind !== "memorial" ? menu : [] }));
  return toViewData({ ...d, functions });
}

// The website's page for each kind wears the same design as the home page's
// gallery (owner, 10 Dec 2026). Only these three differed; every other kind's
// sample is already the one the gallery shows, and Pasni and Lhosar keep the
// looks and photos the owner chose.
const PAGE_DESIGNS: Record<string, string> = { wedding: "wedding-champagne", ceremony: "ceremony-own", bratabandha: "bratabandha-own" };
function pageDraft(kind: string): Draft {
  const id = PAGE_DESIGNS[kind];
  return (id && designDraft(id)) || kindDraft(kind);
}
export function pageCard(kind: string): EventViewData {
  return toViewData(pageDraft(kind));
}
export function pageFull(kind: string): EventViewData {
  return wholePage(kind, pageDraft(kind));
}

// The top of the website (owner, 22 Nov 2026): six invitations on a phone,
// each with the host's Replies on a tablet beside it, changing together.
// The tablet copies the real Replies and Guests screens (app/new/panels):
// coming, maybe, can't come, not replied (or the waiting list for a
// community event), each reply with its note, "Send a reminder" and "Copy the
// list", and the food needs ticked (0014), as the host sees them.
export type DashReply = { name: string; status: "yes" | "maybe" | "no"; size?: number; note: string; ago: string; gift?: boolean; food?: FoodNeed[] };
export type Dash = { kind: string; title: string; date: string; replyBy: string; venue: string[]; coming: number; maybe: number; cant: number; gift?: number; fourth: [string, number]; bell: number;
  food: [FoodNeed, number][]; replies: DashReply[] };
export type HeroShow = { key: string; label: string; card: EventViewData; full: EventViewData; dash: Dash };

// The reply-by date the sample dashboards show: two weeks before the day.
const twoWeeksBefore = (date: string) => date ? new Date(Date.parse(`${date}T12:00:00Z`) - 14 * 86_400_000).toISOString().slice(0, 10) : "";

export function heroShows(): HeroShow[] {
  // `where` is the town and country that go under the venue's name (the real dashboard makes them from the address box).
  const show = (key: string, label: string, card: EventViewData, where: [string, string], dash: Omit<Dash, "kind" | "title" | "date" | "replyBy" | "venue">): HeroShow =>
    ({ key, label, card, full: fullSample(key), dash: { kind: key, title: card.title, date: card.date, replyBy: twoWeeksBefore(card.date), venue: [card.venueName, ...where].filter(Boolean), ...dash } });
  return [
    show("birthday", "Birthday", heroSample(), ["Reading", "United Kingdom"], { coming: 41, maybe: 6, cant: 4, gift: 1, fourth: ["Not replied", 18], bell: 3, food: [["nut_allergy", 1], ["vegetarian", 9], ["vegan", 2]], replies: [
      { name: "Priya Sharma", food: ["vegetarian"], status: "yes", size: 3, note: "Can’t wait! Two of us are vegetarian 🌱", ago: "2 min ago" },
      { name: "Tom Whitfield", status: "maybe", size: 2, note: "Hoping to come after work.", ago: "1 hour ago" },
      { name: "Aarav Thapa Magar", food: ["vegetarian", "nut_allergy"], status: "yes", size: 4, note: "", ago: "3 hours ago" },
      { name: "Fatima Khan", status: "no", note: "So sorry, we’re away. Happy birthday Sagar! 🎉", ago: "Yesterday", gift: true },
      { name: "Grace Okafor", status: "yes", size: 2, note: "Wouldn’t miss it!", ago: "Yesterday" },
      { name: "Daniel Brooks", status: "maybe", size: 1, note: "", ago: "2 days ago" },
    ] }),
    show("pasni", "Pasni", kindSample("pasni"), ["Reading", "United Kingdom"], { coming: 52, maybe: 5, cant: 3, gift: 1, fourth: ["Not replied", 11], bell: 2, food: [["vegetarian", 14], ["vegan", 3], ["dairy_free", 1]], replies: [
      { name: "Bimala Gurung", food: ["vegan"], status: "yes", size: 4, note: "Blessings to little Jeena 🙏 One of us is vegan.", ago: "5 min ago" },
      { name: "Dipak Adhikari", status: "yes", size: 2, note: "We’ll be there for the ceremony.", ago: "2 hours ago" },
      { name: "Emma Collins", status: "yes", size: 3, note: "", ago: "4 hours ago" },
      { name: "Gita Shrestha", status: "no", note: "Sorry to miss it. Lots of love to Jeena 💛", ago: "Yesterday", gift: true },
      { name: "Rohan Mehta", status: "maybe", size: 2, note: "Will confirm after the weekend.", ago: "Yesterday" },
      { name: "Sunita Rai", status: "yes", size: 5, note: "", ago: "2 days ago" },
    ] }),
    show("wedding", "Wedding", heroWedding(), ["Reading", "United Kingdom"], { coming: 128, maybe: 14, cant: 9, gift: 3, fourth: ["Not replied", 37], bell: 5, food: [["nut_allergy", 3], ["vegetarian", 38], ["halal", 12], ["vegan", 6]], replies: [
      { name: "Simran Kaur", food: ["vegetarian"], status: "yes", size: 2, note: "Congratulations! ❤️ One vegetarian meal, please.", ago: "Just now" },
      { name: "Arjun Nair", status: "maybe", size: 3, note: "Waiting to hear about leave. Will confirm soon.", ago: "3 hours ago" },
      { name: "Oliver Hughes", status: "yes", size: 2, note: "", ago: "5 hours ago" },
      { name: "Sarah Lim", status: "no", note: "Sorry we’ll miss it. Sending love from Hong Kong!", ago: "Yesterday", gift: true },
      { name: "Imran Siddiqui", food: ["halal"], status: "yes", size: 4, note: "Halal for the four of us, please.", ago: "Yesterday" },
      { name: "Maya Thapa", status: "yes", size: 2, note: "", ago: "2 days ago" },
    ] }),
    show("lhosar", "Lhosar", kindSample("lhosar"), ["Reading", "United Kingdom"], { coming: 236, maybe: 31, cant: 12, fourth: ["Waiting list", 8], bell: 4, food: [["vegetarian", 61], ["halal", 9], ["gluten_free", 4]], replies: [
      { name: "Suman Tamang", food: ["vegetarian"], status: "yes", size: 5, note: "Lhosar ko shubhakamana! 🎉 Is there vegetarian food?", ago: "10 min ago" },
      { name: "Maya Lama", status: "yes", size: 2, note: "We’ll join the cultural dance 💃", ago: "1 hour ago" },
      { name: "Dil Bahadur Gurung", status: "maybe", size: 4, note: "Coming if the children finish football in time.", ago: "Today" },
      { name: "Chloe Bennett", status: "yes", size: 2, note: "", ago: "Today" },
      { name: "Pema Sherpa", status: "yes", size: 3, note: "", ago: "Yesterday" },
      { name: "Hannah Price", status: "no", note: "Wishing you all a happy Lhosar!", ago: "Yesterday" },
    ] }),
    show("anniversary", "Anniversary", kindSample("anniversary"), ["Reading", "United Kingdom"], { coming: 46, maybe: 4, cant: 2, fourth: ["Not replied", 6], bell: 2, food: [["vegetarian", 11], ["gluten_free", 2], ["dairy_free", 1]], replies: [
      { name: "Neha Joshi", food: ["dairy_free"], status: "yes", size: 2, note: "So happy for you both 💛 A no-sugar dessert for Dad, please.", ago: "15 min ago" },
      { name: "Raj Patel", status: "yes", size: 4, note: "Wouldn’t miss it! Congratulations!", ago: "2 hours ago" },
      { name: "Margaret Ellis", status: "yes", size: 2, note: "", ago: "4 hours ago" },
      { name: "Laxmi Poudel", status: "no", note: "Sorry, we’re in Nepal. Happy anniversary! 🌹", ago: "Yesterday" },
      { name: "George Adeyemi", status: "maybe", size: 2, note: "", ago: "Yesterday" },
      { name: "Anita Shah", status: "yes", size: 3, note: "Gluten-free for one, please.", ago: "2 days ago" },
    ] }),
    show("reunion", "Reunion", kindSample("reunion"), ["Reading", "United Kingdom"], { coming: 86, maybe: 10, cant: 7, fourth: ["Not replied", 22], bell: 3, food: [["vegetarian", 15], ["halal", 4], ["gluten_free", 2]], replies: [
      { name: "Bikash Limbu", status: "yes", size: 2, note: "25 years! Can’t wait to see the old faces 👋", ago: "Just now" },
      { name: "Nabin Rana", status: "yes", size: 1, note: "Vegetarian, please. See you all there!", ago: "1 hour ago" },
      { name: "James Whitaker", status: "yes", size: 2, note: "", ago: "3 hours ago" },
      { name: "Dipak Thapa", status: "no", note: "Sorry, I’m overseas that week. Cheers to all!", ago: "Yesterday" },
      { name: "Krishna Pun", status: "maybe", size: 2, note: "", ago: "Yesterday" },
      { name: "Tariq Ahmed", status: "yes", size: 1, note: "", ago: "2 days ago" },
    ] }),
  ];
}
