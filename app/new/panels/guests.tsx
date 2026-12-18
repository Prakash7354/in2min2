"use client";

// Who's invited (owner, 19 Nov 2026): three ways to invite, and what the
// envelope says.
//   Personal: named guests, each with their own link (guest_crm.invite_token,
//     which can't be guessed). Their name is on the envelope ("To Maya &
//     family"), their reply is already linked to them, and a private event
//     opens only with these links.
//   Shared: one link for friends to pass round; the envelope says the host's
//     "To" line ("Our family and friends").
//   Open: for anyone (teams, stalls, sponsors, a poster); "To Everyone".
//     A group (0029) is one entry with one link: every family replies for
//     itself and its reply is labelled with the group.
// "From" is on every envelope, like a return address, so guests can see at a
// glance it's genuine and not spam. The guest list, links and permissions are
// in 0001 (Row Level Security: owner and co-hosts).

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { AppIcon } from "@/components/app-icons";
import { replyByWords, toViewData, unpublishedChanges, type Draft } from "@/lib/draft";
import { defaultTo, envelopeFrom, formatDate, TO_LINES, type InviteWay } from "@/lib/event-view";
import { copyLink, whatsappUrl } from "@/lib/share";
import { supabase } from "@/lib/supabase/client";
import { listCount, listPeople, listWords, type NewEntry } from "@/lib/guest-list";
import { useB2 } from "../context";
import { GuestForm } from "../guest-form";
import { PanelShell } from "../panels";
import { StageShare } from "../share-stage";
import { markSent, SendCheck } from "../send-check";
import { SendPreview } from "../send-preview";
import { exampleLink } from "../envelope-peek";
import { exampleDraft } from "../kinds";
import { moments } from "@/app/builder/share-links";
import { eventLink } from "../sheets";
import { Note, Section } from "../ui";
import { problem as report } from "@/lib/page-crash";

type Guest = {
  id: string; full_name: string; party_size: number; rsvp_status: string; invite_token: string; invited_at: string | null;
  team_name: string | null; guest_metadata: { group_link?: boolean; note?: string } | null;
};
type GroupReply = { party_size: number; rsvp_status: string; group_id: string | null };
const isGroup = (g: Guest) => g.guest_metadata?.group_link === true;
const PAGE = 50;

const WAYS: { key: InviteWay; title: string; line: string; icon: "user" | "people" | "megaphone" }[] = [
  { key: "personal", title: "Personal", line: "Named guests, each with their own link and their name on the envelope", icon: "user" },
  { key: "shared", title: "Shared", line: "One link for family and friends to pass round", icon: "people" },
  { key: "open", title: "Open", line: "For anyone: teams, stalls, sponsors, a poster", icon: "megaphone" },
];

const STATUS: Record<string, string> = { invited: "Not replied", attending: "Coming", maybe: "Maybe", declined: "Can't come", waitlist: "Waiting list" };

