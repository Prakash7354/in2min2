"use client";

// The host's Replies dashboard, drawn in two parts (9 Dec 2026, owner's brief):
// a dark data panel (what kind of event, its title, day, date and year, the
// venue as place / town / country with a tap to Google Maps, a countdown badge,
// the ring of answers, places left, food needs each in its own colour), and
// below it the replies, grouped by answer in thin rows, each with its time on
// the right of the message. On a laptop the panel sits beside the list.

import { greetingName } from "@/lib/greeting";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { FoodIcon, foodColour } from "@/components/food-icons";
import { AppIcon } from "@/components/app-icons";
import { eventType } from "@/lib/catalog";
import { longDate, ringColour } from "@/lib/event-view";
import { shortDate } from "@/lib/reply-by";
import { CountdownRing } from "@/components/countdown-ring";
import { venueLines } from "@/lib/venue-lines";
import { whatsappUrl } from "@/lib/share";
import { foodLabel } from "@/lib/catalog";
import { filterCounts, foodOf, hasGift, isAllergy, planning, replyName, type Reply, type ReplyFilter } from "@/lib/replies";
import { TYPE_ART } from "./kinds";
import { AnswerDonut, HBars, Meter, Spark } from "./charts";
import type { Slice } from "./charts";

const KIND_SHORT = (label: string) => label.replace(/\s*\(.*\)\s*/, "").trim();

// The kind of event as a small coloured tile and its name (the tile colours are the ones on the first screen).
export function KindChip({ kind }: { kind: string | null }) {
  const t = kind ? eventType(kind) : undefined;
  const art = kind ? TYPE_ART[kind] : undefined;
  if (!t || !art) return null;
  return (
    <span className="b2-dash-kind">
      <span className="b2-kindtile" aria-hidden="true" style={{ background: `linear-gradient(145deg, ${art.from}, ${art.to})` }}><Icon name={art.icon} className="" /></span>
      <span>{KIND_SHORT(t.label)}</span>
    </span>
  );
}

// Days to go as a gold badge. The ring fills as the day comes closer (the last 60 days).
export function CountdownBadge({ days }: { days: number }) {
  const big = days === 0 ? "Today" : days === 1 ? "Tomorrow" : String(days);
  return (
    <div className="b2-cd" data-soon={days <= 7 ? "" : undefined} role="img" aria-label={days === 0 ? "The event is today" : days === 1 ? "The event is tomorrow" : `${days} days to go`}>
      <CountdownRing days={days} thickness="3.5px" inset="5px" />
      <span><strong data-word={days <= 1 ? "" : undefined}>{big}</strong>{days > 1 && <small>days to go</small>}{days === 0 && <small>enjoy it!</small>}</span>
    </div>
  );
}

type HeroProps = {
  kind: string | null; title: string; date: string; startTime?: string; venueName: string; venueAddress: string;
  days: number | null; showBadge: boolean;
  slices: Slice[]; centre: { n: number; label: string }; charts: boolean; gift: number;
  nums: { coming: number; maybe: number; cant: number; waiting: number };
  left: { left: number; capacity: number } | null;
  daily: number[] | null;
  food: { key: string; label: string; n: number }[];
  active: string; onPickFood: (key: string) => void;
  replyBy: { by: string; daysLeft: number; toReply: number; replies: number } | null;
  onShareCaterer: () => void;
  onToReply?: () => void;   // opens the list of those who have not replied
};

// How long guests have left to reply, as a thin bar that fills (and warms from blue to crimson) over the last 4 weeks.
export function ReplyByBar({ by, daysLeft, toReply, replies, onToReply }: { by: string; daysLeft: number; toReply: number; replies: number; onToReply?: () => void }) {
  const t = daysLeft <= 0 ? 1 : 1 - Math.min(daysLeft, 28) / 28;
  const words = daysLeft < 0 ? "Reply-by date has passed" : daysLeft === 0 ? "Reply-by date is today" : daysLeft === 1 ? "1 day left to reply" : `${daysLeft} days left to reply`;
  const who = toReply > 0 ? `${toReply} personal ${toReply === 1 ? "invitation" : "invitations"} still to reply` : `${replies} ${replies === 1 ? "reply" : "replies"} so far`;
  return (
    <div className="b2-dash-sec b2-dash-rb" data-late={daysLeft < 0 ? "" : undefined}>
      <div><span>{words}</span><strong>{shortDate(by)}</strong></div>
      <div className="b2-rbbar" role="img" aria-label={`${words}, by ${shortDate(by)}`}>
        <i style={{ width: `${Math.max(t, 0.05) * 100}%`, background: `linear-gradient(90deg, ${ringColour(0)}, ${ringColour(t)})` }} />
      </div>
      {toReply > 0 && onToReply
        ? <button type="button" className="b2-dash-toreply" onClick={onToReply}><Icon name="bell" className="" />{who}<Icon name="next" className="" /></button>
        : <small>{who}</small>}
    </div>
  );
}

