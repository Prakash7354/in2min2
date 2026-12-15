"use client";

// The home page's Christmas and New Year strip under the top bar: a string of
// lights on pine (gold sparkles for New Year), one line and a button. CSS only,
// still with Reduce Motion, and it never touches guests' pages.

import AppLink from "@/components/site/app-link";
import { useSeason } from "@/components/site/use-season";
import { useSignupsOpen } from "@/lib/opening-soon";
import type { Lang } from "@/lib/i18n/locales";

const WORDS = {
  "christmas": { line: "Christmas get-together?", button: "Make your invitation free", design: "christmas-own", label: "Christmas" },
  "new-year": { line: "New Year party?", button: "Make your invitation free", design: "new-year-own", label: "New Year" },
};
const WORDS_NE: typeof WORDS = {
  "christmas": { line: "क्रिसमसको जमघट?", button: "निःशुल्क निमन्त्रणा बनाउनुहोस्", design: "christmas-own", label: "क्रिसमस" },
  "new-year": { line: "नयाँ वर्षको पार्टी?", button: "निःशुल्क निमन्त्रणा बनाउनुहोस्", design: "new-year-own", label: "नयाँ वर्ष" },
};

export function SeasonStrip({ madeAt, lang = "en" }: { madeAt: number; lang?: Lang }) {
  const season = useSeason(madeAt);
  const open = useSignupsOpen();   // no invitation to a locked door (owner, 14 Dec 2026)
  if (!season || !open) return null;
  const words = (lang === "ne" ? WORDS_NE : WORDS)[season];
  return (
    <aside className="s-season" data-season={season} aria-label={words.label}>
      <div className="s-lights" aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} />)}</div>
      <p><span>{words.line}</span> <AppLink href={`/new?design=${words.design}`}>{words.button} <span aria-hidden="true">→</span></AppLink></p>
    </aside>
  );
}