export function GuestsPanel() {
  const b = useB2();
  const { d, update } = b;
  const data = toViewData(d);
  const way: InviteWay = d.inviteWay ?? (d.scale === "community" ? "open" : "personal");
  const [typed, setTyped] = useState({ name: "", group: "" });
  const fromAuto = envelopeFrom({ ...data, envFrom: "" });
  const fromChoices = [...new Set([data.credit?.name, d.stars.names, ...d.family.map((f) => f.names), d.organiserName].map((s) => s?.trim()).filter((s): s is string => !!s))].slice(0, 4);

  return (
    <PanelShell icon="envelope" title="Who's invited" line="Choose how you're inviting. Your envelope says who it's from and who it's to, like real post." peek>
      <div className="b2-choices b2-ways" role="radiogroup" aria-label="How you're inviting">
        {WAYS.map((w) => (
          <button key={w.key} type="button" role="radio" aria-checked={way === w.key} className="b2-choice"
            onClick={() => update((x) => {
              // Switching between Shared and Open swaps a ready-made "To" line for one of the new way's; the host's own words stay.
              const cur = x.envTo?.trim() || defaultTo(data);
              const ready = [...TO_LINES.shared, ...TO_LINES.open].includes(cur);
              if (w.key === "personal" || !ready || TO_LINES[w.key].includes(cur)) return { ...x, inviteWay: w.key };
              const next = TO_LINES[w.key][0];
              return { ...x, inviteWay: w.key, envTo: next === defaultTo(data) ? "" : next };
            })}>
            <Icon name={w.icon} className="size-6" />
            <span style={{ display: "grid", gap: 4 }}><strong>{w.title}</strong><span>{w.line}</span></span>
          </button>
        ))}
      </div>

      <Section icon="pen" title="From" line="On every envelope, like the sender's address, so guests know it's really from you.">
        <input className="b2-input" value={d.envFrom ?? ""} maxLength={60} aria-label="From"
          placeholder={fromAuto || "Your names, e.g. The Kim family"}
          onChange={(e) => update((x) => ({ ...x, envFrom: e.target.value }))} />
        {fromChoices.length > 0 && (
          <div className="b2-chips" role="group" aria-label="Quick choices for From">
            {fromChoices.map((s) => (
              <button key={s} type="button" className="b2-chip b2-chip-sm" aria-pressed={(d.envFrom?.trim() || fromAuto) === s}
                onClick={() => update((x) => ({ ...x, envFrom: s === fromAuto ? "" : s }))}>{s}</button>
            ))}
          </div>
        )}
      </Section>

      {way === "personal" ? <Personal name={typed.name} group={typed.group} onTyping={(name, group) => setTyped({ name, group })} /> : <ToLine way={way} />}
      <StageShare k="reminder" />

      {d.eventId && unpublishedChanges(d) && <p className="b2-small b2-tip"><Icon name="info" className="" />Changes to From and To reach guests when you tap <strong>Update my page</strong> on Home.</p>}
    </PanelShell>
  );
}

// Shared and open invitations: one link, and the line the envelope says.
function ToLine({ way }: { way: Exclude<InviteWay, "personal"> }) {
  const b = useB2();
  const { d, update, say } = b;
  const data = toViewData(d);
  const choices = TO_LINES[way];
  const current = d.envTo?.trim() || defaultTo(data);
  const own = !choices.includes(current);
  const link = eventLink(d);
  const message = moments(link ? d : exampleDraft(d, "page").draft)[0].text;   // the same words as on the Share screen
  return (
    <Section icon="envelope" title="To" line={way === "open" ? "Who the open invitation is for. Anyone with the link can open it." : "What the envelope says for everyone who opens the shared link."}>
      <div className="b2-chips" role="radiogroup" aria-label="To">
        {choices.map((c) => (
          <button key={c} type="button" role="radio" aria-checked={current === c} className="b2-chip b2-chip-sm"
            onClick={() => update((x) => ({ ...x, envTo: c === defaultTo(data) ? "" : c }))}>{c}</button>
        ))}
        <button type="button" role="radio" aria-checked={own} className="b2-chip b2-chip-sm"
          onClick={() => update((x) => ({ ...x, envTo: own ? x.envTo : " " }))}>Your own words</button>
      </div>
      {own && (
        <input className="b2-input" value={(d.envTo ?? "").trimStart()} maxLength={60} aria-label="Your own To line" placeholder="e.g. All our friends at the gym"
          onChange={(e) => update((x) => ({ ...x, envTo: e.target.value || " " }))} />
      )}
      {!d.isPrivate && <SendCheck />}
      {!d.isPrivate && <SendPreview message="invite" text={message} url={link ?? exampleLink(d)} />}
      {d.isPrivate ? null : link ? (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a className="b2-btn b2-primary" href={whatsappUrl(link, message)} target="_blank" rel="noreferrer" onClick={() => markSent(d)}><AppIcon app="whatsapp" bare size={20} />Send on WhatsApp</a>
          <button type="button" className="b2-btn b2-secondary" onClick={async () => { markSent(d); const r = await copyLink(link); say(r === "copied" ? "Link copied." : "Couldn't copy here."); }}>
            <Icon name="copy" className="" />Copy link
          </button>
          {way === "open" && <button type="button" className="b2-btn b2-quiet" onClick={() => b.openSheet("share")}><Icon name="qr" className="" />QR code and poster</button>}
        </div>
      ) : (
        <Note>Publish your page first; then the link to share is here.</Note>
      )}
      {d.isPrivate && <Note tone="warn">Your page is private, so a shared link won&apos;t open it. Choose Personal, or make the page public in Settings.</Note>}
    </Section>
  );
}

