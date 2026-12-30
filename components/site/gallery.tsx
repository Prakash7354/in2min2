"use client";

// The home page's gallery of invitations (owner, 9 Dec 2026: "our product is
// the invitation card, not the events"). The cards are the real invitations
// (made on the server, passed in as `node`); a row of pills picks one kind of
// event. (Stage and shelf, 9 Dec 2026, owner: it felt "all over the place".)
// Four families of occasion are the tabs; one big card stands on the stage, the
// family's other designs sit on a shelf under it, and every card sits in the
// same fixed-height frame so nothing is taller than its neighbour. The top menu's "Invitations" list links here as /#invitations-{type},
// so the hash picks the kind. Try it free opens the builder on that kind
// (/new?type=), with nothing saved until the host publishes.

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { designLine, designTag } from "@/lib/design-lines";
import { FAMILIES } from "@/lib/families";
import AppLink from "@/components/site/app-link";
import { useSeason } from "@/components/site/use-season";
import { StageLights, StagePhone } from "@/components/site/stage-phone";
import { useStageEnvelope } from "@/components/site/stage-envelope";
import type { EventViewData } from "@/lib/event-view";
import { Icon } from "@/components/icons";
import type { Lang } from "@/lib/i18n/locales";
import { familyName } from "@/lib/i18n/site";
import { sharedWords, type SharedWords } from "@/lib/i18n/shared";
import { hasKind, kindPath } from "@/lib/i18n/kinds";

export type GalleryItem = { id: string; type: string; name: string; pill: string; line: string; tone: { glow: string; deep: string; accent: string; paper: string }; node: ReactNode; data: EventViewData };

const PREFIX = "invitations-";

// The tabs. Every kind of event sits in exactly one family (owner, 9 Dec 2026).
const toneVars = (t: GalleryItem["tone"]) => ({ "--g-glow": t.glow, "--g-deep": t.deep, "--g-accent": t.accent, "--g-paper": t.paper }) as CSSProperties;
const familyOf = (type: string) => FAMILIES.find((f) => f.kinds.includes(type))?.id ?? FAMILIES[0]!.id;