// How many to plan for: those coming plus about half the maybes, and one tap to send it to the caterer.
export function PlanCard({ nums, capacity, onShare }: { nums: { coming: number; maybe: number }; capacity: number | null; onShare: () => void }) {
  const p = planning(nums);
  return (
    <div className="b2-dash-sec b2-dash-plan">
      <div><span>Plan for about</span><strong>{p.total}</strong></div>
      <small>{nums.maybe > 0
        ? `${nums.coming} coming, plus about ${p.maybeIn} of the ${nums.maybe} who said maybe`
        : `${nums.coming} coming, all confirmed`}</small>
      {capacity !== null && p.total > capacity && <small className="b2-dash-warn">That is more than the venue&apos;s {capacity}.</small>}
      <button type="button" className="b2-btn b2-dash-share" onClick={onShare}><Icon name="copy" className="" />Share with caterer</button>
    </div>
  );
}

export function DashHero(p: HeroProps) {
  const lines = venueLines(p.venueName, p.venueAddress);
  // Safety first: an allergy is always the first bar.
  const food = [...p.food].sort((a, b) => Number(isAllergy(b.key as never)) - Number(isAllergy(a.key as never)));
  return (
    <section className="b2-dash" aria-label="Your event at a glance">
      <div className="b2-dash-top">
        <KindChip kind={p.kind} />
        {p.showBadge && p.days !== null && p.days >= 0 && <CountdownBadge days={p.days} />}
      </div>
      <h2 className="b2-dash-title">{p.title}</h2>
      {p.date && <p className="b2-dash-date"><Icon name="calendar" className="" />{longDate(p.date)}</p>}
      {lines.length > 0 && <p className="b2-dash-where" title={lines.join(", ")}><Icon name="pin" className="" /><span>{lines.join(", ")}</span></p>}

      {p.replyBy && <ReplyByBar {...p.replyBy} onToReply={p.onToReply} />}

      <div className="b2-dash-sec">
        {p.charts ? (
          <>
            <AnswerDonut slices={p.slices} centre={p.centre} />
            {p.gift > 0 && <p className="b2-dash-giftnote">Gift sent: they can&apos;t come, but have sent or are sending a gift.</p>}
          </>
        ) : (
          <div className="b2-dash-nums">
            {([["Coming", p.nums.coming, "people"], ["Maybe", p.nums.maybe, "people"], ["Can't come", p.nums.cant, p.nums.cant === 1 ? "reply" : "replies"], ["Waiting", p.nums.waiting, "people"]] as const).map(([k, n, unit]) => (
              <div key={k}><span>{k}</span><strong>{n}</strong><small>{unit}</small></div>
            ))}
          </div>
        )}
      </div>

      {p.nums.coming + p.nums.maybe > 0 && <PlanCard nums={p.nums} capacity={p.left ? p.left.capacity : null} onShare={p.onShareCaterer} />}

      {p.left && (
        <div className="b2-dash-sec b2-dash-left" data-full={p.left.left === 0 ? "" : undefined}>
          <div><span>Places left</span><strong>{p.left.left === 0 ? "Full" : p.left.left}</strong></div>
          <Meter part={p.left.capacity - p.left.left} of={p.left.capacity} />
          <small>{p.left.left === 0 ? "New replies join the waiting list" : `of ${p.left.capacity} at the venue`}</small>
        </div>
      )}

      {food.length > 0 && (
        <div className="b2-dash-sec" aria-label="Food needs, in replies">
          <h3>Food needs</h3>
          <HBars rows={food.map((f) => ({ key: `need:${f.key}`, label: f.label, icon: <FoodIcon k={f.key} size={20} dark />, colour: foodColour(f.key, true), n: f.n, alert: isAllergy(f.key as never) }))}
            active={p.active} onPick={p.onPickFood} />
          <small className="b2-dash-hint">Number of replies. Tap one to see who.</small>
        </div>
      )}

      {p.daily && (
        <div className="b2-dash-sec">
          <h3>Replies each day</h3>
          <Spark values={p.daily} caption={["14 days ago", "Today"]} />
        </div>
      )}
    </section>
  );
}

