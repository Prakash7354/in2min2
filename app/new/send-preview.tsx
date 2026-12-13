"use client";

// What a host is about to send, like a print preview (owner, 13 Dec 2026): the
// message as WhatsApp shows it, with the link's picture, title and line, then
// the envelope that opens when it is tapped. The picture is drawn here by the
// same code that draws it at publishing, and the words are the live page's own.

import { Icon } from "@/components/icons";
import { useEffect, useState } from "react";
import { eventType } from "@/lib/catalog";
import { toViewData, type Draft } from "@/lib/draft";
import type { EnvelopeStage, EventStageView } from "@/lib/event-view";
import { pagePreview, photosPreview, type Card, type Preview } from "@/lib/link-preview";
import { drawShareImage } from "@/lib/media-upload";
import { todayFor } from "@/lib/time";
import { useB2 } from "./context";
import { EnvelopePeek } from "./envelope-peek";
import { exampleDraft } from "./kinds";
import { eventEnded, eventLink } from "./sheets";

export type SendKey = "invite" | "reminder" | "today" | "thanks" | "reply" | "update";

// The envelope each message opens, and the page's stage when it is sent.
type Planned = Exclude<SendKey, "reply" | "update">;
export const OPENS: Record<Planned, EnvelopeStage> = { invite: "page", reminder: "page", today: "live", thanks: "after" };
const SENT_WHEN: Record<Planned, EventStageView> = { invite: "page", reminder: "page", today: "live", thanks: "after" };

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

// noPicture: what WhatsApp will get has the title and line only.
function Bubble({ draft, words, text, url, noPicture }: { draft: Draft; words: Preview | null; text: string; url: string; noPicture?: boolean }) {
  const picture = usePicture(draft, words?.card ?? undefined, !!words && !noPicture);
  const shown = url.replace(/^https?:\/\//, "").replace(/\?for=\w+/, "");
  return (
    <>
      <p className="b2-seelabel">Roughly how it looks in WhatsApp</p>
      <div className="b2-bubble">
        {words && (
          <div className="b2-bubblecard">
            {/* Drawn on this phone, so there is nothing for next/image to do. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {noPicture ? null : picture ? <img src={picture} alt="The picture that travels with your link" /> : <span className="b2-bubblewait" />}
            <div>
              <strong>{words.title}</strong>
              <span>{words.description}</span>
              <em>in2min2.com</em>
            </div>
          </div>
        )}
        <p className="b2-bubbletext">{text}{shown && <><br /><span>{shown}</span></>}</p>
      </div>
      {words && (
        <p className="b2-small b2-tip"><Icon name="info" className="" />{noPicture ? "Your event is private, so this link goes without a picture." : "In WhatsApp, wait for the picture to appear, then press Send."}</p>
      )}
    </>
  );
}

// url "" means no link is added (a private page's later messages): words only.
export function SendPreview({ message, text, url, to }: { message: SendKey; text: string; url: string; to?: string }) {
  const { d, now } = useB2();
  // A reply reminder or an announcement goes whenever the host likes, so it
  // shows the page as it is today.
  const today = todayFor(d.timezone);
  const stageNow: EnvelopeStage = eventEnded(d, now) ? "after" : d.date === today ? "live" : "page";
  const anyTime = message === "reply" || message === "update";
  const stage = anyTime ? stageNow : OPENS[message];
  const draft = eventLink(d) ? d : exampleDraft(d, stage).draft;
  const view = toViewData(draft);
  const words = url ? pagePreview(view, anyTime ? stageNow : SENT_WHEN[message], view.copy.card_headline || view.title, message === "invite" ? undefined : message) : null;
  return (
    <>
      <Bubble draft={draft} words={words} text={text} url={url} />
      <p className="b2-seelabel">What opens when they tap {url ? "the link" : "their own link"}</p>
      <EnvelopePeek stage={stage} to={to} />
    </>
  );
}

// The photo link opens the photos page, which has no envelope.
export function PhotoSendPreview({ text, url }: { text: string; url: string }) {
  const { d, now } = useB2();
  const words = photosPreview(d.title.trim() || "Our event", !!eventType(d.eventType)?.sensitive, eventEnded(d, now));
  // A private event's photo link carries its key (?k=); its preview has no picture (lib/link-metadata.ts).
  return <Bubble draft={d} words={words} text={text} url={url} noPicture={/[?&]k=/.test(url)} />;
}
