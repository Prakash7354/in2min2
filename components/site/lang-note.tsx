// "Translated with AI, being checked" at the top of a translated website page
// (not help articles, which have their own in components/site/help-pages.tsx).
// Gone once a native reader has checked the language (`checked`, lib/i18n/locales.ts).

import Link from "next/link";
import { Icon } from "@/components/icons";
import { siteLang, type Lang } from "@/lib/i18n/locales";

const NOTE: Partial<Record<Lang, { text: string; link: string }>> = {
  ne: {
    text: "यो पेज AI को सहायताले नेपालीमा अनुवाद गरिएको हो, र नेपाली भाषीले जाँच गर्दै हुनुहुन्छ। in2min2 एप अंग्रेजीमै छ, त्यसैले बटनका नामहरू अंग्रेजीमै राखिएका छन्।",
    link: "अंग्रेजीमा पढ्नुहोस्",
  },
};

export function HomeLangNote({ lang, english = "/" }: { lang: Lang; english?: string }) {
  const note = NOTE[lang];
  if (lang === "en" || !note || siteLang(lang).checked) return null;
  return (
    <div className="s-wrap s-langnote-top">
      <p className="s-langnote" role="note">
        <Icon name="globe" className="s-i" />
        <span>{note.text} <Link href={english} lang="en-GB" hrefLang="en-GB">{note.link}</Link></span>
      </p>
    </div>
  );
}
