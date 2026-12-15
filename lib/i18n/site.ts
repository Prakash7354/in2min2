// Small shared words and links for the translated website pages (plan:
// docs/PLAN-website-languages.md): the kinds of event and the gallery's
// families by name, and the home page's address in each language.

import { KIND_PAGES } from "@/lib/kind-pages";
import { FAMILIES } from "@/lib/families";
import { SITE_LANGS, siteLang, type Lang } from "./locales";

const KINDS_NE: Record<string, string> = {
  birthday: "जन्मदिन", pasni: "पास्नी", bratabandha: "व्रतबन्ध", ceremony: "पारिवारिक संस्कार",
  wedding: "विवाह", engagement: "इन्गेजमेन्ट", anniversary: "विवाह वार्षिकोत्सव", reunion: "पुनर्मिलन",
  corporate: "अफिसको पार्टी", mela: "मेला", sport: "खेलकुद प्रतियोगिता", charity: "परोपकार कार्यक्रम",
  community: "सामुदायिक कार्यक्रम", lhosar: "ल्होसार", memorial: "श्रद्धाञ्जली", christmas: "क्रिसमस",
  "new-year": "नयाँ वर्षको पूर्वसन्ध्या", party: "पार्टी",
};

const FAMILIES_NE: Record<string, string> = {
  love: "विवाह र प्रेम", party: "जन्मदिन र पार्टी", culture: "पारिवारिक र सांस्कृतिक", community: "चाडपर्व र समुदाय",
};

// "Weddings", "Pasni"… in the page's language (English: lib/kind-pages.ts).
export function kindName(type: string, lang: Lang = "en"): string {
  if (lang === "ne" && KINDS_NE[type]) return KINDS_NE[type];
  return KIND_PAGES.find((k) => k.type === type)?.name ?? type;
}

export function familyName(id: string, lang: Lang = "en"): string {
  if (lang === "ne" && FAMILIES_NE[id]) return FAMILIES_NE[id];
  return FAMILIES.find((f) => f.id === id)?.name ?? id;
}

// The home page in a language: "/" or "/ne". A part of it: "/#how" or "/ne#how".
export const homePath = (lang: Lang = "en") => siteLang(lang).path || "/";
export const homeAt = (lang: Lang, hash: string) => `${siteLang(lang).path || "/"}#${hash}`;
export const helpHome = (lang: Lang = "en") => `${siteLang(lang).path}/help`;

// The home page's other languages, for the switch in the top bar (only live ones).
export const homeLangLinks = (here: Lang) =>
  SITE_LANGS.filter((l) => l.live).map((l) => ({ lang: l.code, name: l.name, href: homePath(l.code), here: l.code === here }));

// A plain page in a language: pagePath("ne", "pricing") is "/ne/pricing", English "/pricing".
export const pagePath = (lang: Lang, page: string) => `${siteLang(lang).path}/${page}`;

// The top bar's language switch for a page that exists in every live language.
export const pageLangLinks = (here: Lang, page: string) =>
  SITE_LANGS.filter((l) => l.live).map((l) => ({ lang: l.code, name: l.name, href: pagePath(l.code, page), here: l.code === here }));
