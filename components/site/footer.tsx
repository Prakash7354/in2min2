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

export function SiteFooter() {
  return (
    <>
    <HelpChat />
    <footer className="s-footer">
      <div className="s-wrap s-footgrid">
        <div className="s-footbrand">
          {/* eslint-disable-next-line @next/next/no-img-element -- the logo */}
          <img src="/brand/in2min2-logo-lockup.svg" alt="in2min2: Create, Invite, Celebrate" width={1763} height={620} />
          <p>Beautiful invitations and event pages, from the invitation to the thank-you.</p>
          <SocialLinks />
        </div>
        <nav aria-label="Make an event">
          <p className="s-foothead">Make an event</p>
          <AppLink href="/new">Start free</AppLink>
          <Link href="/#how">How it works</Link>
          <Link href="/#prices">Prices</Link>
          <Link href="/#questions">Questions</Link>
          <Link href="/new/guide">Step-by-step guide</Link>
          <Link href="/help">Help library</Link>
          <Link href="/ne/help" lang="ne" hrefLang="ne">नेपालीमा सहायता (Help in Nepali)</Link>
          <Link href="/help/add-to-home-screen">Install or add this app to your phone</Link>
          <Link href="/contact">Contact us</Link>
          <a href="mailto:hello@in2min2.com">hello@in2min2.com</a>
        </nav>
        <nav aria-label="Events" className="s-footkinds">
          <p className="s-foothead">Events</p>
          {KIND_PAGES.map((k) => <Link key={k.type} href={`/${k.type}`}>{k.name}</Link>)}
        </nav>
      </div>
      <div className="s-wrap s-footlow">
        <p>© 2026 in2min2 · A GoChuchuro product · Made in the UK</p>
        <LegalLinks className="s-legal" />
      </div>
    </footer>
    </>
  );
}
