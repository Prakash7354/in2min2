"use client";

// Check before you send (owner, 14 Dec 2026): the facts a guest will act on,
// each with Change, and a warning only where something looks wrong. It never
// blocks sending. Once an invitation has gone, it is folded the next time the
// screen is opened (not under the finger), and opens again if a fact changes
// or a new warning appears. Used on Share and on Who's invited.

import { Icon, type IconName } from "@/components/icons";
import { useState, type ReactNode } from "react";
import { moments } from "@/app/builder/share-links";
import { language } from "@/lib/catalog";
import { replyByOfDraft, toViewData, unpublishedChanges, type Draft } from "@/lib/draft";
import { directionsUrl, formatDate, formatTime } from "@/lib/event-view";
import { listPeople } from "@/lib/guest-list";
import { whatsappUrl } from "@/lib/share";
import { todayFor } from "@/lib/time";
import { useB2 } from "./context";
import { GuestDemo } from "./demo";
import type { Panel } from "./nav";
import { ReadyLine } from "./ready-line";
import { eventEnded, eventLink } from "./sheets";

type Warning = "early" | "address" | "late" | "noReplies" | "readyWords" | "language";

// What looks wrong, from the event alone.
function warningsFor(d: Draft): Warning[] {
  const today = todayFor(d.timezone);
  const by = d.toggles.rsvp ? replyByOfDraft(d, today) : null;
  const list: [Warning, boolean][] = [
    ["early", !!d.startTime && Number(d.startTime.slice(0, 2)) < 7],
    ["address", !d.venueAddress.trim()],
    ["late", !!by && by < today],
    ["noReplies", !d.toggles.rsvp],
    ["readyWords", !d.wordsBy || d.wordsBy === "suggested"],
    ["language", d.languages.some((c) => c !== "en")],
  ];
  return list.filter(([, on]) => on).map(([w]) => w);
}

const KEY = "in2min2.sent.v1";
const stampOf = (d: Draft) => JSON.stringify([d.title, d.date, d.startTime, d.venueName, d.venueAddress, warningsFor(d)]);
function sentStamps(): Record<string, string> {
  try { return JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, string>; } catch { return {}; }
}

// Has this phone sent or copied this invitation?
export const wasSent = (d: Draft) => !!d.eventId && !!sentStamps()[d.eventId];

// Call when an invitation is sent or copied.
export function markSent(d: Draft) {
  if (!d.eventId) return;
  try { window.localStorage.setItem(KEY, JSON.stringify({ ...sentStamps(), [d.eventId]: stampOf(d) })); } catch { /* private mode: the box stays open */ }
}

// The same time, twelve hours later.
const later = (time: string) => `${String(Number(time.slice(0, 2)) + 12).padStart(2, "0")}${time.slice(2)}`;

// More people than the plan holds (guest list, stage 2): replies stop 10% over
// (0028). Shown even when the box is folded. It never blocks sending.
function TooMany() {
  const b = useB2();
  const limit = b.replies.usage?.guest_limit;
  if (limit == null) return null;
  const listed = Math.max(b.replies.listed, listPeople(b.d.guestList));
  const expected = b.d.expectedGuests ?? 0;
  const people = Math.max(listed, expected);
  if (people <= limit) return null;
  return (
    <Warn title={listed >= expected ? `Your list has ${people} people.` : `You expect about ${people} people.`}
      line={`Your plan holds ${limit} coming or maybe. Replies stop at ${Math.floor((limit * 11) / 10)}. You can still send; paying for more places opens in February 2027.`} />
  );
}

