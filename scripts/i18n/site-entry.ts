// Bundled and run by scripts/i18n/export-site.mjs and import-site.mjs (it
// needs the "@/..." paths). The home page's words, its questions and the
// shared parts of the website, one [key] per piece of text.

import { homeWords } from "@/lib/i18n/home";
import { homeQuestions } from "@/lib/i18n/faq";
import { sharedWords } from "@/lib/i18n/shared";
import { contactWords } from "@/lib/i18n/contact";
import { plainPricing } from "@/lib/i18n/pricing";
import type { Lang } from "@/lib/i18n/locales";

type Tree = string | Tree[] | { [k: string]: Tree };
export type Flat = [string, string][];

export const pages = (lang: Lang): Record<string, Tree> => ({
  "/": { home: homeWords(lang) as unknown as Tree, faq: homeQuestions(lang) as unknown as Tree },
  "/(shared by all pages)": { shared: sharedWords(lang) as unknown as Tree },
  // English only: a translation arrives as JSON and is read by pricing.tsx.
  ...(lang === "en" && { "/pricing": { pricing: plainPricing() as unknown as Tree }, "/contact": { contact: contactWords(lang) as unknown as Tree } }),
});

// { a: { b: ["x"] } } -> [["a.b.1", "x"]]. Empty pieces are not sent.
export function flat(tree: Tree, key = ""): Flat {
  if (typeof tree === "string") return tree ? [[key, tree]] : [];
  const entries: [string, Tree][] = Array.isArray(tree) ? tree.map((v, i) => [String(i + 1), v]) : Object.entries(tree);
  return entries.flatMap(([k, v]) => flat(v, key ? `${key}.${k}` : k));
}

// The English shape with every piece replaced by the translation; missing keys are listed.
export function fillIn(tree: Tree, got: Map<string, string>, missing: string[], key = ""): Tree {
  if (typeof tree === "string") {
    if (!tree) return "";
    const t = got.get(key);
    if (t === undefined) missing.push(key);
    return t ?? tree;
  }
  if (Array.isArray(tree)) return tree.map((v, i) => fillIn(v, got, missing, key ? `${key}.${i + 1}` : String(i + 1)));
  return Object.fromEntries(Object.entries(tree).map(([k, v]) => [k, fillIn(v, got, missing, key ? `${key}.${k}` : k)]));
}
