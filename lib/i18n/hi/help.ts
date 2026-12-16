// The help library in Hindi (in2min2.com/hi/help). The words are Gemini's
// (16 Dec 2026), imported into help.json by scripts/i18n/import-help.mjs from
// the replies beside it: never edit the JSON by hand. Each article's English
// is looked up piece by piece; a piece that has changed shows in English.

import { ARTICLES, bodyOf, type Block } from "@/lib/help";
import { PLANS } from "@/lib/catalog";
import type { ArticleText, HelpPack } from "@/lib/i18n/help";
import data from "./help.json";

type Words = { title: string; summary: string; also?: string; next: string; words: Record<string, string> };

function translate(b: Block, words: Record<string, string>): Block {
  const t = (s: string) => words[s] ?? s;
  if ("p" in b) return { p: t(b.p) };
  if ("h" in b) return { h: t(b.h) };
  if ("steps" in b) return { ...b, steps: b.steps.map(t) };
  if ("list" in b) return { list: b.list.map(t) };
  if ("tip" in b) return { tip: t(b.tip) };
  if ("warn" in b) return { warn: t(b.warn) };
  if ("qr" in b) return { ...b, caption: t(b.caption) };
  // Plan names in a table's first column stay in English.
  return { ...b, table: b.table.map((row) => row.map((cell, c) => (c === 0 && PLANS.some((p) => p.name === cell) ? cell : t(cell)))) };
}

const articles: Record<string, ArticleText> = {};
for (const a of ARTICLES) {
  const w = (data.articles as Record<string, Words>)[a.slug];
  if (!w) continue;
  articles[a.slug] = {
    title: w.title, summary: w.summary, also: w.also, next: w.next,
    body: (now: number) => bodyOf(a, now).map((b) => translate(b, w.words)),
  };
}

export const HELP_HI: HelpPack = { groups: data.groups, articles };
