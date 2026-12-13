"use client";

// One message per stage, and the reminder, in the same words on the Share
// screen and at the end of that stage's building screen (owner, 10 Dec 2026).
// A private page opens only from a guest's own link, so for those the general
// link is never offered: later messages are words only.

import { AppIcon } from "@/components/app-icons";
import { Icon, type IconName } from "@/components/icons";
import { moments, type Moment } from "@/app/builder/share-links";
import type { Draft } from "@/lib/draft";
import type { EnvelopeStage } from "@/lib/event-view";
import { tagged } from "@/lib/link-preview";
import { copyLink, shareLink, whatsappUrl } from "@/lib/share";
import { useB2 } from "./context";
import { EnvelopePeek, exampleLink } from "./envelope-peek";
import { exampleDraft } from "./kinds";
import { eventEnded, eventLink } from "./sheets";

export type StageKey = "reminder" | "today" | "thanks";

// What to send for a later message: the words, and the link if one would open.
export function messageFor(d: Draft, m: Moment, link: string): { text: string; url: string } {
  if (d.isPrivate) return { text: `${m.text.replace(/:$/, ".")} Please open the link we sent you.`, url: "" };
  return { text: m.text, url: tagged(link + (m.hash ?? ""), m.key) };
}

const LOOK: Record<StageKey, { icon: IconName; title: string; when: string }> = {
  reminder: { icon: "bell", title: "A reminder, if you like", when: "The day before: time, place and directions." },
  today: { icon: "sun", title: "On the day", when: "That morning: your page now welcomes them." },
  thanks: { icon: "heart", title: "Thank you", when: "Afterwards: your page is now the thank-you page." },
};

const PEEK: Record<StageKey, EnvelopeStage> = { reminder: "page", today: "live", thanks: "after" };

// Before publishing: the message and a sample address, so it's plain what will be sent.
export function ExampleSend({ text, link, isPrivate }: { text: string; link: string; isPrivate: boolean }) {
  return (
    <>
      {text && <p className="b2-msgtext">{text}{!isPrivate && <><br /><span>{link}</span></>}</p>}
      <p className="b2-small"><strong style={{ color: "var(--b2-text)" }}>{isPrivate ? "Your page is private: each guest gets their own link." : "This is an example link."}</strong> {isPrivate ? "Send them once you publish." : "Your real one appears when you publish."}</p>
      <button type="button" className="b2-btn b2-primary b2-block b2-wa" disabled><AppIcon app="whatsapp" bare size={22} />Send on WhatsApp</button>
    </>
  );
}

// The words and the link that will be sent.
function Message({ text, url }: { text: string; url: string }) {
  return <p className="b2-msgtext">{text}{url && <><br /><span>{url.replace(/^https?:\/\//, "").replace(/\?for=\w+/, "")}</span></>}</p>;
}

export function StageShare({ k }: { k: StageKey }) {
  const b = useB2();
  const { d, say } = b;
  const link = eventLink(d);
  const m = moments(d).find((x) => x.key === k);
  const look = LOOK[k];
  const waiting = k === "thanks" && !eventEnded(d, b.now);
  // "See you there!" has nothing to say once the day is over.
  const gone = k !== "thanks" && eventEnded(d, b.now);

  async function share(url: string, text: string) {
    const r = await shareLink(url, d.title.trim() || "Our event", text);
    if (r === "copied") say("Message copied. Paste it into WhatsApp or a text.");
    if (r === "failed") say("Couldn't share from this browser. Use Copy instead.");
  }
  async function copy(text: string) {
    say((await copyLink(text)) === "copied" ? "Message copied." : "Couldn't copy here. Press and hold the text to copy it.");
  }
  const msg = link && m ? messageFor(d, m, link) : null;

  return (
    <div className="b2-msg" data-stage={k} data-locked={!msg || waiting || gone ? "" : undefined}>
      <p className="b2-msgtitle"><Icon name={look.icon} className="" /><strong>{look.title}</strong></p>
      <p className="b2-small">{look.when}</p>
      <EnvelopePeek stage={PEEK[k]} />
      {!link ? (
        <ExampleSend text={moments(exampleDraft(d, "page").draft).find((x) => x.key === k)?.text ?? ""} link={exampleLink(d)} isPrivate={d.isPrivate} />
      ) : !m || !msg ? (
        <p className="b2-small">Add the date of your event first.</p>
      ) : gone ? (
        <p className="b2-small">The day has passed, so there is nothing to send here.</p>
      ) : waiting ? (
        <>
          <Message text={msg.text} url={msg.url} />
          <p className="b2-small" style={{ color: "var(--b2-text)", fontWeight: 700 }}>Ready to send once the day is over.</p>
        </>
      ) : (
        <>
          <Message text={msg.text} url={msg.url} />
          {d.isPrivate && <p className="b2-small">Your page is private, so no general link is added: each guest uses their own.</p>}
          <a className="b2-btn b2-primary b2-block b2-wa" href={whatsappUrl(msg.url, msg.text)} target="_blank" rel="noreferrer">
            <AppIcon app="whatsapp" bare size={22} />Send on WhatsApp
          </a>
          <div className="b2-chips">
            <button type="button" className="b2-chip b2-chip-sm" onClick={() => void share(msg.url, msg.text)}><Icon name="share" className="" />Share</button>
            <button type="button" className="b2-chip b2-chip-sm" onClick={() => void copy(msg.url ? `${msg.text}\n${msg.url}` : msg.text)}><Icon name="copy" className="" />Copy</button>
          </div>
        </>
      )}
    </div>
  );
}
