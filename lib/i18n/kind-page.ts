// The words every event page shares (app/[type]/page.tsx). Kept here, apart
// from the layout, so the translation export reads exactly what the page shows.
// Each event's own words are in lib/kind-pages.ts. {title}, {plan} and
// {dishes} are filled in by the page. Translated event pages: wedding and
// birthday only for now; never Pasni (see docs/PLAN-website-languages.md).

export const KIND_WORDS = {
  crumbs: "You are here",
  startFree: "Start free",
  seeAsGuest: "See it as a guest",
  noApp: "No app to download. Works on any phone.",
  whatKicker: "What guests get",
  whatH2: "The invitation, then everything they need",
  whatLead: "Guests open the envelope, see the invitation, then scroll for the rest. This is the real page: scroll the phone.",
  whenB: "When and where:",
  whenT: "the date, the time and the place, with directions in one tap, and parking if you add it.",
  planB: "The day plan:",
  planT: "{plan}, each with its time.",
  menuB: "The menu:",
  menuT: "for example {dishes}.",
  replyB: "The reply:",
  replyT: "yes, maybe or no, how many people and a message",
  replyFood: ", with food needs such as vegetarian, halal or a nut allergy",
  afterB: "On the day and after:",
  afterT: "everyone’s photos, comments, and a thank-you page.",
  fullPage: "The full page for {title}, as guests see it",
  madeKicker: "Made for the day",
  readyDay: "Ready for your day, in two minutes",
  readyFamily: "Ready for your family, in two minutes",
  questionsKicker: "Questions",
  questionsH2: "Good to know",
  finalH2: "Ready when you are",
  finalLead: "Your first invitation takes about two minutes. It’s free.",
  alsoLabel: "Also made for",
  also: "Also made for:",
};
