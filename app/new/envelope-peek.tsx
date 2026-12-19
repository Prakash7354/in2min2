"use client";

// Beside every link a host can send (owner, 13 Dec 2026): a small picture of the
// envelope that link arrives in. Tapping it opens exactly what the guest gets,
// envelope first, so the host sends with confidence.

import { Icon } from "@/components/icons";
import { useState } from "react";
import { EnvelopeThumb } from "@/components/event/opening";
import { toViewData, unpublishedChanges } from "@/lib/draft";
import { envelopeLabel, type EnvelopeStage } from "@/lib/event-view";
import { useB2 } from "./context";
import { GuestDemo } from "./demo";
import { exampleDraft, suggestedSlug } from "./kinds";
import { useWallPreview } from "./wall-preview";

// `big`: the envelope itself fills the box, for sending one guest theirs.
export function EnvelopePeek({ stage, to = null, big }: { stage: EnvelopeStage; to?: string | null; big?: boolean }) {
  const { d, now, update, publish, pub, say } = useB2();
  const wall = useWallPreview();
  const [open, setOpen] = useState(false);
  const [switched, setSwitched] = useState(false);   // switched on from here, so offer the update here too
  const { draft, sample } = exampleDraft(d, stage);
  const data = toViewData(draft);
  const title = data.copy.card_headline || data.title || "Your event";
  const what = envelopeLabel(data, stage);
  return (
    <>
      <button type="button" className="b2-envpeek" data-big={big ? "" : undefined} onClick={() => setOpen(true)} aria-label={`See the ${what.toLowerCase()} as your guests get it`}>
        <span className="b2-envpeek-pic"><EnvelopeThumb data={data} title={data.title || title} stage={stage} to={to} big={big} /></span>
        <span className="b2-envpeek-words">
          <strong>{what}</strong>
          <span>{data.envelope ? "Tap to open it, as your guests will" : "Envelope off: guests go straight to the page"}</span>
          {sample && <em>Some of it is an example for now</em>}
        </span>
      </button>
      {!data.envelope && (
        <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => { update((x) => ({ ...x, envelope: true })); setSwitched(true); say("Envelope switched on."); }}><Icon name="envelope" className="" />
          Switch envelope on
        </button>
      )}
      {data.envelope && switched && unpublishedChanges(d) && (
        <button type="button" className="b2-btn b2-secondary b2-block" disabled={pub.busy} onClick={() => void publish()}><Icon name="check" className="" />{pub.busy ? "Updating…" : "Update my page"}</button>
      )}
      {open && (
        <GuestDemo data={data} title={data.title || title} to={to} now={now} stage={stage} wall={stage === "page" ? undefined : wall}
          note={sample ? "Example: the parts you haven’t written yet are filled with samples. Your guests see only your own." : undefined}
          onClose={() => setOpen(false)} />
      )}
    </>
  );
}

// The address a page will have, before it has one.
export function exampleLink(d: Parameters<typeof exampleDraft>[0]): string {
  const x = exampleDraft(d, "page").draft;
  return `in2min2.com/${x.eventType ?? "event"}/${x.slug || suggestedSlug(x) || "your-names"}`;
}
