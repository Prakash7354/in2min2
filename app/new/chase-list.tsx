"use client";

// Guest list, stage 3 (owner, 14 Dec 2026): who has not replied, and one
// reminder each, with their own link. in2min2 never messages a guest: every
// one goes from the host's own WhatsApp. "Reminded" is noted when the button
// is tapped, because nothing tells us whether Send was pressed there.
// Nothing moves while the list is open (a sent row stays where it was).

import { useEffect, useRef, useState } from "react";
import { AppIcon } from "@/components/app-icons";
import { Icon } from "@/components/icons";
import { greetingName } from "@/lib/greeting";
import { formatDate } from "@/lib/event-view";
import { tagged } from "@/lib/link-preview";
import { replyName, type Reply } from "@/lib/replies";
import { whatsappUrl } from "@/lib/share";
import { useB2 } from "./context";
import { groupMessage, personalMessage } from "./panels/guests";
import { ReadyLine } from "./ready-line";
import { markSent } from "./send-check";
import { SendPreview } from "./send-preview";

const PAGE = 50;
const same = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();

function when(iso: string): string {
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86_400_000);
  return days <= 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
}

export function ChaseList({ link, quiet, replied, groups, replyBy, memorial }: {
  link: string; quiet: Reply[]; replied: Reply[]; groups: Reply[]; replyBy: string; memorial: boolean;
}) {
  const b = useB2();
  const { d, say } = b;
  const [justSent, setJustSent] = useState<Set<string>>(new Set());   // first sent from here: they stay under "Not sent yet"
  const [limit, setLimit] = useState(PAGE);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, []);

  const title = d.title.trim() || "our event";
  const on = d.date ? ` on ${formatDate(d.date)}` : "";
  const by = replyBy ? ` by ${formatDate(replyBy, false)}` : "";
  const reminder = (r: Reply) => memorial
    ? `Dear ${greetingName(r.full_name)},\nThe family would be grateful to know if you can join them for ${title}${on}. Your own link:`
    : `Hi ${greetingName(r.full_name)}, a gentle reminder about ${title}${on}. Could you let us know if you can come${by}? Tap your own link:`;
  const askLeader = (g: Reply) =>
    `Hi ${greetingName(g.full_name)}, could you share the invitation to ${title}${on} with ${g.team_name ?? "your group"} again? Some families may not have replied yet${by ? `, and we'd love to hear${by}` : ""}:`;
  const own = (r: Reply) => `${link}?g=${r.invite_token}`;

  const names = new Set(replied.map((r) => same(r.full_name)));
  const unsent = quiet.filter((r) => !r.invited_at || justSent.has(r.id));
  const sent = quiet.filter((r) => !unsent.includes(r));
  const first = sent[0] ?? unsent[0];

  async function note(r: Reply, isFirst: boolean) {
    markSent(d);
    if (isFirst) setJustSent((s) => new Set(s).add(r.id));
    if (!(await b.replies.contacted(r.id, isFirst))) say("Couldn't save that. Only the owner and co-hosts can.");
  }

  const row = (r: Reply, no: number, isUnsent: boolean) => {
    const at = r.last_contacted_at;
    const done = isUnsent ? !!r.invited_at : !!at && when(at) === "today";
    const state = isUnsent
      ? r.invited_at ? "sent today" : "has not had the invitation"
      : at ? `reminded ${when(at)}` : `sent ${when(r.invited_at!)}`;
    return (
      <li key={r.id}>
        {names.has(same(r.full_name)) && (
          <p className="b2-chase-warn"><Icon name="info" className="" /><span><strong>{r.full_name}</strong>: a reply with this name has already come in through another link. Check before you {isUnsent ? "send" : "remind"}.</span></p>
        )}
        <div className="b2-row b2-guest">
          <span className="b2-grow">
            <strong><span className="b2-gno">{no}.</span> {r.full_name}</strong>
            <small>{r.party_size} {r.party_size === 1 ? "person" : "people"} · {state}</small>
          </span>
          <a className={`b2-chip b2-chip-sm ${done ? "b2-chase-done" : isUnsent ? "" : "b2-wa"}`} target="_blank" rel="noreferrer"
            href={isUnsent ? whatsappUrl(own(r), personalMessage(d, r.full_name)) : whatsappUrl(tagged(own(r), "reply"), reminder(r))}
            aria-label={isUnsent ? `Send ${r.full_name}'s invitation on WhatsApp` : `Remind ${r.full_name} on WhatsApp`}
            onClick={() => void note(r, isUnsent)}>
            <Icon name={done ? "check" : "share"} className="" />{done ? (isUnsent ? "Sent" : "Reminded") : isUnsent ? "Send" : "Remind"}
          </a>
        </div>
      </li>
    );
  };

  return (
    <div className="b2-msg b2-chase" ref={box}>
      {first && (
        <>
          <p className="b2-label b2-tip"><Icon name="bell" className="" />Not replied · {quiet.length}</p>
          <ReadyLine />
          <p className="b2-small b2-tip"><Icon name="user" className="" /><span>What each one gets, with their own link. Shown here for <strong>{first.full_name}</strong>.</span></p>
          {sent[0]
            ? <SendPreview message="reply" text={reminder(first)} url={tagged(own(first), "reply")} to={first.full_name} />
            : <SendPreview message="invite" text={personalMessage(d, first.full_name)} url={own(first)} to={first.full_name} />}
        </>
      )}
      {sent.length > 0 && (
        <>
          <p className="b2-label">Sent, not replied ({sent.length})</p>
          <ul className="b2-guests">{sent.slice(0, limit).map((r, i) => row(r, i + 1, false))}</ul>
        </>
      )}
      {unsent.length > 0 && sent.length <= limit && (
        <>
          <p className="b2-label">Not sent yet ({unsent.length})</p>
          <ul className="b2-guests">{unsent.slice(0, limit - sent.length).map((r, i) => row(r, sent.length + i + 1, true))}</ul>
        </>
      )}
      {quiet.length > limit && (
        <button type="button" className="b2-more" onClick={() => setLimit(limit + PAGE)}><Icon name="plus" className="" />Show {Math.min(PAGE, quiet.length - limit)} more ({quiet.length - limit} left)</button>
      )}
      {groups.length > 0 && (
        <>
          <p className="b2-label">Groups (no one to chase by name)</p>
          <ul className="b2-guests">
            {groups.map((g) => {
              const mine = replied.filter((r) => (r.guest_metadata as { group_id?: string } | null | undefined)?.group_id === g.id);
              const coming = mine.filter((r) => r.rsvp_status === "attending").reduce((n, r) => n + r.party_size, 0);
              const done = !!g.last_contacted_at && when(g.last_contacted_at) === "today";
              return (
                <li key={g.id} className="b2-row b2-guest">
                  <span className="b2-grow">
                    <strong>{g.team_name ?? replyName(g)}</strong>
                    <small>{mine.length} {mine.length === 1 ? "reply" : "replies"} · {coming} coming, about {g.party_size} expected</small>
                    <small>{g.full_name}{g.last_contacted_at ? ` · asked ${when(g.last_contacted_at)}` : ""}</small>
                  </span>
                  <a className={`b2-chip b2-chip-sm ${done ? "b2-chase-done" : ""}`} target="_blank" rel="noreferrer"
                    href={g.invited_at ? whatsappUrl(tagged(own(g), "reply"), askLeader(g)) : whatsappUrl(own(g), groupMessage(d, g.full_name, g.team_name ?? "your group"))}
                    aria-label={`${g.invited_at ? "Ask" : "Send the group link to"} ${g.full_name} on WhatsApp`}
                    onClick={() => void note(g, !g.invited_at)}>
                    <AppIcon app="whatsapp" bare size={16} />{done ? "Asked" : g.invited_at ? "Ask leader" : "Send"}
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <p className="b2-small b2-tip"><Icon name="info" className="" />in2min2 never messages your guests: each one goes from your own WhatsApp.</p>
    </div>
  );
}
