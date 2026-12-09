"use client";

// The home page's gallery of invitations (owner, 9 Dec 2026: "our product is
// the invitation card, not the events"). The cards are the real invitations
// (made on the server, passed in as `node`); a row of pills picks one kind of
// event. The top menu's "Invitations" list links here as /#invitations-{type},
// so the hash picks the kind. Try it free opens the builder on that kind
// (/new?type=), with nothing saved until the host publishes.

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

export type GalleryItem = { id: string; type: string; name: string; pill: string; line: string; node: ReactNode };

const PREFIX = "invitations-";

export function Gallery({ items }: { items: GalleryItem[] }) {
  const [kind, setKind] = useState("all");

  const fromHash = useCallback((scroll: boolean) => {
    const h = window.location.hash.replace("#", "");
    if (h === "invitations" || h === "events") { setKind("all"); if (scroll) document.getElementById("invitations")?.scrollIntoView({ behavior: "smooth" }); return; }
    if (!h.startsWith(PREFIX)) return;
    const t = h.slice(PREFIX.length);
    setKind(items.some((i) => i.type === t) ? t : "all");
    if (scroll) document.getElementById("invitations")?.scrollIntoView({ behavior: "smooth" });
  }, [items]);

  useEffect(() => {
    const first = window.setTimeout(() => fromHash(true), 0);   // a link such as /#invitations-wedding picks the kind once the page is up
    const on = () => fromHash(true);
    window.addEventListener("hashchange", on);
    return () => { window.clearTimeout(first); window.removeEventListener("hashchange", on); };
  }, [fromHash]);

  const pick = (t: string) => {
    setKind(t);
    history.replaceState(null, "", t === "all" ? "#invitations" : `#${PREFIX}${t}`);
  };
  const pills = items.filter((i, n) => items.findIndex((x) => x.type === i.type) === n);
  const shown = kind === "all" ? items : items.filter((i) => i.type === kind);

  return (
    <>
      <div className="s-galpills" role="group" aria-label="Show invitations for">
        <button type="button" aria-pressed={kind === "all"} onClick={() => pick("all")}>All</button>
        {pills.map((i) => <button key={i.type} type="button" aria-pressed={kind === i.type} onClick={() => pick(i.type)}>{i.pill}</button>)}
      </div>
      <div className="s-gal" data-one={shown.length === 1 ? "" : undefined}>
        {shown.map((i) => (
          <article key={i.id} className="s-gcard">
            <div className="s-gpic">{i.node}</div>
            <div className="s-gtext">
              <b>{i.name}</b>
              <span>{i.line}</span>
              <div className="s-gbtns">
                <Link href={`/new?design=${i.id}`} className="s-btn s-btn-go s-btn-sm">Try it free</Link>
                <Link href={`/${i.type}`} className="s-gmore">See the whole page →</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
