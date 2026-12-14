// Guests' replies as plain data and sums: no database, no screen. Used by the
// builder (app/builder/replies.tsx loads them), the Reply dashboard
// (app/new/dashboard.tsx) and the website's picture of it, so all three always
// count the same way.

import { FOOD_NEEDS, foodLabel, foodNeedsOf, type FoodNeed } from "@/lib/catalog";

export type Reply = {
  id: string; full_name: string; party_size: number; rsvp_status: "invited" | "attending" | "maybe" | "declined" | "waitlist";
  rsvp_at: string | null; rsvp_note: string | null; created_at: string;
  guest_metadata?: { food?: unknown; gift?: unknown } | null;   // food needs (0014) and the gift note (0022) from the reply form
  team_name?: string | null;   // the group, on a reply that came through a group link (0029)
  source?: string;
  invited_at?: string | null;          // when the host first sent this invitation
  last_contacted_at?: string | null;   // when the host last reminded them (guest list stage 3)
  invite_token: string;   // this guest's own link (every reply gets one, 0001); used to send them a personal thank-you afterwards (owner, 30 Nov 2026)
};
export type Usage = { people: number; attending: number; guest_limit: number | null; level: string; venue_capacity: number | null; capacity_left: number | null; hosting_until?: string | null };

// A group link's own row is never "still to reply"; a reply through it is
// shown as "Prakash Gurung from Reading Samaj" (owner, 14 Dec 2026).
export const isGroupLink = (r: Reply) => (r.guest_metadata as { group_link?: unknown } | null | undefined)?.group_link === true;
export const replyName = (r: Reply) => (r.source === "rsvp_form" && r.team_name ? `${r.full_name} from ${r.team_name}` : r.full_name);

export function totals(rows: Reply[]) {
  const sum = (st: Reply["rsvp_status"]) => rows.filter((r) => r.rsvp_status === st).reduce((n, r) => n + r.party_size, 0);
  const count = (st: Reply["rsvp_status"]) => rows.filter((r) => r.rsvp_status === st).length;
  return { coming: sum("attending"), maybe: sum("maybe"), cant: count("declined"), gift: rows.filter(hasGift).length, waiting: sum("waitlist"), replies: rows.filter((r) => r.rsvp_status !== "invited").length };
}

// "I can't come, but I'm sending a gift" (0022): only a declined reply carries it. A note, never money.
export const hasGift = (r: Reply) => r.rsvp_status === "declined" && r.guest_metadata?.gift === true;

// Food needs (0014): each reply's, and how many replies (not declined) ticked
// each, for the caterer.
export function foodOf(r: Reply): FoodNeed[] {
  return r.rsvp_status === "declined" ? [] : foodNeedsOf(r.guest_metadata?.food);
}
export function foodTotals(rows: Reply[]): { key: FoodNeed; label: string; icon: string; n: number }[] {
  return FOOD_NEEDS.map((f) => ({ ...f, n: rows.filter((r) => foodOf(r).includes(f.key)).length })).filter((f) => f.n > 0);
}
export const foodIcon = (k: FoodNeed) => FOOD_NEEDS.find((f) => f.key === k)?.icon ?? "";
// An allergy is a safety matter for the caterer, so it stands out from a choice.
export const isAllergy = (k: FoodNeed) => k === "nut_allergy";

// Filters for the host's list (24 Nov 2026): by answer, only those who left a
// comment, only those with a food need, or one food need ("need:nut_allergy").
export type ReplyFilter = "all" | Exclude<Reply["rsvp_status"], "invited"> | "comment" | "food" | "gift" | `need:${FoodNeed}`;
export const hasComment = (r: Reply) => !!r.rsvp_note?.trim();
export function matchesFilter(r: Reply, f: ReplyFilter): boolean {
  if (f === "all") return true;
  if (f === "comment") return hasComment(r);
  if (f === "food") return foodOf(r).length > 0;
  if (f === "gift") return hasGift(r);
  if (f.startsWith("need:")) return foodOf(r).includes(f.slice(5) as FoodNeed);
  return r.rsvp_status === f;
}
// How many replies each filter would show, so the screen offers only those
// that show something.
export function filterCounts(rows: Reply[]): Record<"all" | "attending" | "maybe" | "declined" | "waitlist" | "comment" | "food" | "gift", number> {
  const n = (f: ReplyFilter) => rows.filter((r) => matchesFilter(r, f)).length;
  return { all: rows.length, attending: n("attending"), maybe: n("maybe"), declined: n("declined"), waitlist: n("waitlist"), comment: n("comment"), food: n("food"), gift: n("gift") };
}

