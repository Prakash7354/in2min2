"use client";

// The printed card before it is printed (owner, 11 Dec 2026): the same drawing
// as the print page, filled from what is typed now, so a tap on a style shows
// at once. One page at a time, or the folded sheet;
// "See it bigger" opens it in a sheet.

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
  // The folded card as it comes out of the printer: both sides of the one sheet.
  // With only one page for the inside there is nothing to fold (as on the print page).
  const sides = right ? [{ name: "Side 1: back and front", pages: [back, front] }, { name: "Side 2: inside", pages: [left, right] }] : null;
  const count = pages.length + (sides ? 1 : 0);
  const n = Math.min(at, count - 1);
  const turn = (by: number) => show((n + by + count) % count);
  const folded = n === pages.length;
  const paper = { "--pp-main": style.main, "--pp-line": style.line } as CSSProperties;

  return (
    <div className="b2-printcard" data-big={big ? "" : undefined}>
      <div className="b2-cardrow">
        <button type="button" className="b2-round b2-round-sm" aria-label="Page before" onClick={() => turn(-1)}><Icon name="back" className="" /></button>
        <div className="pp-doc b2-cardpage" data-letters={style.lettering} data-sheet={folded ? "" : undefined} style={paper}
          onClick={big ? undefined : () => openSheet("card")}>
          {folded && sides
            ? sides.map((side) => (
                <div key={side.name}>
                  <p className="pp-sidename">{side.name}</p>
                  <div className="pp-side">{side.pages.map((x) => <ProgrammeSheet key={x.key} s={x} style={style} />)}</div>
                </div>
              ))
            : <ProgrammeSheet s={pages[n]} style={style} />}
        </div>
        <button type="button" className="b2-round b2-round-sm b2-cardnext" aria-label="Page after" onClick={() => turn(1)}><Icon name="back" className="" /></button>
      </div>
      {folded && <p className="b2-caption">Print both sides of one A4 sheet, flip on short edge, then fold down the dotted line.</p>}
      {!sides && <p className="b2-caption">Add a programme or menu to make a folded card.</p>}
      <div className="b2-chips b2-cardtabs" role="group" aria-label="Page of the card">
        {pages.map((p, i) => (
          <button key={p.key} type="button" className="b2-chip b2-chip-sm" aria-pressed={i === n} onClick={() => show(i)}>{named(p)}</button>
        ))}
        {sides && <button type="button" className="b2-chip b2-chip-sm" aria-pressed={folded} onClick={() => show(pages.length)}>Folded</button>}
      </div>
      {big
        ? <button type="button" className="b2-btn b2-primary b2-block" onClick={() => void goBack()}><Icon name="close" className="" />Close</button>
        : <button type="button" className="b2-link" onClick={() => openSheet("card")}><Icon name="eye" className="" />See it bigger</button>}
      <p className="b2-caption">Preview only. {PRINT_DISCLAIMER}</p>
    </div>
  );
}