// The words each guest gets with their own link.
export const personalMessage = (d: Draft, name: string) =>
  `Dear ${name},\nYou're invited: ${d.title.trim() || "our event"}${d.date ? `, ${formatDate(d.date)}` : ""}. This is your own invitation, with your name on it. Please tap to open it and let us know if you can come${replyByWords(d)}:`;

// A group's contact gets one link to pass round; each family replies for itself.
export const groupMessage = (d: Draft, name: string, group: string) =>
  `Dear ${name},\nYou're invited: ${d.title.trim() || "our event"}${d.date ? `, ${formatDate(d.date)}` : ""}. Please share this invitation with ${group}. Each family can tap to open it and reply for itself${replyByWords(d)}:`;

// One preview for them all: the name typed, else the first guest's, else an example.
function PersonalPreview({ name, group }: { name: string; group?: string }) {
  const { d } = useB2();
  const link = eventLink(d);
  const shown = link ? d : exampleDraft(d, "page").draft;
  return (
    <>
      <p className="b2-small b2-tip"><Icon name={group ? "people" : "user"} className="" />
        {group ? <span>A group gets one link. Shown here: what <strong>{name}</strong> gets, and the envelope with the group’s name.</span>
          : <span>Each guest gets their own name and link. Shown here for <strong>{name}</strong>.</span>}</p>
      <SendPreview message="invite" text={group ? groupMessage(shown, name, group) : personalMessage(shown, name)} url={`${link ?? exampleLink(d)}?g=their-own-code`} to={group || name} />
    </>
  );
}