// ───────── Reminders and the list: the buttons above the replies ─────────

export type Chase = "all" | "none" | "maybe";   // everyone, those not replied, the Maybes
export function ActionChips({ remind, maybe, notReplied, groups, open, canCopy, onRemind, onCopy, onRefresh }: {
  remind: boolean; maybe: number; notReplied: number; groups: number; open: Chase | null; canCopy: boolean;
  onRemind: (who: Chase) => void; onCopy: () => void; onRefresh: () => void;
}) {
  return (
    <div className="b2-chips">
      {remind && (
        <button type="button" className="b2-chip b2-chip-sm b2-wa" aria-expanded={open === "all"} onClick={() => onRemind("all")}>
          <AppIcon app="whatsapp" bare size={18} />Send a reminder
        </button>
      )}
      {remind && (notReplied > 0 || groups > 0) && (
        <button type="button" className="b2-chip b2-chip-sm" aria-expanded={open === "none"} onClick={() => onRemind("none")}>
          <Icon name="bell" className="" />{notReplied > 0 ? `Not replied · ${notReplied}` : "Your groups"}
        </button>
      )}
      {remind && maybe > 0 && (
        <button type="button" className="b2-chip b2-chip-sm b2-wa" aria-expanded={open === "maybe"} onClick={() => onRemind("maybe")}>
          <AppIcon app="whatsapp" bare size={18} />Chase the {maybe === 1 ? "Maybe" : `${maybe} Maybes`}
        </button>
      )}
      <button type="button" className="b2-chip b2-chip-sm" disabled={!canCopy} onClick={onCopy}>
        <Icon name="copy" className="" />Copy the list
      </button>
      <button type="button" className="b2-chip b2-chip-sm" onClick={onRefresh}>Refresh</button>
    </div>
  );
}

export function FilterChips({ counts, active, onPick }: { counts: ReturnType<typeof filterCounts>; active: string; onPick: (f: ReplyFilter) => void }) {
  return (
    <div className="b2-chips" role="radiogroup" aria-label="Show these replies">
      {([["all", "All", counts.all], ["attending", "Coming", counts.attending], ["maybe", "Maybe", counts.maybe], ["declined", "Can't come", counts.declined],
        ["waitlist", "Waiting list", counts.waitlist], ["gift", "Gift sent", counts.gift], ["comment", "With a message", counts.comment], ["food", "With food needs", counts.food]] as const)
        .filter(([k, , n]) => k === "all" || n > 0).map(([k, label, n]) => (
          <button key={k} type="button" role="radio" aria-checked={active === k} className="b2-chip b2-chip-sm" onClick={() => onPick(k)}>{label} · {n}</button>
        ))}
    </div>
  );
}

// ───────── The replies, grouped by answer ─────────
// A long list stays quick: each answer shows its first 50, with a button for more.
// From 10 replies the host can also find one by name (the panel does the search).
const PAGE = 50;
export const SEARCH_FROM = 10;

const GROUPS: { status: Reply["rsvp_status"]; label: string; icon: IconName | "maybe" }[] = [
  { status: "attending", label: "Coming", icon: "check" },
  { status: "maybe", label: "Maybe", icon: "maybe" },
  { status: "declined", label: "Can't come", icon: "close" },
  { status: "waitlist", label: "Waiting list", icon: "hourglass" },
];

export type ReplyItem = { r: Reply; no: number };

