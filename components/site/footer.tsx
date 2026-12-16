// The website's footer, on the home page and every event page (owner, 23 Nov
// 2026): links to every kind of event's page, so people and search engines
// can reach them all. It also holds the Ask AI helper (15 Dec 2026), so the
// button is on every website page (not guests' pages or the builder).

import Link from "next/link";
import { LegalLinks } from "@/components/legal/legal-page";
import { KIND_PAGES } from "@/lib/kind-pages";
import { SocialLinks } from "@/components/site/social";
import AppLink from "@/components/site/app-link";
import { HelpChat } from "@/components/site/help-chat";
import type { Lang } from "@/lib/i18n/locales";
import { kindPath } from "@/lib/i18n/kinds";
import { helpHome, homeAt, kindName, pagePath } from "@/lib/i18n/site";

const EN = { tagline: "Beautiful invitations and event pages, from the invitation to the thank-you.", make: "Make an event", start: "Start free", how: "How it works", prices: "Prices",
  questions: "Questions", guide: "Step-by-step guide", help: "Help library", install: "Install or add this app to your phone", contact: "Contact us", events: "Events",
  low: "© 2026 in2min2 · A GoChuchuro product · Made in the UK" };
const NE: typeof EN = { tagline: "निमन्त्रणादेखि धन्यवादसम्म, सुन्दर निमन्त्रणा र कार्यक्रम पेज।", make: "कार्यक्रम बनाउनुहोस्", start: "निःशुल्क सुरु गर्नुहोस्", how: "यसले कसरी काम गर्छ", prices: "मूल्य",
  questions: "प्रश्नहरू", guide: "चरणबद्ध गाइड (अंग्रेजीमा)", help: "सहायता पुस्तकालय", install: "यो एप आफ्नो फोनमा थप्नुहोस्", contact: "सम्पर्क गर्नुहोस्", events: "कार्यक्रमहरू",
  low: "© 2026 in2min2 · GoChuchuro को उत्पादन · बेलायतमा बनाइएको" };

export function SiteFooter({ lang = "en" }: { lang?: Lang }) {
  const w = lang === "ne" ? NE : EN;
  return (
    <>
    <HelpChat />
    <footer className="s-footer">
      <div className="s-wrap s-footgrid">
        <div className="s-footbrand">
          {/* eslint-disable-next-line @next/next/no-img-element -- the logo */}
          <img src="/brand/in2min2-logo-lockup.svg" alt="in2min2: Create, Invite, Celebrate" width={1763} height={620} />
          <p>{w.tagline}</p>
          <SocialLinks />
        </div>
        <nav aria-label={w.make}>
          <p className="s-foothead">{w.make}</p>
          <AppLink href="/new">{w.start}</AppLink>
          <Link href={homeAt(lang, "how")}>{w.how}</Link>
          <Link href={homeAt(lang, "prices")}>{w.prices}</Link>
          <Link href={homeAt(lang, "questions")}>{w.questions}</Link>
          <Link href="/new/guide">{w.guide}</Link>
          <Link href={helpHome(lang)}>{w.help}</Link>
          {lang === "ne"
            ? <Link href="/" lang="en-GB" hrefLang="en-GB">English website (अंग्रेजी)</Link>
            : <Link href="/ne" lang="ne" hrefLang="ne">नेपालीमा (in Nepali)</Link>}
          <Link href={`${helpHome(lang)}/add-to-home-screen`}>{w.install}</Link>
          <Link href={pagePath(lang, "contact")}>{w.contact}</Link>
          <a href="mailto:hello@in2min2.com">hello@in2min2.com</a>
        </nav>
        <nav aria-label={w.events} className="s-footkinds">
          <p className="s-foothead">{w.events}</p>
          {KIND_PAGES.map((k) => <Link key={k.type} href={kindPath(lang, k.type)}>{kindName(k.type, lang)}</Link>)}
        </nav>
      </div>
      <div className="s-wrap s-footlow">
        <p>{w.low}</p>
        <LegalLinks className="s-legal" />
      </div>
    </footer>
    </>
  );
}
