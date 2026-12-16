// "Translated with AI, being checked" at the top of a translated website page
// (not help articles, which have their own in components/site/help-pages.tsx).
// Gone once a native reader has checked the language (`checked`, lib/i18n/locales.ts).

import Link from "next/link";
import { Icon } from "@/components/icons";
import { siteLang, type Lang } from "@/lib/i18n/locales";
import { sharedWords } from "@/lib/i18n/shared";

export function HomeLangNote({ lang, english = "/" }: { lang: Lang; english?: string }) {
  if (lang === "en" || siteLang(lang).checked) return null;
  const note = sharedWords(lang).langNote;
  return (
    <div className="s-wrap s-langnote-top">
      <p className="s-langnote" role="note">
        <Icon name="globe" className="s-i" />
        <span>{note.text} <Link href={english} lang="en-GB" hrefLang="en-GB">{note.link}</Link></span>
      </p>
    </div>
  );
}
