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

import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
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
import { hasKind, kindPath } from "@/lib/i18n/kinds";

export type GalleryItem = { id: string; type: string; name: string; pill: string; line: string; tone: { glow: string; deep: string; accent: string; paper: string }; node: ReactNode; data: EventViewData };

const PREFIX = "invitations-";

// The gallery's own words in each website language (design names stay English, like the app).
const EN = { kinds: "Kinds of invitation", more: "More designs", tryIt: "Try it free", whole: "See the whole page →", wholeEnglish: "See the whole page →", note: "Free until you publish. Nothing is sent until you press Publish.", replay: "Replay the envelope",
  tags: { "New": "New", "Our pick": "Our pick", "Traditional": "Traditional" } as Record<string, string> };
// "(in English)" is added to "whole" where that event page isn't translated.
const NE: typeof EN = { kinds: "निमन्त्रणाका प्रकार", more: "थप डिजाइन", tryIt: "निःशुल्क चलाएर हेर्नुहोस्", whole: "पूरा पेज हेर्नुहोस् →", wholeEnglish: "पूरा पेज हेर्नुहोस् (अंग्रेजीमा) →", note: "Publish नगरेसम्म निःशुल्क। तपाईंले Publish नथिचेसम्म केही पनि पठाइँदैन।", replay: "खाम फेरि खोल्नुहोस्",
  tags: { "New": "नयाँ", "Our pick": "हाम्रो छनोट", "Traditional": "परम्परागत" } };

// The tabs. Every kind of event sits in exactly one family (owner, 9 Dec 2026).
const toneVars = (t: GalleryItem["tone"]) => ({ "--g-glow": t.glow, "--g-deep": t.deep, "--g-accent": t.accent, "--g-paper": t.paper }) as CSSProperties;
const familyOf = (type: string) => FAMILIES.find((f) => f.kinds.includes(type))?.id ?? FAMILIES[0]!.id;

export function Gallery({ items, madeAt, lang = "en" }: { items: GalleryItem[]; madeAt: number; lang?: Lang }) {
  const w = lang === "ne" ? NE : EN;
  const tagOf = (id: string) => { const t = designTag(id); return t ? w.tags[t] ?? t : null; };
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

  const shelf = items.filter((i) => familyOf(i.type) === family)
    .sort((a, b) => FAMILIES.find((f) => f.id === family)!.kinds.indexOf(a.type) - FAMILIES.find((f) => f.id === family)!.kinds.indexOf(b.type));
  const stage = shelf.find((i) => i.id === pickedId) ?? shelf[0];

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

      <div className="s-shelf" role="group" aria-label={w.more}>
        {shelf.map((i) => (
          <button key={i.id} type="button" className="s-shelfitem" aria-pressed={i.id === stage?.id}
            onClick={() => pick(i.id)} aria-label={[i.name, tagOf(i.id)].filter(Boolean).join(", ")}>
            <span className="s-shelftile" style={toneVars(i.tone)}><span className="s-gframe s-gframe-small" aria-hidden="true">{i.node}</span></span>
            {designTag(i.id) && <span className="s-ribbon" data-tag={designTag(i.id)}><b>{tagOf(i.id)}</b></span>}
            <span className="s-shelfname" style={toneVars(i.tone)}>{i.name.includes(" · ") ? i.name.split(" · ")[1] : i.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Stage({ item, w, lang }: { item: GalleryItem; w: typeof EN; lang: Lang }) {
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
        {designLine(item.id) && <p className="s-stageline">{designLine(item.id)!.map((w) => <span key={w}>{w}</span>)}</p>}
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
