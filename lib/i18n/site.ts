// Names and addresses for the translated website pages (plan:
// docs/PLAN-website-languages.md): the kinds of event and the gallery's
// families by name, and each page's address in each language.

import { KIND_PAGES } from "@/lib/kind-pages";
import { hasPage, langsWith, SITE_LANGS, siteLang, type Lang } from "./locales";
import { sharedWords } from "./shared";

// "Weddings", "Pasni"… in the page's language (lib/i18n/shared.ts).
export function kindName(type: string, lang: Lang = "en"): string {
  return sharedWords(lang).kinds[type] ?? KIND_PAGES.find((k) => k.type === type)?.name ?? type;
}

export function familyName(id: string, lang: Lang = "en"): string {
  return (sharedWords(lang).families as Record<string, string>)[id] ?? id;
}

// The home page in a language: "/" or "/ne". A part of it: "/#how" or "/ne#how".
export const homePath = (lang: Lang = "en") => siteLang(lang).path || "/";
export const homeAt = (lang: Lang, hash: string) => `${siteLang(lang).path || "/"}#${hash}`;
export const helpHome = (lang: Lang = "en") => (hasPage(lang, "help") ? `${siteLang(lang).path}/help` : "/help");

// The home page's other languages, for the switch in the top bar (only live ones).
export const homeLangLinks = (here: Lang) =>
  SITE_LANGS.filter((l) => l.live).map((l) => ({ lang: l.code, name: l.name, href: homePath(l.code), here: l.code === here }));

// A plain page in a language: pagePath("ne", "pricing") is "/ne/pricing", English "/pricing".
export const pagePath = (lang: Lang, page: string) => `${hasPage(lang, page) ? siteLang(lang).path : ""}/${page}`;

// The top bar's language menu for a page, in the languages that have it.
export const pageLangLinks = (here: Lang, page: string) =>
  langsWith(page).map((l) => ({ lang: l.code, name: l.name, href: pagePath(l.code, page), here: l.code === here }));
