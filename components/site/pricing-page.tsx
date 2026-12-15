// in2min2.com/pricing and in2min2.com/ne/pricing: prices, launch offers, and the
// written rules for reduced fees (owner's request, 14 Nov 2026: "fair and consistent";
// docs/CONCEPT.md 5e and 5h). Prices come from lib/catalog.ts, so they always match the builder.
// One component for both languages (15 Dec 2026); the words are in lib/i18n/pricing.tsx.
// The legal pages (terms, privacy) stay English, so links to them say so.

import type { Metadata } from "next";
import Link from "next/link";
import { ADDRESS, CONTACT, DRAFT, UPDATED, legalMetadata } from "@/components/legal/legal-page";
import { PlanCards } from "@/components/site/plan-cards";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { HomeLangNote } from "@/components/site/lang-note";
import { SAME_AGAIN_PERCENT, WELCOME_BACK_PERCENT, PLANS, formatPence, plan } from "@/lib/catalog";
import { pricingJsonLd } from "@/lib/site-facts";
import AppLink from "@/components/site/app-link";
import { Icon, type IconName } from "@/components/icons";
import { pricingWords, type PricingCtx } from "@/lib/i18n/pricing";
import { liveLangs, siteLang, type Lang } from "@/lib/i18n/locales";
import { pagePath, pageLangLinks } from "@/lib/i18n/site";

// The page's title, description and language links.
export function pricingMetadata(lang: Lang): Metadata {
  const t = pricingWords(lang).meta;
  if (lang === "en") return legalMetadata(t.title, t.description, "/pricing");
  const languages: Record<string, string> = Object.fromEntries(liveLangs().map((l) => [l.tag, pagePath(l.code, "pricing")]));
  languages["x-default"] = "/pricing";
  return {
    title: `${t.title} · in2min2`, description: t.description,
    alternates: { canonical: pagePath(lang, "pricing"), languages },
    robots: DRAFT ? { index: false, follow: false } : undefined,
    openGraph: { type: "website", siteName: "in2min2", locale: siteLang(lang).tag, url: pagePath(lang, "pricing"), title: t.title, description: t.description },
  };
}

// The time this page was made (a function, so it isn't read during render). The festive offer is checked against it.
function madeAt(): number {
  return Date.now();
}

const MONTHS_NE: Record<string, string> = {
  January: "जनवरी", February: "फेब्रुअरी", March: "मार्च", April: "अप्रिल", May: "मे", June: "जुन",
  July: "जुलाई", August: "अगस्ट", September: "सेप्टेम्बर", October: "अक्टोबर", November: "नोभेम्बर", December: "डिसेम्बर",
};
const dateIn = (lang: Lang, s: string) => (lang === "ne" ? s.replace(/[A-Za-z]+/, (m) => MONTHS_NE[m] ?? m) : s);

