// The help library's two pages, in any website language: the list with its
// search box (in2min2.com/help, /ne/help) and one article (/help/{slug},
// /ne/help/{slug}). The route files under app/help and app/ne/help are thin
// wrappers. Made at build time; date-based wording is as of the build.
// Articles: lib/help.ts (English), lib/i18n/{lang}/help.ts (translations).

import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader, type LangLink } from "@/components/site/header";
import { HelpSearch, type HelpEntry } from "@/components/site/help-search";
import { HelpBody } from "@/components/site/help-body";
import { Icon } from "@/components/icons";
import AppLink from "@/components/site/app-link";
import { HELP_EMAIL, HELP_UPDATED, bodyOf, plainText, type NextStep } from "@/lib/help";
import { helpLangs, localArticle, localArticles, localGroups } from "@/lib/i18n/help";
import { helpPath, siteLang, type Lang } from "@/lib/i18n/locales";
import { helpUi } from "@/lib/i18n/ui";
import { words } from "@/lib/help-search";
import { doSpot } from "@/lib/do-now";
import { SITE } from "@/lib/site-facts";
import { SHARE_IMAGE } from "@/lib/site-share";

// When the page was made (at build time), for date-based wording.
function madeAt(): number {
  return Date.now();
}

// hreflang links: every language that has this page, plus English as the default.
function alternates(slug?: string): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const lang of helpLangs(slug)) languages[siteLang(lang).tag] = helpPath(lang, slug);
  languages["x-default"] = helpPath("en", slug);
  return { canonical: helpPath("en", slug), languages };
}
const canonicalFor = (lang: Lang, slug?: string) => ({ ...alternates(slug), canonical: helpPath(lang, slug) });

// The language switch in the top bar.
function langLinks(here: Lang, slug?: string): LangLink[] {
  return helpLangs(slug).map((lang) => ({ lang, name: siteLang(lang).name, href: helpPath(lang, slug), here: lang === here }));
}

// "Translated with AI, being checked" (until a native reader has checked it).
function TranslationNote({ lang, slug, stale, english }: { lang: Lang; slug?: string; stale?: boolean; english?: boolean }) {
  if (lang === "en") return null;
  const ui = helpUi(lang);
  const lines = [english ? ui.englishOnly : stale ? ui.staleNote : null, siteLang(lang).checked ? null : ui.aiNote].filter(Boolean);
  if (!lines.length) return null;
  return (
    <p className="s-langnote" role="note">
      <Icon name="globe" className="s-i" />
      <span>{lines.join(" ")} <Link href={helpPath("en", slug)} lang="en-GB" hrefLang="en-GB">{ui.aiNoteLink}</Link></span>
    </p>
  );
}

// On an English page: "Read in Nepali" for each language that has it.
function LangOffer({ lang, slug }: { lang: Lang; slug?: string }) {
  if (lang !== "en") return null;
  const others = helpLangs(slug).filter((l) => l !== "en");
  if (!others.length) return null;
  return (
    <p className="s-langoffer">
      {others.map((l) => <Link key={l} href={helpPath(l, slug)} lang={siteLang(l).tag} hrefLang={siteLang(l).tag}><Icon name="globe" className="s-i" />{siteLang(l).readIn}</Link>)}
    </p>
  );
}

export function helpIndexMetadata(lang: Lang): Metadata {
  const ui = helpUi(lang);
  return { title: ui.indexTitle, description: ui.indexDescription, alternates: canonicalFor(lang) };
}