export function Gallery({ items, madeAt, lang = "en" }: { items: GalleryItem[]; madeAt: number; lang?: Lang }) {
  const w = sharedWords(lang).gallery;
  const tagOf = (id: string) => { const t = designTag(id); return t ? { "New": w.tags.new, "Our pick": w.tags.pick, "Traditional": w.tags.traditional }[t] ?? t : null; };
  // Until the visitor picks a tab, Christmas time opens on the Christmas card.
  const season = useSeason(madeAt);
  const [chosen, setFamily] = useState<string | null>(null);
  const family = chosen ?? (season === "christmas" ? familyOf("christmas") : FAMILIES[0]!.id);
  const [pickedId, setPickedId] = useState<string | null>(null);
  // ...and its tab goes first, so a phone shows which one is chosen.
  const tabs = season === "christmas" ? [...FAMILIES].sort((a, b) => Number(b.kinds.includes("christmas")) - Number(a.kinds.includes("christmas"))) : FAMILIES;

  const fromHash = useCallback((scroll: boolean) => {
    const h = window.location.hash.replace("#", "");
    if (h === "invitations" || h === "events") { setFamily(null); setPickedId(null); if (scroll) document.getElementById("invitations")?.scrollIntoView({ behavior: "smooth" }); return; }
    if (!h.startsWith(PREFIX)) return;
    const t = h.slice(PREFIX.length);
    const first = items.find((i) => i.type === t);
    if (first) { setFamily(familyOf(t)); setPickedId(first.id); }
    if (scroll) document.getElementById("invitations")?.scrollIntoView({ behavior: "smooth" });
  }, [items]);

  useEffect(() => {
    const first = window.setTimeout(() => fromHash(true), 0);   // a link such as /#invitations-wedding picks the kind once the page is up
    const on = () => fromHash(true);
    window.addEventListener("hashchange", on);
    return () => { window.clearTimeout(first); window.removeEventListener("hashchange", on); };
  }, [fromHash]);

  const familyItems = items.filter((i) => familyOf(i.type) === family)
    .sort((a, b) => FAMILIES.find((f) => f.id === family)!.kinds.indexOf(a.type) - FAMILIES.find((f) => f.id === family)!.kinds.indexOf(b.type));
  // The shelf never shows the same border twice (owner, 30 Dec 2026): of the designs that share one, the newest stays
  // (one tagged New first, then the later in the list). A hash link or a pick can still put a hidden one on the stage.
  const shelf = onePerBorder(familyItems);
  const stage = familyItems.find((i) => i.id === pickedId) ?? shelf[0];

  // On a laptop the shelf is two rows that scroll sideways: the arrows move it eight columns at a time.
  const shelfRef = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ left: false, right: false });
  const measure = useCallback(() => {
    const el = shelfRef.current;
    if (el) setMore({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    const t = window.setTimeout(measure, 0);
    window.addEventListener("resize", measure);
    return () => { window.clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [measure, family]);
  const slide = (dir: 1 | -1) => shelfRef.current?.scrollBy({ left: dir * shelfRef.current.clientWidth * 0.9, behavior: "smooth" });

  // A tap on the shelf brings the stage back into view if it has been scrolled past (on phones it always has).
  const pick = (id: string) => {
    setPickedId(id);
    window.requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(".s-stage2");
      if (!el) return;
      const { top } = el.getBoundingClientRect();
      if (top >= 0 && top < window.innerHeight * 0.4) return;
      el.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  };

  return (
    <div className="s-showcase">
      <div className="s-galpills" role="group" aria-label={w.kinds}>
        {tabs.map((f) => (
          <button key={f.id} type="button" aria-pressed={family === f.id}
            onClick={() => { setFamily(f.id); setPickedId(null); history.replaceState(null, "", "#invitations"); }}>{familyName(f.id, lang)}</button>
        ))}
      </div>

      {stage && <Stage key={stage.id} item={stage} w={w} lang={lang} />}

      <div className="s-shelfwrap">
      {more.left && <button type="button" className="s-shelfarrow" data-side="left" aria-label="←" onClick={() => slide(-1)}>‹</button>}
      {more.right && <button type="button" className="s-shelfarrow" data-side="right" aria-label="→" onClick={() => slide(1)}>›</button>}
      <div className="s-shelf" role="group" aria-label={w.more} ref={shelfRef} onScroll={measure}>
        {shelf.map((i) => (
          <button key={i.id} type="button" className="s-shelfitem" aria-pressed={i.id === stage?.id}
            onClick={() => pick(i.id)} aria-label={[i.name, tagOf(i.id)].filter(Boolean).join(", ")}>
            <span className="s-shelftile" style={toneVars(i.tone)}><NearScreen>{i.node}</NearScreen></span>
            {designTag(i.id) && <span className="s-ribbon" data-tag={designTag(i.id)}><b>{tagOf(i.id)}</b></span>}
            <span className="s-shelfname" style={toneVars(i.tone)}>
              {i.name.includes(" · ") && <small>{i.pill}</small>}
              <span className="s-shelfdesign">{i.name.includes(" · ") ? i.name.split(" · ")[1] : i.name}</span>
            </span>
          </button>
        ))}
      </div>
      </div>
    </div>
  );
}

// Keeps one design for each border: the one tagged New, else the later one; the others drop out and the order is kept.
function onePerBorder(list: GalleryItem[]): GalleryItem[] {
  const best = new Map<string, number>();
  list.forEach((it, i) => {
    const b = it.data.border;
    const j = best.get(b);
    if (j === undefined) { best.set(b, i); return; }
    const was = designTag(list[j]!.id) === "New", now = designTag(it.id) === "New";
    if (now || !was) best.set(b, i);
  });
  const keep = new Set(best.values());
  // ...but never lose a whole kind of event (a kind whose every design shares a border with another keeps its best one)
  for (const type of new Set(list.map((x) => x.type))) {
    if ([...keep].some((i) => list[i]!.type === type)) continue;
    const idx = list.map((x, i) => (x.type === type ? i : -1)).filter((i) => i >= 0);
    keep.add(idx.find((i) => designTag(list[i]!.id) === "New") ?? idx[idx.length - 1]!);
  }
  return list.filter((_, i) => keep.has(i));
}

// A shelf picture is drawn only when it is about to be seen (24 Dec 2026): each card brings its own big
// border art, so drawing the whole shelf at once made the home page download about 10 MB. The empty frame
// keeps the card's size, so nothing jumps when it fills in.
function NearScreen({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === "undefined") { const t = window.setTimeout(() => setNear(true), 0); return () => window.clearTimeout(t); }
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  return <span ref={ref} className="s-gframe s-gframe-small" aria-hidden="true">{near ? children : null}</span>;
}

function Stage({ item, w, lang }: { item: GalleryItem; w: SharedWords["gallery"]; lang: Lang }) {
  const { spot, envelope, replay } = useStageEnvelope(item.id, item.data, w.replay);
  return (
    <div className="s-stage2" style={toneVars(item.tone)} data-calm={item.type === "memorial" || undefined}>
      <StageLights />
      <div className="s-stagecard">
        <div ref={spot}>
          <StagePhone bg={item.tone.paper}><div className="s-gframe s-gframe-big">{item.node}</div>{envelope}</StagePhone>
        </div>
        {replay}
      </div>
      <div className="s-stagetext">
        {item.name !== item.pill && <p className="s-kicker">{item.pill}</p>}
        <h3>{item.name.includes(" · ") ? item.name.split(" · ")[1] : item.name}</h3>
        {designLine(item.id) && <p className="s-stageline">{designLine(item.id)!.map((x) => <span key={x}>{x}</span>)}</p>}
        <p>{item.line}</p>
        <div className="s-gbtns">
          <AppLink href={`/new?design=${item.id}`} className="s-btn s-btn-go"><Icon name="next" className="s-i" />{w.tryIt}</AppLink>
          <Link href={kindPath(lang, item.type)} className="s-gmore">{hasKind(lang, item.type) ? w.whole : w.wholeEnglish}</Link>
        </div>
        <p className="s-stagenote">{w.note}</p>
      </div>
    </div>
  );
}
