// The website's footer, on the home page and every event page (owner, 23 Nov
// 2026): links to every kind of event's page, so people and search engines
// can reach them all. It also holds the Ask AI helper (15 Dec 2026), so the
// button is on every website page (not guests' pages or the builder).

import Link from "next/link";
import { ADDRESS, ICO_NUMBER, LegalLinks } from "@/components/legal/legal-page";
import { KIND_PAGES } from "@/lib/kind-pages";
import { SocialLinks } from "@/components/site/social";
import AppLink from "@/components/site/app-link";
import { HelpChat } from "@/components/site/help-chat";
import { liveLangs, type Lang } from "@/lib/i18n/locales";
import { sharedWords } from "@/lib/i18n/shared";
import { kindPath } from "@/lib/i18n/kinds";
import { helpHome, homeAt, kindName, pagePath } from "@/lib/i18n/site";

export function SiteFooter({ lang = "en" }: { lang?: Lang }) {
  const w = sharedWords(lang).footer;
  return (
    <>
    <HelpChat />
    <footer className="s-footer">
      <div className="s-wrap s-footgrid">
        <div className="s-footbrand">
          {/* eslint-disable-next-line @next/next/no-img-element -- the logo */}
          <img src="/brand/in2min2-horizontal-light.svg" alt="in2min2: Create, Invite, Celebrate" width={814} height={247} />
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
          {lang === "en"
            ? liveLangs().filter((l) => l.code !== "en").map((l) => <Link key={l.code} href={l.path} lang={l.tag} hrefLang={l.tag}>{l.footerLink}</Link>)
            : <Link href="/" lang="en-GB" hrefLang="en-GB">{w.english}</Link>}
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
        <div className="s-footfine">
          <p>{w.low}</p>
          <p>GoChuchuro, {ADDRESS.replace(/ (?=\S+$)/, "\u00a0")}, UK · ICO registration no: {ICO_NUMBER}</p>
        </div>
        <LegalLinks className="s-footlegal" />
      </div>
    </footer>
    </>
  );
}
