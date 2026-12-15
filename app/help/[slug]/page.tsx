// in2min2.com/help/{article}: one help article (owner, 27 Nov 2026). Made at
// build time from lib/help.ts. The date-based wording (the festive offer)
// is as of the build.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site/footer";
import { HelpChat } from "@/components/site/help-chat";
import { SiteHeader } from "@/components/site/header";
import { HelpBody } from "@/components/site/help-body";
import { ARTICLES, HELP_EMAIL, HELP_UPDATED, articleOf, bodyOf, groupOf, plainText, type NextStep } from "@/lib/help";
import { Icon } from "@/components/icons";
import { doSpot } from "@/lib/do-now";
import { SITE } from "@/lib/site-facts";
import { SHARE_IMAGE } from "@/lib/site-share";
import AppLink from "@/components/site/app-link";
import "../../site.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/help/[slug]">): Promise<Metadata> {
  const a = articleOf((await params).slug);
  if (!a) return {};
  return {
    // Google cuts titles at about 60 characters, so long ones drop the ending.
    title: a.title.length > 44 ? a.title : `${a.title} · in2min2 help`,
    description: a.summary,
    alternates: { canonical: `/help/${a.slug}` },
    openGraph: { type: "article", siteName: "in2min2", locale: "en_GB", url: `/help/${a.slug}`, title: a.title, description: a.summary, images: [SHARE_IMAGE] },
  };
}

// The one thing to do or read next, as one big button.
function NextCard({ next }: { next: NextStep }) {
  const article = next.to.startsWith("/") ? null : articleOf(next.to);
  const line = article ? `Read: ${article.title}` : next.to.startsWith("/new") ? "Opens in2min2" : next.to === "/tv" ? "Opens in2min2.com/tv" : "Opens the contact form";
  const inside = (
    <>
      <span className="s-hnexticon"><Icon name={next.icon} /></span>
      <span className="s-hnextwords"><small>Next step</small><b>{next.do}</b><span>{line}</span></span>
      <Icon name="next" />
    </>
  );
  if (next.to.startsWith("/new")) return <AppLink href={next.to} className="s-hnext">{inside}</AppLink>;
  return <Link href={article ? `/help/${next.to}` : next.to} className="s-hnext">{inside}</Link>;
}

// When the page was made (at build time), for date-based wording.
function madeAt(): number {
  return Date.now();
}

export default async function HelpArticle({ params }: PageProps<"/help/[slug]">) {
  const a = articleOf((await params).slug);
  if (!a) notFound();
  const blocks = bodyOf(a, madeAt());
  const group = groupOf(a.group);
  const related = (a.related ?? []).filter((slug) => slug !== a.next.to).map(articleOf).filter((x) => !!x);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "in2min2", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Help", item: `${SITE}/help` },
        { "@type": "ListItem", position: 3, name: a.title, item: `${SITE}/help/${a.slug}` },
      ] },
      { "@type": "Article", headline: a.title, description: a.summary, articleBody: plainText(blocks), inLanguage: "en-GB",
        dateModified: "2026-11-30", mainEntityOfPage: `${SITE}/help/${a.slug}`, author: { "@type": "Organization", name: "in2min2" }, publisher: { "@type": "Organization", name: "in2min2", url: `${SITE}/` } },
    ],
  };
  return (
    <div className="s-site">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader />
      <main>
        <section className="s-section">
          <div className="s-wrap s-narrow">
            <nav className="s-crumbs" aria-label="You are here"><Link href="/">in2min2</Link> › <Link href="/help">Help</Link> › <span>{group.title}</span></nav>
            <h1 className="s-h1 s-h1-kind">{a.title}</h1>
            <p className="s-lead">{a.summary}</p>
            <HelpBody blocks={blocks} />
            {a.doNow && (
              <div className="s-hdo">
                <AppLink href={`/new?do=${a.doNow}`} className="s-btn s-btn-go s-btn-big"><Icon name={doSpot(a.doNow).icon} className="s-i" />Do it now</AppLink>
                <p>Opens {doSpot(a.doNow).label} for your event.</p>
              </div>
            )}
            <NextCard next={a.next} />
            <p className="s-hupdated">Updated {HELP_UPDATED}</p>

            <div className="s-hstuck">
              <h2><Icon name="help" className="s-i" />Still stuck?</h2>
              <p>Write to <a className="s-hmail" href={`mailto:${HELP_EMAIL}`}>{HELP_EMAIL}</a> or use the <Link href="/contact" className="s-hmail">contact form</Link>. A real person will reply.</p>
            </div>

            {related.length > 0 && (
              <nav className="s-hmore" aria-label="Related answers">
                <h2><Icon name="book" className="s-i" />Related answers</h2>
                <ul>{related.map((r) => <li key={r.slug}><Link href={`/help/${r.slug}`}><Icon name={groupOf(r.group).icon} className="s-i" />{r.title}</Link></li>)}</ul>
              </nav>
            )}
            <p className="s-btnrow">{!a.next.to.startsWith("/new") && <AppLink href="/new" className="s-btn s-btn-go"><Icon name="next" className="s-i" />Start free</AppLink>}<Link href="/help" className="s-btn s-btn-line"><Icon name="list" className="s-i" />All help</Link></p>
          </div>
        </section>
      </main>
      <SiteFooter />
      <HelpChat />
    </div>
  );
}
