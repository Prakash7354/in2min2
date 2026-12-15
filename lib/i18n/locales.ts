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
};

export const SITE_LANGS: SiteLang[] = [
  { code: "en", tag: "en-GB", name: "English", readIn: "Read in English", english: "English", path: "", live: true, checked: true },
  { code: "ne", tag: "ne", name: "नेपाली", readIn: "नेपालीमा पढ्नुहोस्", english: "Nepali", path: "/ne", live: true, checked: false },
  { code: "hi", tag: "hi", name: "हिन्दी", readIn: "हिन्दी में पढ़ें", english: "Hindi", path: "/hi", live: false, checked: false },
  { code: "pa", tag: "pa", name: "ਪੰਜਾਬੀ", readIn: "ਪੰਜਾਬੀ ਵਿੱਚ ਪੜ੍ਹੋ", english: "Punjabi", path: "/pa", live: false, checked: false },
];

export const siteLang = (code: Lang): SiteLang => SITE_LANGS.find((l) => l.code === code) ?? SITE_LANGS[0];
export const liveLangs = (): SiteLang[] => SITE_LANGS.filter((l) => l.live);

// The same help page in another language: /help/x -> /ne/help/x.
export const helpPath = (lang: Lang, slug?: string) => `${siteLang(lang).path}/help${slug ? `/${slug}` : ""}`;