// One line per reply for "Copy the list", and the summary above it.
const LIST_LABEL: Record<Reply["rsvp_status"], string> = { attending: "Coming", maybe: "Maybe", declined: "Can't come", waitlist: "Waiting list", invited: "Not replied" };
export function listLine(r: Reply): string {
  const food = foodOf(r);
  return `${replyName(r)} · ${LIST_LABEL[r.rsvp_status]}${r.rsvp_status === "declined" ? (hasGift(r) ? " · gift sent" : "") : ` · ${r.party_size}`}`
    + `${food.length ? ` · ${food.map(foodLabel).join(", ")}` : ""}${r.rsvp_note ? ` · "${r.rsvp_note}"` : ""}`;
}
export function foodSummary(rows: Reply[]): string {
  const f = foodTotals(rows);
  return f.length ? `\nFood needs (replies): ${f.map((x) => `${x.label} ${x.n}`).join(", ")}.` : "";
}
// The planning number (owner, 9 Dec 2026): everyone coming, plus about half of
// those who said Maybe, so a host knows how many to cater and seat for.
// RECOMMENDED, easy to change: the share.
export const MAYBE_SHARE = 0.5;
export function planning(t: { coming: number; maybe: number }): { maybeIn: number; total: number } {
  const maybeIn = Math.round(t.maybe * MAYBE_SHARE);
  return { maybeIn, total: t.coming + maybeIn };
}
// "Share with caterer": a short message the host pastes into WhatsApp or email.
// Food needs are counted in replies (a reply may cover a party).
export function caterMessage(title: string, dateText: string, rows: Reply[], u?: { venue_capacity: number | null } | null): string {
  const t = totals(rows);
  const p = planning(t);
  const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;
  const lines = [`Hello! Numbers so far for ${title}${dateText ? ` on ${dateText}` : ""}.`];
  lines.push(t.maybe > 0
    ? `Please plan for about ${people(p.total)}: ${t.coming} confirmed, plus about ${p.maybeIn} of the ${t.maybe} who said maybe.`
    : `Please plan for ${people(t.coming)}. All are confirmed.`);
  if (t.waiting > 0) lines.push(`${people(t.waiting)} more on a waiting list.`);
  if (u?.venue_capacity != null) lines.push(`The venue holds ${u.venue_capacity}.`);
  const f = foodTotals(rows);
  if (f.length) {
    lines.push(`Food needs (number of replies, each may cover more than one person): ${f.map((x) => `${x.label} ${x.n}`).join(", ")}.`);
    if (f.some((x) => isAllergy(x.key))) lines.push("Please take extra care with the nut allergy.");
  }
  lines.push("These numbers can still change, and I will send an update.");
  return lines.join("\n");
}
// Each reply's number (owner, 22 Nov 2026): No. 1 is the first that came in,
// so the numbers stay put as new ones arrive. `rows` are newest first.
export const replyNo = (rows: Reply[], i: number) => rows.length - i;
// "Copy the list": the numbers, then one numbered line per reply, oldest
// first, with the same numbers as on the screen.
export function copyText(title: string, rows: Reply[], u?: { venue_capacity: number | null; capacity_left: number | null } | null): string {
  const t = totals(rows);
  const head = `${title}: ${t.replies} ${t.replies === 1 ? "reply" : "replies"}. ${t.coming} people coming, ${t.maybe} maybe, ${t.cant} can't come${t.gift ? ` (${t.gift} sending a gift)` : ""}`
    + `${t.waiting ? `, ${t.waiting} on the waiting list` : ""}.`;
  const venue = u?.venue_capacity != null ? `\nPlaces left at the venue: ${Math.max(0, u.capacity_left ?? 0)} of ${u.venue_capacity}.` : "";
  const list = [...rows].reverse().map((r, i) => `${i + 1}. ${listLine(r)}`).join("\n");
  return `${head}${venue}${foodSummary(rows)}\n\n${list}`;
}
