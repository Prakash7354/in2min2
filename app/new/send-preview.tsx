"use client";

// What a host is about to send, like a print preview (owner, 13 Dec 2026): the
// message as WhatsApp shows it, with the link's picture, title and line, then
// the envelope that opens when it is tapped. The picture is drawn here by the
// same code that draws it at publishing, and the words are the live page's own.

import { useEffect, useState } from "react";
import { toViewData, unpublishedChanges, type Draft } from "@/lib/draft";
import type { EnvelopeStage, EventStageView } from "@/lib/event-view";
import { pagePreview, type Card } from "@/lib/link-preview";
import { drawShareImage } from "@/lib/media-upload";
import { useB2 } from "./context";
import { EnvelopePeek } from "./envelope-peek";
import { exampleDraft } from "./kinds";
import { eventLink } from "./sheets";

export type SendKey = "invite" | "reminder" | "today" | "thanks";

// The envelope each message opens, and the page's stage when it is sent.
export const OPENS: Record<SendKey, EnvelopeStage> = { invite: "page", reminder: "page", today: "live", thanks: "after" };
const SENT_WHEN: Record<SendKey, EventStageView> = { invite: "page", reminder: "page", today: "live", thanks: "after" };

// The link's picture, redrawn a moment after the event changes.
function usePicture(d: Draft, card: Card | undefined, on: boolean): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!on) return;
    let gone = false;
    const t = window.setTimeout(async () => {
      const blob = await drawShareImage({ ...toViewData(d), cover: d.cover }, card).catch(() => null);
      if (blob && !gone) setUrl(URL.createObjectURL(blob));
    }, 250);
    return () => { gone = true; window.clearTimeout(t); };
  }, [d, card, on]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
}

// url "" means no link is added (a private page's later messages): words only.
export function SendPreview({ message, text, url, to }: { message: SendKey; text: string; url: string; to?: string }) {
  const { d } = useB2();
  const draft = eventLink(d) ? d : exampleDraft(d, OPENS[message]).draft;
  const view = toViewData(draft);
  const words = url ? pagePreview(view, SENT_WHEN[message], view.copy.card_headline || view.title, message === "invite" ? undefined : message) : null;
  const picture = usePicture(draft, words?.card ?? undefined, !!url);
  const shown = url.replace(/^https?:\/\//, "").replace(/\?for=\w+/, "");
  return (
    <>
      <p className="b2-seelabel">Roughly how it looks in WhatsApp</p>
      <div className="b2-bubble">
        {words && (
          <div className="b2-bubblecard">
            {/* Drawn on this phone, so there is nothing for next/image to do. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {picture ? <img src={picture} alt="The picture that travels with your link" /> : <span className="b2-bubblewait" />}
            <div>
              <strong>{words.title}</strong>
              <span>{words.description}</span>
              <em>in2min2.com</em>
            </div>
          </div>
        )}
        <p className="b2-bubbletext">{text}{shown && <><br /><span>{shown}</span></>}</p>
      </div>
      {message === "invite" && unpublishedChanges(d) && (
        <p className="b2-small" style={{ color: "var(--b2-text)", fontWeight: 700 }}>You have changes that are not on your page yet. Tap Update my page first, so guests get what you see here.</p>
      )}
      <p className="b2-seelabel">What opens when they tap the link</p>
      <EnvelopePeek stage={OPENS[message]} to={to} />
    </>
  );
}
