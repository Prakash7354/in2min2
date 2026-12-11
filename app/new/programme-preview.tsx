"use client";

// The printed card before it is printed (owner, 11 Dec 2026): the same drawing
// as the print page, filled from what is typed now, so a tap on a style shows
// at once. One page at a time; "See it bigger" opens it in a sheet.

import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { PRINT_DISCLAIMER, programmePages, ProgrammeSheet, type Sheet } from "@/components/programme/card";
import { Icon } from "@/components/icons";
import { toViewData } from "@/lib/draft";
import { programmeHeading, printStyle } from "@/lib/programme";
import { useB2 } from "./context";
import { previewDraft } from "./kinds";

// The page being looked at, shared by the small preview and the big one.
let shown = 0;
const watchers = new Set<() => void>();
const watch = (f: () => void) => { watchers.add(f); return () => { watchers.delete(f); }; };
const show = (n: number) => { shown = n; watchers.forEach((f) => f()); };

export function ProgrammePreview({ big = false }: { big?: boolean }) {
  const { d, openSheet, back: goBack } = useB2();
  const at = useSyncExternalStore(watch, () => shown, () => 0);
  const [origin] = useState(() => (typeof window === "undefined" ? "" : window.location.origin));
  const data = toViewData(previewDraft(d));
  const style = printStyle(d.paper, d.border);
  // The same rules as the print page: a private event gets words, never a code.
  const live = !d.isPrivate && d.publishedPath ? `${origin}${d.publishedPath}#photos` : null;
  const tv = !d.isPrivate && d.shortPath ? `${origin.replace(/^https?:\/\//, "")}${d.shortPath.replace("/e/", "/tv/")}` : null;
  const { front, left, right, back } = programmePages(data, data.title.trim(), style, { live, tv, pending: !d.isPrivate && !d.publishedPath });
  const named = (s: Sheet) => (s.key === "programme" ? programmeHeading(data) : s.key === "menu" ? "Menu" : s.key === "welcome" ? "Welcome" : s.key === "front" ? "Front" : "Back");
  const pages = [front, left, right, back].filter((x): x is Sheet => !!x);
  const n = Math.min(at, pages.length - 1);
  const turn = (by: number) => show((n + by + pages.length) % pages.length);

  return (
    <div className="b2-printcard" data-big={big ? "" : undefined}>
      <div className="b2-cardrow">
        <button type="button" className="b2-round b2-round-sm" aria-label="Page before" onClick={() => turn(-1)}><Icon name="back" className="" /></button>
        <div className="pp-doc b2-cardpage" data-letters={style.lettering} style={{ "--pp-main": style.main, "--pp-line": style.line } as CSSProperties}
          onClick={big ? undefined : () => openSheet("card")}>
          <ProgrammeSheet s={pages[n]} style={style} />
        </div>
        <button type="button" className="b2-round b2-round-sm b2-cardnext" aria-label="Page after" onClick={() => turn(1)}><Icon name="back" className="" /></button>
      </div>
      <div className="b2-chips b2-cardtabs" role="group" aria-label="Page of the card">
        {pages.map((p, i) => (
          <button key={p.key} type="button" className="b2-chip b2-chip-sm" aria-pressed={i === n} onClick={() => show(i)}>{named(p)}</button>
        ))}
      </div>
      {big
        ? <button type="button" className="b2-btn b2-primary b2-block" onClick={() => void goBack()}>Close</button>
        : <button type="button" className="b2-link" onClick={() => openSheet("card")}>See it bigger</button>}
      <p className="b2-caption">Preview only. {PRINT_DISCLAIMER}</p>
    </div>
  );
}
