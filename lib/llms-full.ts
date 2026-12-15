// /llms-full.txt (9 Dec 2026): the llms.txt summary plus every help article in one plain file, so an AI assistant can
// answer how-to questions from one fetch. Made from the same data as the help pages (lib/help.ts), so it never drifts.

import { ARTICLES, GROUPS, HELP_EMAIL, HELP_UPDATED, bodyOf, type Block } from "@/lib/help";
import { localArticles, localGroups } from "@/lib/i18n/help";
import { helpPath, type Lang } from "@/lib/i18n/locales";
import { llmsText } from "@/lib/site-facts";

const SITE = "https://in2min2.com";
const clean = (s: string) => s.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, t: string, u: string) => `${t} (${u.startsWith("/") ? SITE + u : u})`);

function blockText(b: Block): string {
  if ("p" in b) return clean(b.p);
  if ("h" in b) return `### ${clean(b.h)}`;
  if ("steps" in b) return b.steps.map((s, i) => `${i + 1}. ${clean(s)}`).join("\n");
  if ("list" in b) return b.list.map((s) => `- ${clean(s)}`).join("\n");
  if ("tip" in b) return `Tip: ${clean(b.tip)}`;
  if ("warn" in b) return `Note: ${clean(b.warn)}`;
  if ("qr" in b) return clean(b.caption);
  return b.table.map((r) => r.map(clean).join(" | ")).join("\n");
}

// The help library in one language for the help chat (a language with no pack, or an article not yet translated, falls back to English).
// Links point at that language's own help pages.
export function helpLibraryText(lang: Lang, now: number): string {
  const articles = localArticles(lang);
  return localGroups(lang).map((g) => {
    const list = articles.filter((a) => a.group === g.key);
    if (!list.length) return "";
    const text = list.map((a) => `### ${a.title}\n${SITE}${helpPath(a.english ? "en" : lang, a.slug)}\n\n${a.summary}\n\n${bodyOf(a, now).map(blockText).join("\n\n")}`).join("\n\n");
    return `## ${g.title}\n\n${text}`;
  }).filter(Boolean).join("\n\n");
}

export function llmsFullText(now: number): string {
  const help = GROUPS.map((g) => {
    const list = ARTICLES.filter((a) => a.group === g.key);
    if (!list.length) return "";
    const articles = list.map((a) => `### ${a.title}\n${SITE}/help/${a.slug}\n\n${a.summary}\n\n${bodyOf(a, now).map(blockText).join("\n\n")}`).join("\n\n");
    return `## ${g.title}\n\n${articles}`;
  }).filter(Boolean).join("\n\n");
  return `${llmsText(now)}\n\n---\n\n# The help library, in full\n\nEvery article from ${SITE}/help, last updated ${HELP_UPDATED}. For anything not covered, write to ${HELP_EMAIL}.\n\n${help}\n`;
}
