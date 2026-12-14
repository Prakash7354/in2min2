// Prints the two host emails and what is due, for reading before they go to anyone:
//   node scripts/dev/notice-preview.mjs
import { compose, dueNotices } from "../../worker/notices.js";

const now = Date.parse("2027-02-01T10:00:00Z"), D = 86_400_000, iso = (ms) => new Date(ms).toISOString();
const base = { status: "published", is_demo: false, closed_at: null, keep_for_next_year: false, timezone: "Europe/London", live_email_at: iso(now - 30 * D), end_email_at: null };
const events = [
  { ...base, id: "new", title: "Sita's 50th Birthday", short_code: "x9k2b", published_at: iso(now - D), hosting_until: iso(now + 90 * D), live_email_at: null },
  { ...base, id: "ending", title: "Meenu & Jose", short_code: "w3dd1", published_at: iso(now - 150 * D), hosting_until: iso(now + 10 * D) },
  { ...base, id: "far", title: "Far off", published_at: iso(now - 20 * D), hosting_until: iso(now + 160 * D) },
  { ...base, id: "free-short", title: "Free 14 days", published_at: iso(now - 12 * D), hosting_until: iso(now + 2 * D) },
  { ...base, id: "free-early", title: "Free 14 days, just made", published_at: iso(now - 5 * D), hosting_until: iso(now + 9 * D) },
  { ...base, id: "sent", title: "Already told", published_at: iso(now - 150 * D), hosting_until: iso(now + 5 * D), end_email_at: iso(now - D) },
  { ...base, id: "closed", title: "Closed early", published_at: iso(now - 150 * D), hosting_until: iso(now + 5 * D), closed_at: iso(now - D) },
  { ...base, id: "demo", title: "Demo", published_at: iso(now - 150 * D), hosting_until: iso(now + 5 * D), is_demo: true },
  { ...base, id: "kept", title: "Kept for next year", published_at: iso(now - 150 * D), hosting_until: iso(now + 5 * D), keep_for_next_year: true },
  { ...base, id: "over", title: "Already ended", published_at: iso(now - 150 * D), hosting_until: iso(now - D) },
];
const due = dueNotices(events, now).map((d) => `${d.event.id}:${d.kind}`);
console.log("due:", due.join(", "));
const want = ["new:live", "ending:end", "free-short:end", "kept:end"];
if (JSON.stringify(due) !== JSON.stringify(want)) { console.error("expected", want.join(", ")); process.exit(1); }
for (const d of dueNotices(events, now).slice(0, 2)) { const m = compose(d.kind, d.event, now); console.log(`\n--- ${m.subject} ---\n${m.text}`); }
const secret = compose("live", { ...events[0], is_private: true }, now);
if (secret.text.includes("/e/x9k2b")) { console.error("a private event's email must not carry the general link"); process.exit(1); }
console.log(`\n--- PRIVATE: ${secret.subject} ---\n${secret.text}`);
