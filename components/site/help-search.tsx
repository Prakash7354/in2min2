"use client";

// The help library's list and search box (in2min2.com/help). With nothing
// typed, the articles show in their groups (all in the page for search
// engines). A question shows one list, the best answer first (lib/help-search.ts).

import { useState } from "react";
import Link from "next/link";
import { searchHelp, type HelpText } from "@/lib/help-search";
import { Icon, type IconName } from "@/components/icons";

export type HelpEntry = HelpText & { slug: string; group: string };
export type HelpGroup = { key: string; title: string; line: string; icon: IconName };

const FIRST = 8;   // answers shown before "Show all"

export function HelpSearch({ groups, entries }: { groups: HelpGroup[]; entries: HelpEntry[] }) {
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const asked = q.trim().length > 0;
  const found = asked ? searchHelp(entries, q) : [];
  const shown = all ? found : found.slice(0, FIRST);
  const item = (e: HelpEntry, group?: string) => (
    <li key={e.slug}><Link href={`/help/${e.slug}`}>{group && <small>{group}</small>}<b>{e.title}</b><span>{e.summary}</span></Link></li>
  );
  return (
    <>
      <form className="s-hsearch" role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="help-q" className="s-sr">Search the help library</label>
        <input id="help-q" type="search" value={q} onChange={(e) => { setQ(e.target.value); setAll(false); }} placeholder="Ask, for example “who is coming?”"
          autoComplete="off" enterKeyHint="search" />
      </form>
      {asked && <p className="s-hcount" role="status">{found.length ? `${found.length} ${found.length === 1 ? "answer" : "answers"}. The best is first.` : <>Nothing found. Try another word, or <Link href="/contact">contact us</Link>.</>}</p>}
      {asked ? found.length > 0 && (
        <div className="s-hgroup s-hfound">
          <ul>{shown.map((e) => item(e, groups.find((g) => g.key === e.group)?.title))}</ul>
          {found.length > shown.length && <button type="button" className="s-btn s-btn-line" onClick={() => setAll(true)}>Show all {found.length}</button>}
        </div>
      ) : (
        <div className="s-hgroups">
          {groups.map((g) => (
            <section key={g.key} className="s-hgroup" aria-labelledby={`hg-${g.key}`}>
              <h2 id={`hg-${g.key}`}><Icon name={g.icon} className="s-i" />{g.title}</h2>
              <p>{g.line}</p>
              <ul>{entries.filter((e) => e.group === g.key).map((e) => item(e))}</ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
