// The help library in other languages (plan: docs/PLAN-website-languages.md).
// The English in lib/help.ts is the source. Each language has a pack of saved
// translations (lib/i18n/{lang}/help.ts) and a record of which English each
// was made from (help.sources.json: article -> fingerprint of its English).
// A changed English article shows its translation with an "English has
// changed" note until it is translated again; a missing one shows in English.
// List them with: node scripts/i18n/stale.mjs

import { ARTICLES, GROUPS, articleOf, bodyOf, type Article, type Block, type Group } from "@/lib/help";
import { fingerprint } from "./hash";
import { helpPath, type Lang } from "./locales";
import { HELP_NE } from "./ne/help";
import NE_SOURCES from "./ne/help.sources.json";
import { HELP_HI } from "./hi/help";
import HI_SOURCES from "./hi/help.sources.json";

// One article's words in another language. Button names stay English, in **bold**.
export type ArticleText = {
  title: string;
  summary: string;
  also?: string;        // extra search words in that language
  next: string;         // the Next step's words
  body: Block[] | ((now: number) => Block[]);
};
export type HelpPack = { groups: Record<string, { title: string; line: string }>; articles: Record<string, ArticleText> };

const PACKS: Partial<Record<Lang, { pack: HelpPack; sources: Record<string, string> }>> = {
  ne: { pack: HELP_NE, sources: NE_SOURCES },
  hi: { pack: HELP_HI, sources: HI_SOURCES as Record<string, string> },
};

// The fingerprint of an article's English. Date-based wording is read as of a
// fixed day, so it does not change by itself.
export function helpSource(a: Article): string {
  return fingerprint(JSON.stringify([a.title, a.summary, a.next.do, bodyOf(a, 0)]));
}

export type LocalArticle = Article & { lang: Lang; stale: boolean; english: boolean };

// Links to other help articles stay in the same language.
function relink(text: string, lang: Lang): string {
  if (lang === "en") return text;
  return text.replace(/\]\(\/help(\/[a-z0-9-]+)?\)/g, (_m, slug: string | undefined) => `](${helpPath(lang, slug?.slice(1))})`);
}
function relinkBlock(b: Block, lang: Lang): Block {
  const r = (s: string) => relink(s, lang);
  if ("p" in b) return { p: r(b.p) };
  if ("h" in b) return { h: r(b.h) };
  if ("steps" in b) return { ...b, steps: b.steps.map(r) };
  if ("list" in b) return { list: b.list.map(r) };
  if ("tip" in b) return { tip: r(b.tip) };
  if ("warn" in b) return { warn: r(b.warn) };
  if ("qr" in b) return { ...b, caption: r(b.caption) };
  return { ...b, table: b.table.map((row) => row.map(r)) };
}

export function localArticle(lang: Lang, slug: string): LocalArticle | undefined {
  const a = articleOf(slug);
  if (!a) return undefined;
  const found = PACKS[lang];
  const t = found?.pack.articles[slug];
  if (lang === "en" || !found || !t) return { ...a, lang, stale: false, english: lang !== "en" };
  const body = t.body;
  return {
    ...a,
    lang,
    title: t.title,
    summary: t.summary,
    // English search words too, so "rsvp" or "whatsapp" still find it.
    also: [t.also, a.also, a.title].filter(Boolean).join(" "),
    next: { ...a.next, do: t.next },
    body: (now: number) => (typeof body === "function" ? body(now) : body).map((b) => relinkBlock(b, lang)),
    stale: found.sources[slug] !== helpSource(a),
    english: false,
  };
}

export const localArticles = (lang: Lang): LocalArticle[] => ARTICLES.map((a) => localArticle(lang, a.slug)!);

export function localGroups(lang: Lang): Group[] {
  const g = PACKS[lang]?.pack.groups;
  return GROUPS.map((x) => (g?.[x.key] ? { ...x, ...g[x.key] } : x));
}

// Which languages have this article (for hreflang and the switcher).
export function helpLangs(slug?: string): Lang[] {
  const out: Lang[] = ["en"];
  for (const [lang, found] of Object.entries(PACKS) as [Lang, { pack: HelpPack }][]) {
    if (!slug || found.pack.articles[slug]) out.push(lang);
  }
  return out;
}

// For scripts/i18n/stale.mjs: every article's English fingerprint, and each
// language's missing and out-of-date articles.
export function staleReport() {
  const english = Object.fromEntries(ARTICLES.map((a) => [a.slug, helpSource(a)]));
  const langs = Object.entries(PACKS).map(([lang, found]) => ({
    lang,
    missing: ARTICLES.filter((a) => !found!.pack.articles[a.slug]).map((a) => a.slug),
    stale: ARTICLES.filter((a) => found!.pack.articles[a.slug] && found!.sources[a.slug] !== english[a.slug]).map((a) => a.slug),
  }));
  return { english, langs };
}
