"use client";

// The home page's Christmas and New Year strip under the top bar: a string of
// lights on pine (gold sparkles for New Year), one line and a button. CSS only,
// still with Reduce Motion, and it never touches guests' pages.

import AppLink from "@/components/site/app-link";
import { useSeason } from "@/components/site/use-season";
import { useSignupsOpen } from "@/lib/opening-soon";

const WORDS = {
  "christmas": { line: "Christmas get-together?", button: "Make your invitation free", design: "christmas-own" },
  "new-year": { line: "New Year party?", button: "Make your invitation free", design: "new-year-own" },
};

export function SeasonStrip({ madeAt }: { madeAt: number }) {
  const season = useSeason(madeAt);
  const open = useSignupsOpen();   // no invitation to a locked door (owner, 14 Dec 2026)
  if (!season || !open) return null;
  const words = WORDS[season];
  return (
    <aside className="s-season" data-season={season} aria-label={season === "christmas" ? "Christmas" : "New Year"}>
      <div className="s-lights" aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} />)}</div>
      <p><span>{words.line}</span> <AppLink href={`/new?design=${words.design}`}>{words.button} <span aria-hidden="true">→</span></AppLink></p>
    </aside>
  );
}