export function PricingPage({ lang }: { lang: Lang }) {
  const now = madeAt();
  const t = pricingWords(lang);
  const ne = lang === "ne";
  const community = plan("community");
  const c: PricingCtx = {
    mail: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>,
    address: ADDRESS,
    pack: formatPence(PLANS[0].packPence ?? 0),
    bookingFee: `${community.bookingFeeBps / 100}% + ${community.bookingFeePence}p`,
    halfSeason: formatPence(plan("season").pricePence / 2),
    halfFeePct: String(community.bookingFeeBps / 200), halfFeePence: String(community.bookingFeePence / 2),
    sameAgain: SAME_AGAIN_PERCENT, welcomeBack: WELCOME_BACK_PERCENT,
  };
  const tick = (icon: IconName, line: React.ReactNode, i: number) => <li key={i}><Icon name={icon} className="s-i" />{line}</li>;
  const shortIcons: IconName[] = ["people", "tree", "heart", "tag", "envelope"];
  const noteIcons1: IconName[] = ["people", "switches", "check", "calendar"];
  const publicIcons: IconName[] = ["check", "hourglass", "coins", "tag", "lock"];
  const noteIcons3: IconName[] = ["info", "info"];
  const fairIcons: IconName[] = ["people", "pen", "message", "tag"];
  const stepIcons: IconName[] = ["user", "calendar", "tag"];
  const laterIcons: IconName[] = ["calendar", "gift", "check"];
  return (
    <div className="s-site" lang={ne ? siteLang(lang).tag : undefined}>
      {!ne && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingJsonLd(now)).replace(/</g, "\\u003c") }} />}
      <SiteHeader lang={lang} langs={pageLangLinks(lang, "pricing")} />
      <HomeLangNote lang={lang} english="/pricing" />
      <main>
        <section className="s-section s-pr-top">
          <div className="s-wrap s-narrow">
            <p className="s-kicker">{t.kicker}</p>
            <h1 className="s-h1">{t.h1}</h1>
            <p className="s-lead">{t.lead}</p>
            <p className="s-small">{t.updated} {dateIn(lang, UPDATED)}</p>
            <div className="s-pr-short">
              <h2 className="s-h3"><Icon name="list" className="s-i" />{t.shortH}</h2>
              <ul className="s-pr-ticks">{t.short(c).map((line, i) => tick(shortIcons[i], line, i))}</ul>
            </div>
          </div>
        </section>

        <section id="prices" className="s-section s-tint">
          <div className="s-wrap">
            <p className="s-kicker">{t.s1.kicker}</p>
            <h2 className="s-h2"><Icon name="coins" className="s-i" />{t.s1.h2}</h2>
            <p className="s-lead">{t.s1.lead}</p>
            <div className="s-offer">
              <span className="s-offer-tag">{t.s1.offerTag}</span>
              <p className="s-offer-h">{t.s1.offerH}</p>
              <p>{t.s1.offerText}</p>
              <AppLink href="/new" className="s-btn s-btn-go"><Icon name="next" className="s-i" />{t.s1.start}</AppLink>
            </div>
            <h3 className="s-h3"><Icon name="calendar" className="s-i" />{t.s1.fromH3}</h3>
            <PlanCards now={now} lang={lang} />
            <ul className="s-pr-ticks s-pr-notes">{t.s1.notes(c).map((line, i) => tick(noteIcons1[i], line, i))}</ul>

            <h3 className="s-h3"><Icon name="trophy" className="s-i" />{t.s1.publicH3}</h3>
            <div className="s-pr-card">
              <ul className="s-pr-ticks">{t.s1.publicTicks(c).map((line, i) => tick(publicIcons[i], line, i))}</ul>
            </div>
          </div>
        </section>

        <section id="offers" className="s-section">
          <div className="s-wrap s-narrow">
            <p className="s-kicker">{t.s2.kicker}</p>
            <h2 className="s-h2"><Icon name="gift" className="s-i" />{t.s2.h2}</h2>
            <div className="s-pr-cards">
              {t.s2.cards.map((card) => (
                <div key={card.h} className="s-pr-card">
                  <p className="s-pr-h"><Icon name={card.icon as IconName} className="s-i" />{card.h}</p>
                  <p>{card.t}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="reduced" className="s-section s-tint">
          <div className="s-wrap s-narrow">
            <p className="s-kicker">{t.s3.kicker}</p>
            <h2 className="s-h2"><Icon name="book" className="s-i" />{t.s3.h2}</h2>
            <p className="s-lead">{t.s3.lead}</p>
            <div className="s-pr-rules">
              {t.s3.rules.map((r) => <Rule key={r.who} level={r.level} label={t.s3.levels[r.level]} who={r.who} how={r.how} />)}
            </div>
            <ul className="s-pr-ticks s-pr-notes">{t.s3.notes(c).map((line, i) => tick(noteIcons3[i], line, i))}</ul>
          </div>
        </section>

        <section id="fair" className="s-section">
          <div className="s-wrap s-narrow">
            <p className="s-kicker">{t.s4.kicker}</p>
            <h2 className="s-h2"><Icon name="shield" className="s-i" />{t.s4.h2}</h2>
            <ul className="s-pr-ticks">{t.s4.ticks.map((line, i) => tick(fairIcons[i], line, i))}</ul>

            <h2 id="ask" className="s-h3"><Icon name="help" className="s-i" />{t.s4.askH}</h2>
            <p className="s-pr-p">{t.s4.askPre(c)}</p>
            <ol className="s-pr-steps">{t.s4.askSteps.map((line, i) => tick(stepIcons[i], line, i))}</ol>
            <p className="s-pr-p">{t.s4.askPost}</p>

            <h2 id="later" className="s-h3"><Icon name="hourglass" className="s-i" />{t.s4.laterH}</h2>
            <ul className="s-pr-ticks">{t.s4.later(c).map((line, i) => tick(laterIcons[i], line, i))}</ul>
            <p className="s-pr-p">{t.s4.seeTerms(<Link href="/terms#prices" lang="en-GB">{ne ? "सर्तहरू (अंग्रेजीमा)" : "terms"}</Link>)}</p>
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}

function Rule({ level, label, who, how }: { level: "Free" | "Half" | "Full"; label: string; who: string; how: string }) {
  return (
    <div className="s-pr-rule">
      <span className="s-pr-level" data-level={level}>{label}</span>
      <div>
        <p className="s-pr-h">{who}</p>
        <p className="s-pr-how">{how}</p>
      </div>
    </div>
  );
}
