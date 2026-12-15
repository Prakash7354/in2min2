"use client";

// The envelope on the gallery's stage (11 Dec 2026): the newest upright envelope, as guests get it, lies over
// the design's card in the phone. It opens by itself once the visitor can see it (or at a tap), with no music,
// and "Replay" under the phone closes it again. Each design plays once a visit. Not for memorials, and not on
// phones set to reduce motion: they see the card.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Opening } from "@/components/event/opening";
import type { EventViewData } from "@/lib/event-view";

const GUEST = "You and your family";   // one neutral line: a name could clash with a birthday card's own
const WAIT = 1500;                     // closed for this long once on screen
const QUERY = "(prefers-reduced-motion: reduce)";
const watch = (cb: () => void) => { const m = window.matchMedia(QUERY); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };
const played = new Set<string>();      // designs already opened on this visit

export function useStageEnvelope(id: string, data: EventViewData | undefined, replayWords = "Replay the envelope") {
  const still = useSyncExternalStore(watch, () => window.matchMedia(QUERY).matches, () => true);
  const on = !!data && !data.sensitive && !still;
  const spot = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);       // close enough to draw (its pictures load only then)
  const [visible, setVisible] = useState(false); // mostly on screen: it may open
  const [round, setRound] = useState(0);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    const el = spot.current;
    if (!el || !on) return;
    const soon = new IntersectionObserver(([e]) => { if (e!.isIntersecting) setNear(true); }, { rootMargin: "400px" });
    const seen = new IntersectionObserver(([e]) => setVisible(e!.isIntersecting), { threshold: 0.6 });
    soon.observe(el);
    seen.observe(el);
    return () => { soon.disconnect(); seen.disconnect(); };
  }, [on, id]);

  const key = `${id}:${round}`;
  const finished = done === key || (round === 0 && played.has(id));
  const playing = on && near && !finished;

  const envelope = playing && data ? (
    <Opening key={key} data={{ ...data, envelope: true, envShape: "portrait", music: null }} title={data.copy.card_headline}
      to={GUEST} id={`stage-${key}`} embedded autoOpen={visible ? WAIT : undefined} onDone={() => { played.add(id); setDone(key); }} />
  ) : null;

  const replay = on ? (
    <button type="button" className="s-replay" data-hidden={finished ? undefined : ""} aria-label={replayWords} onClick={() => setRound((r) => r + 1)}>
      <span aria-hidden="true">↻</span><b>{replayWords}</b>
    </button>
  ) : null;

  return { spot, envelope, replay };
}
