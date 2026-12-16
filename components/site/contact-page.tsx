// in2min2.com/contact and in2min2.com/ne/contact: anyone can send the owner a message
// (26 Nov 2026, docs/PLAN-admin-enquiries.md). The messages arrive in in2min2.com/admin.
// One component for both languages (15 Dec 2026); words in lib/i18n/contact.ts.

import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { HomeLangNote } from "@/components/site/lang-note";
import { sharedWords } from "@/lib/i18n/shared";
import { SocialLinks } from "@/components/site/social";
import { CONTACT } from "@/components/legal/legal-page";
import { ContactForm } from "@/app/contact/form";
import { Icon } from "@/components/icons";
import { contactWords } from "@/lib/i18n/contact";
import { langsWith, siteLang, type Lang } from "@/lib/i18n/locales";
import { pageLangLinks, pagePath } from "@/lib/i18n/site";

export function contactMetadata(lang: Lang): Metadata {
  const t = contactWords(lang).meta;
  if (lang === "en") return { title: t.title, description: t.description, alternates: { canonical: "https://in2min2.com/contact", languages: contactLanguages() } };
  return {
    title: t.title, description: t.description,
    alternates: { canonical: pagePath(lang, "contact"), languages: contactLanguages() },
    openGraph: { type: "website", siteName: "in2min2", locale: siteLang(lang).tag, url: pagePath(lang, "contact"), title: t.title, description: t.description },
  };
}

function contactLanguages(): Record<string, string> {
  const languages: Record<string, string> = Object.fromEntries(langsWith("contact").map((l) => [l.tag, pagePath(l.code, "contact")]));
  languages["x-default"] = "/contact";
  return languages;
}

export function ContactPage({ lang }: { lang: Lang }) {
  const t = contactWords(lang);
  return (
    <div className="s-site" lang={lang === "en" ? undefined : siteLang(lang).tag}>
      <SiteHeader lang={lang} langs={pageLangLinks(lang, "contact")} />
      <HomeLangNote lang={lang} english="/contact" />
      <main>
        <section className="s-section">
          <div className="s-wrap" style={{ maxWidth: 680 }}>
            <p className="s-kicker">{t.kicker}</p>
            <h1 className="s-h1">{t.h1}</h1>
            <p className="s-lead">{t.lead}{!siteLang(lang).weReply && <> <strong>{sharedWords(lang).contact.replyInEnglish}</strong></>}</p>
            <ContactForm lang={lang} />
            <p className="mt-6 text-[15px] text-muted">
              <Icon name="envelope" className="s-i" />{t.preferEmail} <a href={`mailto:${CONTACT}`} className="font-semibold underline underline-offset-4">{CONTACT}</a>.
              <Icon name="shield" className="s-i" />{t.seePrivacy} <Link href="/privacy" lang="en-GB" className="font-semibold underline underline-offset-4">{t.privacyLink}</Link>{t.seePrivacyEnd}
            </p>
            <SocialLinks />
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
