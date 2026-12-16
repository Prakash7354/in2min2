// The translated event pages (/ne/wedding, /ne/birthday, and the same under /hi). The words are
// Gemini's, with the owner's corrections (16 Dec 2026): lib/i18n/{lang}/kinds.reply.txt, turned into
// kinds.json by scripts/i18n/import-kinds.mjs (never edit the JSON by hand).
// When the English of an event page changes (lib/kind-pages.ts or
// lib/i18n/kind-page.ts), export it again and import the new reply.
// Never add Pasni (owner, 16 Dec 2026: see docs/PLAN-website-languages.md).

import { kindPage, type KindPage } from "@/lib/kind-pages";
import { KIND_WORDS } from "./kind-page";
import { SITE_LANGS, siteLang, type Lang } from "./locales";
import HI from "./hi/kinds.json";
import NE from "./ne/kinds.json";

export const TRANSLATED_KINDS = ["wedding", "birthday"];
const SETS: Partial<Record<Lang, typeof NE>> = { ne: NE, hi: HI };

export const hasKind = (lang: Lang, type: string) => lang === "en" || (!!SETS[lang] && TRANSLATED_KINDS.includes(type));
// The event page in a language, or the English one where there is no translation.
export const kindPath = (lang: Lang, type: string) => `${hasKind(lang, type) ? siteLang(lang).path : ""}/${type}`;
export const kindLangs = (type: string): Lang[] => SITE_LANGS.map((l) => l.code).filter((l) => hasKind(l, type));

type Flat = Record<string, string>;
const list = (flat: Flat, name: string, part = "") => {
  const out: string[] = [];
  for (let i = 1; flat[`${name}.${i}${part}`]; i++) out.push(flat[`${name}.${i}${part}`]!);
  return out;
};

// The page's words and, when translated, its day plan and dishes.
export function kindText(lang: Lang, type: string): { page: KindPage; words: typeof KIND_WORDS; plan?: string[]; dishes?: string[] } | undefined {
  const en = kindPage(type);
  if (!en) return undefined;
  if (lang === "en") return { page: en, words: KIND_WORDS };
  const set = SETS[lang];
  if (!set || !hasKind(lang, type)) return undefined;
  const t: Flat = set[type as "wedding" | "birthday"];
  const answers = list(t, "answer");
  const texts = list(t, "point", ".text");
  return {
    page: {
      ...en,
      title: t["meta.title"]!, description: t["meta.description"]!, kicker: t.kicker!, h1: t.title!, intro: t.intro!,
      points: list(t, "point", ".heading").map((h, i): [string, string] => [h, texts[i]!]),
      questions: list(t, "question").map((q, i) => ({ q, a: answers[i]! })),
    },
    words: set.shared,
    plan: list(t, "plan"),
    dishes: list(t, "dish"),
  };
}
