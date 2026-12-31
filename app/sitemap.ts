// The list of pages search engines may show (owner, 22 Nov 2026), sent to
// Google Search Console and Bing Webmaster Tools as https://in2min2.com/sitemap.xml.
// Guests' event pages are never listed (they are noindex). The Privacy, Terms
// and Prices pages join the list when the drafts are approved (DRAFT false).

import type { MetadataRoute } from "next";
import { DRAFT, UPDATED } from "@/components/legal/legal-page";
import { ARTICLES, HELP_UPDATED } from "@/lib/help";
import { KIND_PAGES } from "@/lib/kind-pages";
import { kindLangs, kindPath } from "@/lib/i18n/kinds";
import { helpLangs } from "@/lib/i18n/help";
import { helpPath, langsWith, liveLangs, siteLang } from "@/lib/i18n/locales";
import { homePath, pagePath } from "@/lib/i18n/site";
import { stillsFor } from "@/lib/design-stills";

const SITE = "https://in2min2.com";
// When each group of pages last really changed (9 Dec 2026), for search engines' "lastmod". Be honest: change a date only when
// that group's words change. The help and legal dates are the ones shown on those pages.
const SITE_UPDATED = "31 December 2026";   // the design pictures were added to the event pages
const HOME_NE_UPDATED = "15 December 2026";   // the Nepali home page (/ne)
const KINDS_NE_UPDATED = "30 December 2026";  // the Nepali event pages (/ne/wedding, /ne/birthday)
const HI_UPDATED = "16 December 2026";        // the Hindi pages (/hi…)
const day = (s: string) => new Date(`${s} 12:00 UTC`);
// The help pages in every language that has them, each listing all its languages (hreflang).
function helpPages(slug: string | undefined, priority: number): MetadataRoute.Sitemap {
  const langs = helpLangs(slug);
  const languages = Object.fromEntries(langs.map((l) => [siteLang(l).tag, `${SITE}${helpPath(l, slug)}`]));
  return langs.map((l) => ({ url: `${SITE}${helpPath(l, slug)}`, lastModified: day(HELP_UPDATED), changeFrequency: "monthly" as const, priority, alternates: { languages } }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    // The home page in each live language (English at /, Nepali at /ne since 15 Dec 2026), each listing all of them.
    ...liveLangs().map((l) => ({
      url: `${SITE}${homePath(l.code)}`, lastModified: day(l.code === "en" ? SITE_UPDATED : l.code === "hi" ? HI_UPDATED : HOME_NE_UPDATED),
      changeFrequency: "weekly" as const, priority: l.code === "en" ? 1 : 0.8,
      alternates: { languages: Object.fromEntries(liveLangs().map((x) => [x.tag, `${SITE}${homePath(x.code)}`])) },
    })),
    { url: `${SITE}/new`, lastModified: day(SITE_UPDATED), changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/new/guide`, lastModified: day(SITE_UPDATED), changeFrequency: "monthly", priority: 0.6 },
    // Contact in each live language (Nepali since 15 Dec 2026).
    ...langsWith("contact").map((l) => ({
      url: `${SITE}${pagePath(l.code, "contact")}`, lastModified: day(l.code === "en" ? SITE_UPDATED : l.code === "hi" ? HI_UPDATED : HOME_NE_UPDATED),
      changeFrequency: "yearly" as const, priority: 0.4,
      alternates: { languages: Object.fromEntries(langsWith("contact").map((x) => [x.tag, `${SITE}${pagePath(x.code, "contact")}`])) },
    })),
    { url: `${SITE}/try`, lastModified: day(SITE_UPDATED), changeFrequency: "monthly", priority: 0.6 },
    // The help library (27 Nov 2026), and in Nepali (/ne/help, 15 Dec 2026).
    ...helpPages(undefined, 0.6),
    ...ARTICLES.flatMap((a) => helpPages(a.slug, 0.5)),
    // The page for each kind of event (in2min2.com/pasni…), never the guests' pages under them.
    // Wedding and birthday are also in Nepali (16 Dec 2026), each listing both.
    ...KIND_PAGES.flatMap((k) => {
      const langs = kindLangs(k.type);
      const languages = Object.fromEntries(langs.map((l) => [siteLang(l).tag, `${SITE}${kindPath(l, k.type)}`]));
      return langs.map((l) => ({
        url: `${SITE}${kindPath(l, k.type)}`, lastModified: day(l === "en" ? SITE_UPDATED : l === "hi" ? HI_UPDATED : KINDS_NE_UPDATED), changeFrequency: "monthly" as const,
        priority: l === "en" ? 0.7 : 0.6, ...(langs.length > 1 && { alternates: { languages } }),
        // the real pictures of this kind's designs (31 Dec 2026), listed on the English page so image search finds them
        ...(l === "en" && stillsFor(k.type).length > 0 && { images: stillsFor(k.type).map((st) => `${SITE}${st.src}`) }),
      }));
    }),
  ];
  if (!DRAFT) {
    pages.push(
      ...langsWith("pricing").map((l) => ({
        url: `${SITE}${pagePath(l.code, "pricing")}`, lastModified: day(l.code === "en" ? UPDATED : l.code === "hi" ? HI_UPDATED : HOME_NE_UPDATED),
        changeFrequency: "monthly" as const, priority: l.code === "en" ? 0.6 : 0.5,
        alternates: { languages: Object.fromEntries(langsWith("pricing").map((x) => [x.tag, `${SITE}${pagePath(x.code, "pricing")}`])) },
      })),
      { url: `${SITE}/privacy`, lastModified: day(UPDATED), changeFrequency: "yearly", priority: 0.3 },
      { url: `${SITE}/terms`, lastModified: day(UPDATED), changeFrequency: "yearly", priority: 0.3 },
    );
  }
  return pages;
}
