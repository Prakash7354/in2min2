// Bundled and run by scripts/i18n/export-help.mjs: the help library's English,
// one [key] per piece of text. The page words first, then the articles.

import { ARTICLES, GROUPS, bodyOf, type Block } from "@/lib/help";
import { helpUi } from "@/lib/i18n/ui";

export type Flat = [string, string][];

function blockPieces(b: Block, key: string): Flat {
  if ("p" in b) return [[key, b.p]];
  if ("h" in b) return [[`${key}.heading`, b.h]];
  if ("steps" in b) return b.steps.map((s, i): [string, string] => [`${key}.step${i + 1}`, s]);
  if ("list" in b) return b.list.map((s, i): [string, string] => [`${key}.item${i + 1}`, s]);
  if ("tip" in b) return [[`${key}.tip`, b.tip]];
  if ("warn" in b) return [[`${key}.note`, b.warn]];
  if ("qr" in b) return [[`${key}.caption`, b.caption]];
  // Cells with no letters (numbers, prices) stay as they are.
  return b.table.flatMap((row, r) => row.flatMap((cell, c): Flat => (/[A-Za-z]{2}/.test(cell) ? [[`${key}.row${r + 1}.cell${c + 1}`, cell]] : [])));
}

export function uiPieces(): Flat {
  const ui = helpUi("en") as unknown as Record<string, unknown>;
  // These are empty in English (only translated pages show them), or take a value.
  const own: Record<string, string> = {
    found: "{n} answers. The best is first.",
    showAll: "Show all {n}",
    doItNowLine: "Opens {screen} for your event.",
    aiNote: "This page was translated into Hindi with AI and is being checked by a Hindi speaker. The in2min2 app is in English, so button names are kept in English.",
    aiNoteLink: "Read it in English",
    staleNote: "The English version of this answer has changed since. Please see the English version for the latest.",
    englishOnly: "This answer is not in Hindi yet, so it is shown in English.",
  };
  const words: Flat = Object.entries(ui)
    .filter(([k]) => !["stop"].includes(k))
    .map(([k, v]): [string, string] => [`ui.${k}`, own[k] ?? String(v)]);
  return [...words, ...GROUPS.flatMap((g): Flat => [[`group.${g.key}.title`, g.title], [`group.${g.key}.line`, g.line]])];
}

export const slugs = () => ARTICLES.map((a) => a.slug);

export function articlePieces(slug: string): Flat {
  const a = ARTICLES.find((x) => x.slug === slug)!;
  // Read as of a fixed day, so the free-until-January lines are included.
  return [
    ["title", a.title],
    ["summary", a.summary],
    ...(a.also ? [["also", a.also] as [string, string]] : []),
    ["next", a.next.do],
    ...bodyOf(a, 0).flatMap((b, i) => blockPieces(b, `b${i + 1}`)),
  ];
}
