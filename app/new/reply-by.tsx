"use client";

// "Reply by": the date guests are asked to answer by, shown on the invitation
// card beside the Reply button and above the reply buttons on the page (owner,
// 1 Dec 2026). Quick choices counted back from the event ("2 weeks before"),
// an exact date from the calendar, or none. Used in When and where (the
// natural place, right under the date) and in Settings. lib/reply-by.ts holds
// the rules; nothing is stored beyond the draft's rsvpBy / rsvpDays.

import { Icon } from "@/components/icons";
import { addDays, utcToZoned } from "@/lib/time";
import { REPLY_BY_CHOICES, daysBetween, replyByIsAuto, replyByOf } from "@/lib/reply-by";
import { eventType } from "@/lib/catalog";
import { formatDate } from "@/lib/event-view";
import { useB2 } from "./context";
import type { IconName } from "@/components/icons";
import { Chips } from "./ui";

type Key = `d${number}` | "date" | "none";

export function ReplyBy() {
  const { d, update } = useB2();
  const sensitive = eventType(d.eventType)?.sensitive ?? false;
  const today = utcToZoned(new Date().toISOString(), d.timezone).date;
  const src = { date: d.date, rsvpBy: d.rsvpBy, rsvpDays: d.rsvpDays, sensitive };
  const by = replyByOf(src, today);

  if (!d.date) return <p className="b2-small b2-tip"><Icon name="calendar" className="" />Choose the day of your event first, and then you can set a reply-by date.</p>;

  // Only the choices that still leave time (the date is today or later).
  const choices = REPLY_BY_CHOICES.filter((c) => addDays(d.date, -c.days) >= today);
  const gap = by ? daysBetween(by, d.date) : null;
  const value: Key | null = by === null ? "none"
    : (typeof d.rsvpDays === "number" || replyByIsAuto(src)) && gap !== null && choices.some((c) => c.days === gap) ? (`d${gap}` as Key)
    : "date";

  const set = (k: Key | null) => {
    if (!k) return;
    if (k === "none") update((x) => ({ ...x, rsvpBy: "", rsvpDays: undefined }));
    else if (k === "date") update((x) => ({ ...x, rsvpBy: by && by >= today ? by : addDays(x.date, -Math.min(7, Math.max(0, daysBetween(today, x.date)))), rsvpDays: undefined }));
    else update((x) => ({ ...x, rsvpBy: undefined, rsvpDays: Number(k.slice(1)) }));
  };

  const options: { key: Key; label: string; icon: IconName }[] = [
    ...choices.map((c) => ({ key: `d${c.days}` as Key, label: c.label, icon: "calendar" as IconName })),
    { key: "date", label: "Pick a date", icon: "pen" },
    { key: "none", label: "No date", icon: "close" },
  ];
  const lateNote = replyByIsAuto(src) && by === null && !sensitive;

  return (
    <div className="b2-field">
      <Chips label="Reply by" small value={value} options={options} onChange={set} />
      {value === "date" && (
        <input className="b2-input b2-input-sm" type="date" aria-label="Reply by date" min={today} max={d.date} value={by ?? ""}
          onChange={(e) => update((x) => ({ ...x, rsvpBy: e.target.value || "", rsvpDays: undefined }))} />
      )}
      {by && by < today && <p className="b2-small b2-tip"><Icon name="alert" className="" />That date has passed. Guests still see it, with a note asking them to check with you before they reply. Choose a later date if you still want replies.</p>}
      {by && by >= today && (
        <p className="b2-small b2-tip"><Icon name="eye" className="" />Guests see: <strong style={{ color: "var(--b2-text)" }}>Please {sensitive ? "let the family know" : "reply"} by {formatDate(by, false)}</strong>, on the invitation card and beside the reply buttons. Anyone who says Maybe is asked for a firm answer by then.</p>
      )}
      {!by && !lateNote && <p className="b2-small b2-tip"><Icon name="calendar" className="" />Guests are not given a date. Choose one so replies come in on time.</p>}
      {lateNote && <p className="b2-small b2-tip"><Icon name="clock" className="" />Your event is very soon, so no reply-by date is set. You can still choose one.</p>}
    </div>
  );
}
