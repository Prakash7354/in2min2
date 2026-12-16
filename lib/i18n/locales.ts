// The website's languages (plan: docs/PLAN-website-languages.md, 15 Dec 2026).
// English stays at "/"; each other language lives under its own folder, such as
// /ne/help. Only the website is translated, never the builder app, so the
// builder's button names stay in English inside translated text (in **bold**).
//
// `live`: its pages exist. `checked`: a native reader has read every page;
// until then each page carries a "translated with AI, being checked" note.

export type Lang = "en" | "ne" | "hi" | "pa";

export type SiteLang = {
  code: Lang;
  tag: string;        // for <html lang>, hreflang and schema.org
  name: string;       // in its own language, for the switcher
  readIn: string;     // "Read in Nepali", in that language
  english: string;    // its name in English
  path: string;       // the folder in the address ("" for English)
  live: boolean;
  checked: boolean;
  pages: ("pricing" | "contact" | "help")[];   // besides the home and event pages; the others link to English
  weReply: boolean;     // the owner can answer a message in this language
  stop: string;         // its full stop
  footerLink: string;   // the footer's link to it from the English pages
};

export const SITE_LANGS: SiteLang[] = [
  { code: "en", tag: "en-GB", name: "English", readIn: "Read in English", english: "English", path: "", live: true, checked: true, pages: ["pricing", "contact", "help"], weReply: true, stop: ".", footerLink: "English" },
  { code: "ne", tag: "ne", name: "नेपाली", readIn: "नेपालीमा पढ्नुहोस्", english: "Nepali", path: "/ne", live: true, checked: true, pages: ["pricing", "contact", "help"], weReply: true, stop: "।", footerLink: "नेपालीमा (in Nepali)" },
  { code: "hi", tag: "hi", name: "हिन्दी", readIn: "हिन्दी में पढ़ें", english: "Hindi", path: "/hi", live: true, checked: false, pages: ["pricing", "contact", "help"], weReply: false, stop: "।", footerLink: "हिन्दी में (in Hindi)" },
  { code: "pa", tag: "pa", name: "ਪੰਜਾਬੀ", readIn: "ਪੰਜਾਬੀ ਵਿੱਚ ਪੜ੍ਹੋ", english: "Punjabi", path: "/pa", live: false, checked: false, pages: [], weReply: false, stop: "।", footerLink: "ਪੰਜਾਬੀ ਵਿੱਚ (in Punjabi)" },
];

export const siteLang = (code: Lang): SiteLang => SITE_LANGS.find((l) => l.code === code) ?? SITE_LANGS[0];
export const liveLangs = (): SiteLang[] => SITE_LANGS.filter((l) => l.live);
export const hasPage = (lang: Lang, page: string) => (siteLang(lang).pages as string[]).includes(page);
export const langsWith = (page: string): SiteLang[] => liveLangs().filter((l) => hasPage(l.code, page));

// The same help page in another language: /help/x -> /ne/help/x.
export const helpPath = (lang: Lang, slug?: string) => `${siteLang(lang).path}/help${slug ? `/${slug}` : ""}`;