export function HelpIndex({ lang }: { lang: Lang }) {
  const ui = helpUi(lang);
  const now = madeAt();
  const articles = localArticles(lang);
  const groups = localGroups(lang);
  // Each article's own words are searched too; each word is sent once.
  const entries: HelpEntry[] = articles.map((a) => ({
    slug: a.slug, group: a.group, title: a.title, summary: a.summary, also: a.also ?? "",
    body: [...new Set(words(plainText(bodyOf(a, now))))].join(" "),
  }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "in2min2", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: ui.help, item: `${SITE}${helpPath(lang)}` },
      ] },
      { "@type": "CollectionPage", name: ui.indexTitle, url: `${SITE}${helpPath(lang)}`, inLanguage: siteLang(lang).tag,
        hasPart: articles.map((a) => ({ "@type": "WebPage", name: a.title, url: `${SITE}${helpPath(lang, a.slug)}` })) },
    ],
  };
  return (
    <div className="s-site" lang={siteLang(lang).tag}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader langs={langLinks(lang)} />
      <main>
        <section className="s-section">
          <div className="s-wrap" style={{ maxWidth: 1000 }}>
            <TranslationNote lang={lang} />
            <LangOffer lang={lang} />
            <p className="s-kicker">{ui.kicker}</p>
            <h1 className="s-h1 s-h1-kind">{ui.heading}</h1>
            <p className="s-lead">{ui.lead}</p>
            <HelpSearch groups={groups} entries={entries} lang={lang} />
            <div className="s-hstuck">
              <h2><Icon name="help" className="s-i" />{ui.cantFind}</h2>
              <p>{ui.cantFindText} <a className="s-hmail" href={`mailto:${HELP_EMAIL}`}>{HELP_EMAIL}</a> {ui.orUse} <Link href="/contact" className="s-hmail">{ui.contactForm}</Link>{ui.stop}</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function helpArticleMetadata(lang: Lang, slug: string): Metadata {
  const a = localArticle(lang, slug);
  if (!a) return {};
  return {
    // Google cuts titles at about 60 characters, so long ones drop the ending.
    title: a.title.length > 44 ? a.title : `${a.title}${helpUi(lang).titleEnd}`,
    description: a.summary,
    alternates: canonicalFor(lang, slug),
    openGraph: { type: "article", siteName: "in2min2", locale: lang === "en" ? "en_GB" : siteLang(lang).tag, url: helpPath(lang, slug), title: a.title, description: a.summary, images: [SHARE_IMAGE] },
  };
}

// The one thing to do or read next, as one big button.
function NextCard({ next, lang }: { next: NextStep; lang: Lang }) {
  const ui = helpUi(lang);
  const article = next.to.startsWith("/") ? null : localArticle(lang, next.to);
  const line = article ? `${ui.read} ${article.title}` : next.to.startsWith("/new") ? ui.opensApp : next.to === "/tv" ? ui.opensTv : ui.opensContact;
  const inside = (
    <>
      <span className="s-hnexticon"><Icon name={next.icon} /></span>
      <span className="s-hnextwords"><small>{ui.nextStep}</small><b>{next.do}</b><span>{line}</span></span>
      <Icon name="next" />
    </>
  );
  if (next.to.startsWith("/new")) return <AppLink href={next.to} className="s-hnext">{inside}</AppLink>;
  return <Link href={article ? helpPath(lang, next.to) : next.to} className="s-hnext">{inside}</Link>;
}

export function HelpArticle({ lang, slug }: { lang: Lang; slug: string }) {
  const a = localArticle(lang, slug)!;
  const ui = helpUi(lang);
  const blocks = bodyOf(a, madeAt());
  const group = localGroups(lang).find((g) => g.key === a.group)!;
  const groups = localGroups(lang);
  const related = (a.related ?? []).filter((s) => s !== a.next.to).map((s) => localArticle(lang, s)).filter((x) => !!x);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "in2min2", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: ui.help, item: `${SITE}${helpPath(lang)}` },
        { "@type": "ListItem", position: 3, name: a.title, item: `${SITE}${helpPath(lang, slug)}` },
      ] },
      { "@type": "Article", headline: a.title, description: a.summary, articleBody: plainText(blocks), inLanguage: a.english ? "en-GB" : siteLang(lang).tag,
        dateModified: "2026-12-15", mainEntityOfPage: `${SITE}${helpPath(lang, slug)}`, author: { "@type": "Organization", name: "in2min2" }, publisher: { "@type": "Organization", name: "in2min2", url: `${SITE}/` } },
    ],
  };
  return (
    <div className="s-site" lang={a.english ? "en-GB" : siteLang(lang).tag}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader langs={langLinks(lang, slug)} />
      <main>
        <section className="s-section">
          <div className="s-wrap s-narrow">
            <nav className="s-crumbs" aria-label={ui.crumbs}><Link href="/">in2min2</Link> › <Link href={helpPath(lang)}>{ui.help}</Link> › <span>{group.title}</span></nav>
            <TranslationNote lang={lang} slug={slug} stale={a.stale} english={a.english} />
            <LangOffer lang={lang} slug={slug} />
            <h1 className="s-h1 s-h1-kind">{a.title}</h1>
            <p className="s-lead">{a.summary}</p>
            <HelpBody blocks={blocks} lang={lang} />
            {a.doNow && (
              <div className="s-hdo">
                <AppLink href={`/new?do=${a.doNow}`} className="s-btn s-btn-go s-btn-big"><Icon name={doSpot(a.doNow).icon} className="s-i" />{ui.doItNow}</AppLink>
                <p>{ui.doItNowLine(doSpot(a.doNow).label)}</p>
              </div>
            )}
            <NextCard next={a.next} lang={lang} />
            <p className="s-hupdated">{ui.updated} {HELP_UPDATED}</p>

            <div className="s-hstuck">
              <h2><Icon name="help" className="s-i" />{ui.stillStuck}</h2>
              <p>{ui.writeTo} <a className="s-hmail" href={`mailto:${HELP_EMAIL}`}>{HELP_EMAIL}</a> {ui.orUse} <Link href="/contact" className="s-hmail">{ui.contactForm}</Link>{ui.stop} {ui.realPerson}</p>
            </div>

            {related.length > 0 && (
              <nav className="s-hmore" aria-label={ui.related}>
                <h2><Icon name="book" className="s-i" />{ui.related}</h2>
                <ul>{related.map((r) => <li key={r.slug}><Link href={helpPath(lang, r.slug)}><Icon name={groups.find((g) => g.key === r.group)!.icon} className="s-i" />{r.title}</Link></li>)}</ul>
              </nav>
            )}
            <p className="s-btnrow">{!a.next.to.startsWith("/new") && <AppLink href="/new" className="s-btn s-btn-go"><Icon name="next" className="s-i" />{ui.startFree}</AppLink>}<Link href={helpPath(lang)} className="s-btn s-btn-line"><Icon name="list" className="s-i" />{ui.allHelp}</Link></p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
