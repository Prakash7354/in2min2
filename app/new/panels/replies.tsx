"use client";

// Guests' replies (0004), for the host: days to go and places left at the
// venue, the numbers (in people, as the caterer needs them), food needs ticked
// (0014), then every reply, numbered (No. 1 the first in), with its people,
// food needs and message. Filters (24 Nov 2026) narrow the list to one answer,
// to those who left a comment, or to who needs which food (tap "Nut allergy" to
// see whose). A reminder on WhatsApp, and the numbered list copied for the
// caterer or venue. Row Level Security decides who sees them: the event's own
// hosts only.

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { replyByOfDraft } from "@/lib/draft";
import { tagged } from "@/lib/link-preview";
import { daysUntil, formatDate } from "@/lib/event-view";
import { copyLink } from "@/lib/share";
import { eventType } from "@/lib/catalog";
import { caterMessage, copyText, filterCounts, foodTotals, matchesFilter, replyName, replyNo, totals, type Reply, type ReplyFilter } from "../../builder/replies";
import { greetingName } from "@/lib/greeting";
import { useB2 } from "../context";
import { SendBox } from "../send-box";
import { SendPreview } from "../send-preview";
import { PanelShell } from "../panels";
import { eventEnded, eventLink } from "../sheets";
import { Note } from "../ui";
import { answerSlices, dailyCounts } from "../charts";
import { ActionChips, DashHero, FilterChips, ReplyGroups, SEARCH_FROM, type Chase } from "../dashboard";
import { ChaseList } from "../chase-list";

