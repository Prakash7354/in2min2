"use client";

// Sending the personal invitations one guest at a time (owner, 19 Dec 2026;
// mock-up docs/mockups/guest-send-1.png): their envelope and message, Send on
// WhatsApp, then the next one. It's noted as sent when the button is tapped,
// with "I didn't send it" to take that back. in2min2 keeps no phone numbers,
// so the host picks the chat in WhatsApp.

import { useState } from "react";
import { AppIcon } from "@/components/app-icons";
import { Icon } from "@/components/icons";
import { copyLink, whatsappUrl } from "@/lib/share";
import { useB2 } from "../context";
import { EnvelopePeek } from "../envelope-peek";
import { PanelShell } from "../panels";
import { isGroup, toSend, useGuests, type Guest } from "../use-guests";
import { Note } from "../ui";
import { groupMessage, personalMessage } from "./guests";

// Which guest to open on: null is the next one not sent.
let asked: string | null = null;
export const sendTo = (id: string | null) => { asked = id; };

const people = (g: Guest) => (isGroup(g) ? `${g.team_name} · about ${g.party_size}` : `${g.party_size} ${g.party_size === 1 ? "person" : "people"}`);

export function SendPanel() {
  const b = useB2();
  const { d, say } = b;
  const { rows, problem, mark } = useGuests();
  const [picked, setPicked] = useState(() => asked);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [sent, setSent] = useState<{ id: string; first: boolean } | null>(null);   // just sent: offer the next

  const all = rows ?? [];
  const left = all.filter((g) => toSend(g) && !skipped.includes(g.id));
  const notSent = all.filter(toSend);
  const done = sent ? all.find((g) => g.id === sent.id) : undefined;
  const now = sent ? undefined : all.find((g) => g.id === picked) ?? left[0];
  const following = done ? left.find((g) => g.id !== done.id) : undefined;
  const shown = done ?? now;
  const title = shown ? `${all.indexOf(shown) + 1} of ${all.length}` : "Send";

  const linkFor = (g: Guest) => `${window.location.origin}${d.shortPath ?? d.publishedPath ?? ""}?g=${g.invite_token}`;
  const message = (g: Guest) => (isGroup(g) ? groupMessage(d, g.full_name, g.team_name ?? "your group") : personalMessage(d, g.full_name));
  const envelopeName = (g: Guest) => (isGroup(g) ? g.team_name ?? g.full_name : g.full_name);
  const top = () => window.scrollTo({ top: 0 });

  // A moment later, so the tap has opened WhatsApp before this screen changes.
  function went(g: Guest) {
    const first = !g.invited_at;
    window.setTimeout(() => { void mark(g, true); setSent({ id: g.id, first }); setPicked(null); top(); }, 300);
  }
  function skip(g: Guest) { setSkipped((s) => [...s, g.id]); setPicked(null); top(); }
  function goOn() { setSent(null); setPicked(null); top(); }
  function undo(g: Guest) { void mark(g, false); setSent(null); setPicked(g.id); top(); }

  const toList = (
    <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => void b.back()}><Icon name="list" className="" />Back to the list</button>
  );
  const footer = now ? (
    <div style={{ display: "grid", gap: 8 }}>
      <a className="b2-btn b2-primary b2-block" href={whatsappUrl(linkFor(now), message(now))} target="_blank" rel="noreferrer" onClick={() => went(now)}>
        <AppIcon app="whatsapp" bare size={20} />{now.invited_at ? "Send again on WhatsApp" : "Send on WhatsApp"}
      </a>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" className="b2-btn b2-secondary" style={{ flex: 1 }}
          onClick={async () => { const r = await copyLink(linkFor(now)); if (r === "copied") { say(`${now.full_name}'s link copied.`); went(now); } else say("Couldn't copy here."); }}>
          <Icon name="copy" className="" />Copy link
        </button>
        {toSend(now) && <button type="button" className="b2-btn b2-secondary" style={{ flex: 1 }} onClick={() => skip(now)}><Icon name="next" className="" />Skip</button>}
      </div>
    </div>
  ) : done && following ? (
    <div style={{ display: "grid", gap: 8 }}>
      <button type="button" className="b2-btn b2-primary b2-block" onClick={goOn}><Icon name="envelope" className="" />Next: {following.full_name}</button>
      {toList}
    </div>
  ) : toList;

  return (
    <PanelShell icon="envelope" title="Send invitations" topTitle={title} bare footer={footer}>
      {problem && <Note tone="warn">{problem}</Note>}
      {!d.eventId || !b.session ? (
        <Note>Publish your page and sign in first; then you can send each guest their own invitation.</Note>
      ) : !rows ? (
        !problem && <p className="b2-small">Loading your guests…</p>
      ) : done ? (
        <>
          <div className="b2-card b2-sendcard" role="status">
            <p className="b2-sendok"><Icon name="check" className="" />Marked as sent</p>
            <p className="b2-small">{done.full_name}</p>
            {sent!.first && <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => undo(done)}><Icon name="close" className="" />I didn’t send it</button>}
          </div>
          {following ? (
            <div className="b2-card b2-sendcard">
              <p className="b2-label">Next guest</p>
              <h2 className="b2-h2">{following.full_name}</h2>
              <EnvelopePeek key={following.id} stage="page" to={envelopeName(following)} big />
            </div>
          ) : (
            <Finished notSent={notSent.length} total={all.length} />
          )}
        </>
      ) : now ? (
        <div className="b2-card b2-sendcard">
          <h2 className="b2-h2" style={{ overflowWrap: "anywhere" }}>{now.full_name}</h2>
          <p className="b2-small">{people(now)} · {now.invited_at ? "sent already" : "not sent yet"}</p>
          <p className="b2-label">Their envelope</p>
          <EnvelopePeek key={now.id} stage="page" to={envelopeName(now)} big />
          <p className="b2-label">Your message</p>
          <div className="b2-bubble"><p className="b2-bubbletext">{message(now)}<br /><span>{linkFor(now).replace(/^https?:\/\//, "")}</span></p></div>
          <p className="b2-small b2-tip"><Icon name="info" className="" />WhatsApp opens. Pick their chat, press Send, then come back here.</p>
        </div>
      ) : (
        <Finished notSent={notSent.length} total={all.length} />
      )}
    </PanelShell>
  );
}

function Finished({ notSent, total }: { notSent: number; total: number }) {
  const b = useB2();
  return (
    <div className="b2-card b2-sendcard">
      <p className="b2-sendok"><Icon name={notSent ? "info" : "check"} className="" />{notSent ? `${notSent} left for later` : total ? `All ${total} sent` : "No guests yet"}</p>
      {total > 0 && !notSent && (
        <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => b.open("replies")}><Icon name="message" className="" />Reply dashboard</button>
      )}
    </div>
  );
}
