"use client";

// The home page's Christmas and New Year strip under the top bar: a string of
// lights on pine (gold sparkles for New Year), one line and a button. CSS only,
// still with Reduce Motion, and it never touches guests' pages.

import AppLink from "@/components/site/app-link";
import { useSeason } from "@/components/site/use-season";
import { useSignupsOpen } from "@/lib/opening-soon";
import type { Lang } from "@/lib/i18n/locales";
import { sharedWords } from "@/lib/i18n/shared";

const DESIGN = { christmas: "christmas-own", "new-year": "new-year-own" };

export function SeasonStrip({ madeAt, lang = "en" }: { madeAt: number; lang?: Lang }) {
  const season = useSeason(madeAt);
  const open = useSignupsOpen();   // no invitation to a locked door (owner, 14 Dec 2026)
  if (!season || !open) return null;
  const words = sharedWords(lang).season[season === "christmas" ? "christmas" : "newYear"];
  return (
    <aside className="s-season" data-season={season} aria-label={words.label}>
      <div className="s-lights" aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} />)}</div>
      <p><span>{words.line}</span> <AppLink href={`/new?design=${DESIGN[season]}`}>{words.button} <span aria-hidden="true">→</span></AppLink></p>
    </aside>
  );
}
