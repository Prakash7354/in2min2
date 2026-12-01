// The date guests are asked to reply by (owner, 1 Dec 2026: on every
// invitation card, with quick choices like "2 weeks before" in the builder).
//
// The host can leave it alone (it is worked out from how far away the event
// is), pick "N days before" (it then follows the event if its date moves), pick
// an exact date, or choose no date. Stored in feature_toggles.settings as
// rsvp_by (the date, the only thing guests' pages read) and rsvp_days (the
// "days before" choice, so a reopened draft keeps following the event's date).
// No database change: settings is free-form.
//
// RECOMMENDED, easy to change: the quick choices and the automatic rule below.

import { addDays } from "@/lib/time";

export const REPLY_BY_CHOICES: { days: number; label: string }[] = [
  { days: 3, label: "3 days before" },
  { days: 5, label: "5 days before" },
  { days: 7, label: "1 week before" },
  { days: 14, label: "2 weeks before" },
  { days: 21, label: "3 weeks before" },
  { days: 28, label: "1 month before" },
];

// Without a choice: the longest of these that still leaves guests at least
// MIN_REPLY_DAYS to answer. Closer than that, no date is set.
const AUTO_DAYS = [14, 7, 5, 3];
const MIN_REPLY_DAYS = 4;

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function daysBetween(from: string, to: string): number {
  const f = from.split("-").map(Number);
  const t = to.split("-").map(Number);
  return Math.round((Date.UTC(t[0], t[1] - 1, t[2]) - Date.UTC(f[0], f[1] - 1, f[2])) / 86_400_000);
}

export type ReplyBySource = {
  date: string;          // the event's date, YYYY-MM-DD
  rsvpBy?: string;       // an exact date, or "" = none chosen
  rsvpDays?: number;     // N days before the event
  sensitive?: boolean;   // memorials: no automatic date
};

// True when nothing was chosen, so the date is worked out.
export function replyByIsAuto(o: ReplyBySource): boolean {
  return !(typeof o.rsvpDays === "number" && o.rsvpDays > 0) && o.rsvpBy === undefined;
}

// The reply-by date to show and publish, or null for none. `today` is a
// YYYY-MM-DD on the event's own clock.
export function replyByOf(o: ReplyBySource, today: string): string | null {
  if (!ISO.test(o.date)) return null;
  let by: string | null = null;
  if (typeof o.rsvpDays === "number" && o.rsvpDays > 0) by = addDays(o.date, -Math.floor(o.rsvpDays));
  else if (o.rsvpBy !== undefined) by = ISO.test(o.rsvpBy) ? o.rsvpBy : null;
  else if (!o.sensitive) {
    const away = daysBetween(today, o.date);
    const gap = AUTO_DAYS.find((g) => away - g >= MIN_REPLY_DAYS);
    by = gap ? addDays(o.date, -gap) : null;
  }
  // Never after the event itself.
  return by && by <= o.date ? by : null;
}

const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "Sat 12 Dec" (with the year when it isn't the current one), worked out from
// the calendar date itself so no time zone can move it a day.
export function shortDate(date: string, currentYear?: number): string {
  if (!ISO.test(date)) return "";
  const [y, m, d] = date.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${SHORT_DAYS[dow]} ${d} ${SHORT_MONTHS[m - 1]}${currentYear && y !== currentYear ? ` ${y}` : ""}`;
}

// The lines on the invitation card and the reply section. The date stays after
// it has passed (owner, 1 Dec 2026), so a late opener knows the host planned
// for it; a note then asks them to check with the host before replying.
// Memorials ask the family's way: "let the family know".
export function replyByLine(by: string | null | undefined, today: string, sensitive: boolean): { text: string; note: string | null } | null {
  if (!by || !ISO.test(by) || !ISO.test(today)) return null;
  const when = shortDate(by, Number(today.slice(0, 4)));
  const text = sensitive ? `Please let the family know by ${when}` : `Please reply by ${when}`;
  return { text, note: by < today ? `That date has passed. Please check with ${sensitive ? "the family" : "the host"} before you reply.` : null };
}