// Personal invitations: add names, send each guest their own link.
function Personal({ name, group, onTyping }: { name: string; group: string; onTyping: (name: string, group: string) => void }) {
  const b = useB2();
  const { d, say, listMoved } = b;
  const [rows, setRows] = useState<Guest[] | null>(null);
  const [replies, setReplies] = useState<GroupReply[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [find, setFind] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const live = !!d.eventId && !!b.session;
  const waiting = listCount(d.guestList);

  // A thousand at a time: the most the database hands over in one go.
  const load = useCallback(async () => {
    if (!d.eventId) return;
    const all: Guest[] = [];
    for (let from = 0; from < 10000; from += 1000) {
      const r = await supabase().from("guest_crm").select("id, full_name, party_size, rsvp_status, invite_token, invited_at, team_name, guest_metadata")
        .eq("event_id", d.eventId).eq("source", "host").order("created_at", { ascending: true }).order("id").range(from, from + 999);
      if (r.error) { setProblem(report("Couldn't load your guests. Check your signal and try again.", `${r.error.code ?? ""} ${r.error.message}`)); return; }
      all.push(...(r.data as Guest[]));
      if (r.data.length < 1000) break;
    }
    setProblem(null);
    setRows(all);
    if (all.some(isGroup)) {
      const g = await supabase().from("guest_crm").select("party_size, rsvp_status, group_id:guest_metadata->>group_id")
        .eq("event_id", d.eventId).eq("source", "rsvp_form").not("team_name", "is", null).limit(1000);
      if (!g.error) setReplies(g.data as GroupReply[]);
    }
  }, [d.eventId]);
  useEffect(() => {
    if (!live) return;
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [live, load, listMoved]);

  if (!d.eventId || !b.session) {
    return (
      <Section icon="user" title="Personal invitations">
        <PersonalPreview name={waiting ? d.guestList!.entries[0].name : "Maya & family"} group={waiting ? d.guestList!.entries[0].group : undefined} />
        <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => b.open("list")}>
          <Icon name="list" className="" />{waiting ? `My guest list · ${listWords(waiting, listPeople(d.guestList))}` : "Add your guest list now"}
        </button>
        {!d.eventId ? (
          <>
            <Note>{waiting ? "When you publish, your list moves here, and you send each one their own link." : "You can add names now, before anything is ready. When you publish, they move here."}</Note>
            <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => b.open("publish")}><Icon name="check" className="" />Check and publish</button>
          </>
        ) : (
          <>
            <Note>Sign in to add your guests.</Note>
            <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => b.askSignIn("Sign in to add your guests and send their links.")}><Icon name="lock" className="" />Sign in</button>
          </>
        )}
      </Section>
    );
  }

  async function add(list: NewEntry[]): Promise<boolean> {
    if (!d.eventId || !list.length) return false;
    setBusy(true); setProblem(null);
    const r = await supabase().from("guest_crm").insert(list.map((g) => ({
      event_id: d.eventId, source: "host", rsvp_status: "invited", full_name: g.name, party_size: g.size, team_name: g.group ?? null,
      guest_metadata: { ...(g.group ? { group_link: true } : {}), ...(g.note ? { note: g.note } : {}) },
    })));
    setBusy(false);
    if (r.error) {
      setProblem(r.error.code === "42501"
        ? "This account can't add guests to this event. You're probably signed in with a different email from the one that made it. Sign out, then sign in with the email you used to publish."
        : report(`Couldn't add ${list.length === 1 ? "that guest" : "those guests"}. Please try again.`, `${r.error.code ?? ""} ${r.error.message}`));
      return false;
    }
    say(list.length === 1 ? `${list[0].name} added.` : `${list.length} guests added.`);
    await load();
    b.replies.refresh();
    return true;
  }

  const base = `${window.location.origin}${d.shortPath ?? d.publishedPath ?? ""}`;
  const linkFor = (g: Guest) => `${base}?g=${g.invite_token}`;
  const message = (g: Guest) => (isGroup(g) ? groupMessage(d, g.full_name, g.team_name ?? "your group") : personalMessage(d, g.full_name));
  async function sent(g: Guest) {
    markSent(d);
    if (g.invited_at) return;
    await supabase().from("guest_crm").update({ invited_at: new Date().toISOString() }).eq("id", g.id);
    setRows((rs) => rs?.map((x) => (x.id === g.id ? { ...x, invited_at: new Date().toISOString() } : x)) ?? rs);
  }
  async function remove(g: Guest) {
    const r = await supabase().from("guest_crm").delete().eq("id", g.id);
    setConfirm(null);
    if (r.error) { setProblem("Couldn't remove that guest. Please try again."); return; }
    say(`${g.full_name} removed. Their link no longer works.`);
    await load();
    b.replies.refresh();
  }
  const about = (g: Guest) => {
    if (!isGroup(g)) return `${g.party_size} ${g.party_size === 1 ? "person" : "people"} · ${g.rsvp_status === "invited" ? (g.invited_at ? "Sent, not replied" : "Not sent yet") : STATUS[g.rsvp_status] ?? g.rsvp_status}`;
    return `${g.team_name} · about ${g.party_size}${g.invited_at ? "" : " · Not sent yet"}`;
  };
  const answered = (g: Guest) => {
    const mine = replies.filter((x) => x.group_id === g.id);
    const coming = mine.filter((x) => x.rsvp_status === "attending").reduce((n, x) => n + x.party_size, 0);
    return mine.length ? `${mine.length} ${mine.length === 1 ? "reply" : "replies"} · ${coming} coming` : "No replies from the group yet";
  };

  const people = (rows ?? []).reduce((n, g) => n + g.party_size, 0);
  const u = b.replies.usage;
  const wanted = find.trim().toLowerCase();
  const shown = (rows ?? []).map((g, i) => ({ g, no: i + 1 })).filter(({ g }) => !wanted || `${g.full_name} ${g.team_name ?? ""}`.toLowerCase().includes(wanted));
  const first = rows?.[0];
  const form = <GuestForm names={(rows ?? []).map((g) => g.full_name)} busy={busy} onDone={add} onTyping={onTyping} />;
  return (
    <Section icon="user" title="Personal invitations"
      line="Each guest gets their own link: their name is on the envelope, and their reply is already linked to them. A group gets one link for all its families.">
      {listMoved > 0 && <Note tone="ok"><span><strong>{listMoved} {listMoved === 1 ? "invitation" : "invitations"} made from your list.</strong> Nothing is sent until you send it.</span></Note>}
      {waiting > 0 && (
        <button type="button" className="b2-btn b2-primary b2-block" onClick={() => void b.moveMyList()}>
          <Icon name="list" className="" />Use my list ({waiting} {waiting === 1 ? "name" : "names"})
        </button>
      )}
      {problem && <Note tone="warn">{problem}</Note>}
      {!rows?.length && form}
      <SendCheck ready="Ready to send: each guest gets their own link" />
      {rows && rows.length > 0 && (
        <>
          <p className="b2-small">
            {rows.length} {rows.length === 1 ? "invitation" : "invitations"} · {people} {people === 1 ? "person" : "people"} · {rows.filter((g) => g.invited_at).length} sent
            {u?.guest_limit != null && <> · {u.people} of {u.guest_limit} coming or maybe on your plan</>}
          </p>
          {rows.length >= 10 && (
            <label className="b2-find"><Icon name="search" className="" />
              <input className="b2-input b2-input-sm" type="search" value={find} placeholder="Find a name" aria-label="Find a name" autoComplete="off" onChange={(e) => setFind(e.target.value)} />
            </label>
          )}
          <ul className="b2-guests">
            {shown.slice(0, limit).map(({ g, no }) => (
              <li key={g.id} className="b2-row b2-guest">
                <span className="b2-grow">
                  <strong><span className="b2-gno">{no}.</span> {g.full_name}{isGroup(g) && <span className="b2-gtag">Group link</span>}</strong>
                  <small>{about(g)}</small>
                  {isGroup(g) && <small><b>{answered(g)}</b></small>}
                  {g.guest_metadata?.note && <small>Note: {g.guest_metadata.note}</small>}
                </span>
                {confirm === g.id ? (
                  <span style={{ display: "flex", gap: 6 }}>
                    <button type="button" className="b2-chip b2-chip-sm" onClick={() => void remove(g)}>Remove</button>
                    <button type="button" className="b2-chip b2-chip-sm" onClick={() => setConfirm(null)}>Keep</button>
                  </span>
                ) : (
                  <span style={{ display: "flex", gap: 6 }}>
                    <a className="b2-round b2-round-sm b2-wa" href={whatsappUrl(linkFor(g), message(g))} target="_blank" rel="noreferrer"
                      aria-label={`Send ${g.full_name}'s invitation on WhatsApp`} onClick={() => void sent(g)}><AppIcon app="whatsapp" bare size={20} /></a>
                    <button type="button" className="b2-round b2-round-sm" aria-label={`Copy ${g.full_name}'s link`}
                      onClick={async () => { const r = await copyLink(linkFor(g)); if (r === "copied") { say(`${g.full_name}'s link copied.`); void sent(g); } }}>
                      <Icon name="copy" className="" />
                    </button>
                    <button type="button" className="b2-round b2-round-sm" aria-label={`Remove ${g.full_name}`} onClick={() => setConfirm(g.id)}><Icon name="trash" className="" /></button>
                  </span>
                )}
              </li>
            ))}
          </ul>
          {shown.length > limit && (
            <button type="button" className="b2-more" onClick={() => setLimit(limit + PAGE)}><Icon name="plus" className="" />Show {Math.min(PAGE, shown.length - limit)} more ({shown.length - limit} left)</button>
          )}
        </>
      )}
      {!!rows?.length && <>
        <p className="b2-label b2-tip"><Icon name="plus" className="" />Add another</p>
        {form}
      </>}
      <PersonalPreview name={name.trim() || first?.full_name || "Maya & family"} group={name.trim() ? group.trim() || undefined : first && isGroup(first) ? first.team_name ?? undefined : undefined} />
      {rows && rows.length === 0 && !waiting && <p className="b2-small b2-tip"><Icon name="plus" className="" />No guests yet. Add the first one above.</p>}
      {rows?.some(isGroup) && d.isPrivate && <Note tone="warn">Your page is private, but anyone a group link is passed to can open it.</Note>}
      {d.isPrivate
        ? <Note>Your page is private: only the links you send from here open it.</Note>
        : <p className="b2-small b2-tip"><Icon name="people" className="" />You can still share one link with everyone else too: choose Shared above.</p>}
    </Section>
  );
}