export function SendCheck({ ready }: { ready?: string }) {
  const b = useB2();
  const { d, now, update, say } = b;
  const [sent] = useState(() => (d.eventId ? sentStamps()[d.eventId] : undefined));
  const [opened, setOpened] = useState(false);
  const [demo, setDemo] = useState(false);
  const link = eventLink(d);

  // Not live yet, or the day has gone: there is nothing to check before sending.
  if (!link || eventEnded(d, now)) return <ReadyLine publish={!link} ready={ready} />;

  const stale = unpublishedChanges(d);
  if (!stale && !opened && sent === stampOf(d)) return <><TooMany /><ReadyLine ready={ready} check={() => setOpened(true)} /></>;

  const data = toViewData(d);
  const title = d.title.trim();
  const warn = warningsFor(d);
  const today = todayFor(d.timezone);
  const by = d.toggles.rsvp ? replyByOfDraft(d, today) : null;
  const map = directionsUrl(data);
  const where = [d.venueName.trim(), d.venueAddress.trim().replace(/\s*\n\s*/g, ", ")].filter(Boolean).join(", ");
  const langs = d.languages.filter((c) => c !== "en").map((c) => language(c)?.name).filter(Boolean).join(" and ");

  // Kept on top of where they are now, so Back (or Save and continue) returns here.
  const change = (panel: Panel) => b.go({ panel, sheet: null, fix: true });
  const changeChip = (panel: Panel, what: string) => (
    <button type="button" className="b2-chip b2-chip-sm" aria-label={`Change ${what}`} onClick={() => change(panel)}><Icon name="pen" className="" />Change</button>
  );
  function makeLater() {
    const start = later(d.startTime);
    update((x) => ({ ...x, startTime: later(x.startTime), endTime: x.endTime > x.startTime && Number(x.endTime.slice(0, 2)) < 12 ? later(x.endTime) : x.endTime }));
    say(`Changed to ${formatTime(start)}.`);
  }

  return (
    <>
      {stale && <ReadyLine />}
      <div className="b2-check">
        <div>
          <p className="b2-h3">Check before you send</p>
          <p className="b2-small">Read these as your guest would.</p>
        </div>

        <Fact icon="people" label="Name" value={title || "No name yet"}>{changeChip("people", "the name")}</Fact>
        <Fact icon="calendar" label="When"
          value={`${formatDate(d.date)}${d.startTime ? `, ${formatTime(d.startTime)}` : ""}${d.endTime ? ` to ${formatTime(d.endTime)}` : ""}`}>
          {changeChip("details", "the date and time")}
        </Fact>
        {warn.includes("early") && (
          <Warn title={`${formatTime(d.startTime)} is very early.`} line={`Did you mean ${formatTime(later(d.startTime))}?`}>
            <button type="button" className="b2-chip b2-chip-sm b2-chip-strong" onClick={makeLater}><Icon name="clock" className="" />Make it {formatTime(later(d.startTime))}</button>
          </Warn>
        )}
        <Fact icon="pin" label="Where" value={where || "No place yet"}>
          {map && <a className="b2-chip b2-chip-sm" href={map} target="_blank" rel="noreferrer"><Icon name="pin" className="" />Test map</a>}
          {changeChip("details", "the place")}
        </Fact>
        {warn.includes("address") && (
          <Warn title="The map only has the name." line="Add the street and postcode, so nobody goes to the wrong place.">
            <button type="button" className="b2-chip b2-chip-sm b2-chip-strong" onClick={() => change("details")}><Icon name="plus" className="" />Add it</button>
          </Warn>
        )}
        {d.toggles.rsvp && (
          <Fact icon="clock" label="Reply by" value={by ? formatDate(by) : "No date"}>{changeChip("details", "the reply-by date")}</Fact>
        )}
        <TooMany />
        {warn.includes("late") && <Warn title="The reply-by date has passed." line="Choose a later date if you still want replies." />}
        {warn.includes("noReplies") && (
          <Warn title="Guests can't reply." line="Replies are switched off.">
            <button type="button" className="b2-chip b2-chip-sm b2-chip-strong"
              onClick={() => { update((x) => ({ ...x, toggles: { ...x.toggles, rsvp: true } })); say("Replies switched on."); }}>
              <Icon name="check" className="" />Switch on
            </button>
          </Warn>
        )}
        {warn.includes("readyWords") && (
          <Warn title="These are still our ready-made words." line="Read them once, and make them yours if you like.">
            <button type="button" className="b2-chip b2-chip-sm" onClick={() => change("words")}><Icon name="eye" className="" />Read them</button>
          </Warn>
        )}
        {warn.includes("language") && (
          <Warn title={`Ask someone who reads ${langs} to check the words.`}>
            <button type="button" className="b2-chip b2-chip-sm" onClick={() => change("words")}><Icon name="eye" className="" />Read them</button>
          </Warn>
        )}

        <button type="button" className="b2-btn b2-primary b2-block" onClick={() => setDemo(true)}><Icon name="eye" className="" />Open it as your guest</button>
        {!d.isPrivate && (
          <>
            <a className="b2-btn b2-secondary b2-block" href={whatsappUrl(link, moments(d)[0].text)} target="_blank" rel="noreferrer">
              <Icon name="message" className="" />Send it to yourself first
            </a>
            <p className="b2-small b2-tip"><Icon name="info" className="" />In WhatsApp, pick your own name. If you try the Reply button, remove that reply in your Reply dashboard.</p>
          </>
        )}
        <p className="b2-small b2-tip"><Icon name="check" className="" />Spot a mistake later? Change it and update your page. The link stays the same.</p>
      </div>
      {demo && <GuestDemo data={data} title={title || "Your event"} now={now} onClose={() => setDemo(false)} />}
    </>
  );
}

function Fact({ icon, label, value, children }: { icon: IconName; label: string; value: string; children: ReactNode }) {
  return (
    <div className="b2-check-row">
      <Icon name={icon} className="" />
      <p><small>{label}</small><strong>{value}</strong></p>
      <span>{children}</span>
    </div>
  );
}

function Warn({ title, line, children }: { title: string; line?: string; children?: ReactNode }) {
  return (
    <div className="b2-check-row" data-warn="">
      <Icon name="alert" className="" />
      <p><strong>{title}</strong>{line && <small>{line}</small>}</p>
      {children && <span>{children}</span>}
    </div>
  );
}