export function ReplyGroups({ items, ago, twice, ended, link, thankYouLink, thankYouMessage, onRemove, say, searching, sums }: {
  items: ReplyItem[]; ago: (iso: string | null) => string; twice: Set<string>; ended: boolean; link: string | null;
  thankYouLink: (r: Reply) => string | null; thankYouMessage: (r: Reply) => string;
  onRemove: (id: string) => Promise<boolean>; say: (m: string) => void;
  searching?: boolean;   // a name is being looked for: every group opens and nothing is held back
  sums?: Partial<Record<Reply["rsvp_status"], { replies: number; people: number }>>;   // the website's picture draws a few rows of a long list
}) {
  const [folded, setFolded] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [more, setMore] = useState<Partial<Record<Reply["rsvp_status"], number>>>({});
  const flip = (s: string) => setFolded((f) => { const n = new Set(f); if (n.has(s)) n.delete(s); else n.add(s); return n; });
  return (
    <div className="b2-rgroups">
      {GROUPS.map((g) => {
        const rows = items.filter((x) => x.r.rsvp_status === g.status);
        if (!rows.length) return null;
        const people = sums?.[g.status]?.people ?? rows.reduce((a, x) => a + x.r.party_size, 0);
        const count = sums?.[g.status]?.replies ?? rows.length;
        const shut = !searching && folded.has(g.status);
        const limit = searching ? rows.length : more[g.status] ?? PAGE;
        return (
          <section key={g.status} className="b2-rgroup" data-status={g.status}>
            <button type="button" className="b2-rgroup-head" aria-expanded={!shut} onClick={() => flip(g.status)}>
              <span className="b2-rgroup-ic" aria-hidden="true">{g.icon === "maybe" ? "?" : <Icon name={g.icon} className="" />}</span>
              <strong>{g.label}</strong>
              <span className="b2-rgroup-n">
                {count} {count === 1 ? "reply" : "replies"}{g.status !== "declined" && <> · {people} {people === 1 ? "person" : "people"}</>}
                {g.status === "declined" && rows.some((x) => hasGift(x.r)) && <> · {rows.filter((x) => hasGift(x.r)).length} with a gift</>}
              </span>
              <Icon name="next" className="b2-rgroup-chev" />
            </button>
            {!shut && (
              <div className="b2-rgroup-body">
                {rows.slice(0, limit).map(({ r, no }) => {
                  const needs = foodOf(r);
                  const note = r.rsvp_note?.trim();
                  const isOpen = open === r.id;
                  const first = greetingName(r.full_name);
                  const when = ago(r.rsvp_at ?? r.created_at);
                  const meta = (
                    <>
                      {hasGift(r) && <span className="b2-giftchip"><Icon name="gift" className="" />Gift sent</span>}
                      {r.rsvp_status !== "declined" && <span className="b2-ppl" aria-label={`${r.party_size} ${r.party_size === 1 ? "person" : "people"}`}><Icon name="people" className="" />{r.party_size}</span>}
                      {needs.length > 0 && (
                        <span className="b2-rrow-food" aria-label={`Food needs: ${needs.map(foodLabel).join(", ")}`}>
                          {needs.map((k) => <span key={k} className="b2-fi" data-alert={isAllergy(k) ? "" : undefined} title={foodLabel(k)}><FoodIcon k={k} size={16} /></span>)}
                        </span>
                      )}
                    </>
                  );
                  return (
                    <div key={r.id} className="b2-rrow" data-open={isOpen ? "" : undefined}>
                      <button type="button" className="b2-rrow-main" data-note={note ? "" : undefined} aria-expanded={isOpen}
                        onClick={() => { setOpen(isOpen ? null : r.id); setConfirm(null); }}>
                        <span className="b2-num" aria-label={`Reply ${no}`}>{no}</span>
                        <span className="b2-rrow-name">{replyName(r)}</span>
                        <span className="b2-rrow-meta">{meta}{!note && <span className="b2-rrow-ago">{when}</span>}</span>
                        {note && <span className="b2-rrow-note">&ldquo;{note}&rdquo;</span>}
                        {note && <span className="b2-rrow-ago">{when}</span>}
                      </button>
                      {isOpen && (
                        <div className="b2-rrow-more">
                          {twice.has(replyName(r).trim().toLowerCase()) && <p className="b2-small" style={{ margin: 0 }}>Same name as another reply.</p>}
                          <div className="b2-chips">
                            {ended && link && (
                              <a className="b2-chip b2-chip-sm b2-wa" href={whatsappUrl(thankYouLink(r) ?? link, thankYouMessage(r))} target="_blank" rel="noreferrer">
                                <AppIcon app="whatsapp" bare size={18} />Send {first} a thank-you
                              </a>
                            )}
                            {confirm === r.id ? (
                              <>
                                <button type="button" className="b2-chip b2-chip-sm" onClick={async () => { setConfirm(null); say((await onRemove(r.id)) ? "Reply removed." : "Couldn't remove it. Only the owner and co-hosts can."); }}>Yes, remove</button>
                                <button type="button" className="b2-chip b2-chip-sm" onClick={() => setConfirm(null)}>Keep</button>
                              </>
                            ) : <button type="button" className="b2-chip b2-chip-sm" onClick={() => setConfirm(r.id)}><Icon name="trash" className="" />Remove this reply</button>}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {rows.length > limit && (
                  <button type="button" className="b2-more" onClick={() => setMore((m) => ({ ...m, [g.status]: limit + PAGE }))}>
                    <Icon name="plus" className="" />Show {Math.min(PAGE, rows.length - limit)} more ({rows.length - limit} left)
                  </button>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