function ago(iso: string | null, now: number): string {
  if (!iso) return "";
  const mins = Math.round((now - Date.parse(iso)) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
  const days = Math.round(hrs / 24);
  return days < 7 ? `${days} day${days > 1 ? "s" : ""} ago` : new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function RepliesPanel() {
  const b = useB2();
  const { d, replies: state } = b;
  const [filter, setFilter] = useState<ReplyFilter>("all");
  const [sending, setSending] = useState<Chase | null>(null);   // which reminder is open
  const [now] = useState(() => Date.now());
  const [find, setFind] = useState("");   // a name being looked for
  const { markSeen, refresh } = state;
  useEffect(() => { markSeen(); refresh(); }, [markSeen]); // eslint-disable-line react-hooks/exhaustive-deps -- once, on opening

  const link = eventLink(d);
  if (!d.eventId) {
    return (
      <PanelShell icon="message" title="Reply dashboard" line="Guests say yes, no or maybe on your page, and how many are coming.">
        <Note>Once your page is published, every reply appears here, with its message, and on the bell.</Note>
        <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => b.open("publish")}><Icon name="check" className="" />Check and publish</button>
      </PanelShell>
    );
  }
  if (!b.session) {
    return (
      <PanelShell icon="message" title="Reply dashboard">
        <Note>Sign in to see who has replied.</Note>
        <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => b.askSignIn("Sign in to see your guests' replies.")}><Icon name="lock" className="" />Sign in</button>
      </PanelShell>
    );
  }

  const rows = (state.rows ?? []).filter((r) => r.rsvp_status !== "invited");
  const notYet = (state.rows ?? []).length - rows.length;   // personal invitations not answered
  const quiet = (state.rows ?? []).filter((r) => r.rsvp_status === "invited" && r.source === "host").reverse();   // oldest first
  const t = totals(rows);
  const names = rows.map((r) => replyName(r).trim().toLowerCase());
  const twice = new Set(names.filter((n, i) => names.indexOf(n) !== i));
  const title = d.title.trim() || "Our event";
  const u = state.usage;
  const food = foodTotals(rows);
  const counts = filterCounts(rows);
  // A filter that no longer shows anything (the last reply removed) goes back to all.
  const active: ReplyFilter = filter === "all" || (filter.startsWith("need:") ? food.some((f) => `need:${f.key}` === filter) : counts[filter as keyof typeof counts] > 0) ? filter : "all";
  const wanted = rows.length >= SEARCH_FROM ? find.trim().toLowerCase() : "";
  const shown = rows.map((r, i) => ({ r, no: replyNo(rows, i) })).filter(({ r }) => matchesFilter(r, active) && (!wanted || replyName(r).toLowerCase().includes(wanted)));
  const days = d.date ? daysUntil(d.date, d.timezone, now) : null;
  const replyBy = replyByOfDraft(d);
  const left = u && u.venue_capacity !== null ? Math.max(0, u.capacity_left ?? 0) : null;
  // Charts earn their place once there is something to chart (about five replies); before that, plain numbers.
  const showCharts = rows.length >= 5;
  const reminder = `Reminder: ${title}${d.date ? ` is on ${formatDate(d.date)}` : ""}. If you haven't replied yet, please tap the link and let us know:`;
  // A reminder aimed at guests who said Maybe, so the host's final numbers are real (owner, 30 Nov 2026).
  const maybeReminder = `Hi! Just checking in about ${title}${d.date ? ` on ${formatDate(d.date)}` : ""} — could you let us know either way${replyBy ? ` by ${formatDate(replyBy, false)}` : ""}? Tap your link to change your reply:`;
  // A personal thank-you once the day is over (owner, 30 Nov 2026): every
  // reply already has its own link (invite_token, 0001), personal invitation
  // or not, so each guest can be thanked by name with the same photos page
  // they'd open anyway. Sent one at a time, from this one screen.
  const ended = eventEnded(d, now);
  const thankYouLink = (r: Reply) => (link ? tagged(`${link}?g=${r.invite_token}`, "thanks") : null);
  // A private page opens only from a guest's own link, so a message to
  // everyone never carries the general one (owner, 10 Dec 2026).
  const privately = (text: string) => text.replace(/please tap the link and let us know:$/, "please open the link we sent you and let us know.").replace(/Tap your link to change your reply:$/, "Open the link we sent you to change your reply.");
  // What the open reminder box will send (the same words the chip promises).
  const chase = sending === "maybe" ? maybeReminder : reminder;
  const chaseWords = d.isPrivate ? privately(chase) : chase;
  const chaseUrl = d.isPrivate ? "" : tagged(link ?? "", "reply");
  const kindSensitive = !!eventType(d.eventType)?.sensitive;
  const thankYouMessage = (r: Reply) => {
    const made = d.copy.post_event_thank_you.trim();
    // Only promise photos when they are on, and keep a memorial's words quiet.
    const photos = d.toggles.photo_wall;
    const thanks = made || (kindSensitive ? "Thank you for being with us." : `Thank you for being part of ${title}.`);
    const next = kindSensitive ? (photos ? "Photos and memories are here:" : "The family's message is here:")
      : photos ? "A memory to keep, with everyone's photos:" : "A message from us:";
    return `Dear ${greetingName(r.full_name)},\n${thanks} ${next}`;
  };

  // Nobody is chased once the day is over, or when replies are off.
  const chasing = !!link && !ended && d.toggles.rsvp;
  const byLeft = replyBy ? daysUntil(replyBy, d.timezone, now) : null;
  // Shown until the event itself has passed; not for memorials.
  const replyByInfo = replyBy && byLeft !== null && !kindSensitive && (days === null || days >= 0) ? { by: replyBy, daysLeft: byLeft, toReply: notYet, replies: rows.length } : null;
  return (
    <PanelShell icon="message" title="Reply dashboard" line={d.toggles.rsvp ? "Every reply, with its message. New ones also show on the bell." : "Replies are switched off in Settings, so guests can't reply."}>
      {state.error && <Note tone="warn">{state.error}</Note>}
      <div className="b2-dashgrid">
        <div className="b2-dashcol">
          <DashHero kind={d.eventType} title={title} date={d.date} venueName={d.venueName} venueAddress={d.venueAddress}
            days={days} showBadge={!kindSensitive && d.toggles.countdown !== false}
            slices={answerSlices(t)} centre={{ n: t.coming, label: "coming" }} charts={showCharts} gift={t.gift}
            nums={{ coming: t.coming, maybe: t.maybe, cant: t.cant, waiting: t.waiting }}
            left={left !== null && u?.venue_capacity ? { left, capacity: u.venue_capacity } : null}
            daily={showCharts ? dailyCounts(rows.map((r) => r.rsvp_at ?? r.created_at), now) : null}
            food={food.map((f) => ({ key: f.key, label: f.label, n: f.n }))}
            active={active} onPickFood={(k) => setFilter(active === k ? "all" : (k as ReplyFilter))}
            replyBy={replyByInfo}
            onToReply={chasing ? () => setSending("none") : undefined}
            onShareCaterer={async () => b.say((await copyLink(caterMessage(title, d.date ? formatDate(d.date) : "", rows, u))) === "copied" ? "Copied. Paste it to your caterer." : "Couldn't copy here.")} />
        </div>
        <div className="b2-dashcol">
          {ended && rows.length > 0 && (
            <Note>Your event is over. Tap any reply below for a <b>Send a thank-you</b> button: each guest gets their own link, with their name and your thank-you words{d.toggles.photo_wall ? ", and the photos" : ""}, in one tap on WhatsApp.</Note>
          )}
          {t.maybe > 0 && (
            <p className="b2-small b2-tip"><Icon name="clock" className="" />
              {replyBy ? `Guests are asked to reply by ${formatDate(replyBy, false)}, so anyone who said Maybe is asked for a firm answer by then.`
                : <>No reply-by date set — add one in <button type="button" className="b2-link" onClick={() => b.open("details")}>When and where</button> so Maybes get a deadline too.</>}
            </p>
          )}
          {u && (
            <p className="b2-small">
              {u.guest_limit !== null && <>{u.people} of {u.guest_limit} coming or maybe on your plan{u.level === "near" ? " (nearly full)" : u.level === "full" || u.level === "over" ? " (full)" : ""}. </>}
              {u.venue_capacity === null && (
                <>To see places left, add the venue&apos;s safe capacity in{" "}
                  <button type="button" className="b2-link" onClick={() => b.open("details")}>When and where</button>.</>
              )}
            </p>
          )}
          <ActionChips remind={!!link && !ended} maybe={t.maybe} notReplied={chasing ? quiet.length : 0} groups={chasing ? state.groups.length : 0} open={sending} canCopy={rows.length > 0}
            onRemind={(who) => setSending(sending === who ? null : who)}
            onCopy={async () => b.say((await copyLink(copyText(title, rows, u))) === "copied" ? "List copied. Paste it for the caterer or venue." : "Couldn't copy here.")}
            onRefresh={() => { refresh(); b.say("Checked for new replies."); }} />

          {chasing && link && sending === "none" && (quiet.length > 0 || state.groups.length > 0) && (
            <ChaseList link={link} quiet={quiet} replied={rows} groups={state.groups} replyBy={byLeft !== null && byLeft >= 0 ? replyBy ?? "" : ""} memorial={kindSensitive} />
          )}

          {link && !ended && sending && sending !== "none" && (sending === "all" || t.maybe > 0) && (
            <SendBox url={chaseUrl} text={chaseWords}>
              <SendPreview message="reply" text={chaseWords} url={chaseUrl} />
            </SendBox>
          )}

          {state.rows === null && !state.error && <p className="b2-small">Loading…</p>}
          {state.rows !== null && rows.length === 0 && <Note>No replies yet. Share your link, and each reply appears here and on the bell.</Note>}
          {rows.length >= SEARCH_FROM && (
            <label className="b2-find">
              <Icon name="search" className="" />
              <input className="b2-input b2-input-sm" type="search" value={find} placeholder="Find a name" aria-label="Find a name" enterKeyHint="search" autoComplete="off"
                onChange={(e) => setFind(e.target.value)} />
            </label>
          )}
          {rows.length > 0 && <FilterChips counts={counts} active={active} onPick={setFilter} />}
          {rows.length > 0 && (
            <p className="b2-small" style={{ margin: 0 }}>
              {active === "all" && !wanted
                ? `${rows.length} ${rows.length === 1 ? "reply" : "replies"}, newest first`
                : `Showing ${shown.length} of ${rows.length} ${rows.length === 1 ? "reply" : "replies"}, newest first`}
              {notYet > 0 ? ` · ${notYet} personal ${notYet === 1 ? "invitation" : "invitations"} not answered yet` : ""}
            </p>
          )}
          {wanted && shown.length === 0 && <Note>No reply with that name. Check the spelling, or choose All.</Note>}
          <ReplyGroups searching={!!wanted} items={shown} ago={(iso) => ago(iso, now)} twice={twice} ended={ended} link={link}
            thankYouLink={thankYouLink} thankYouMessage={thankYouMessage} onRemove={state.remove} say={b.say} />
        </div>
      </div>
    </PanelShell>
  );
}
