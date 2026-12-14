// Automatic deletion (owner, 14 December 2026; docs/PLAN-deletion.md), run once
// a day by worker/main.js:
//   1. data_cleanup() (0027) finds events whose page closed more than 30 days
//      ago, and contact messages older than 12 months, and deletes them when told.
//   2. Main and preview photos (Supabase Storage, "event-media") sit under a
//      folder named after their event: folders with no event are removed. This
//      covers events a host deleted themselves. Guests' photos in R2 are cleared
//      by worker/tidy.js ("orphans") in the same way.
//
// DELETE_DATA (wrangler.jsonc vars): "dry" (the default) counts and tells the
// owner, deletes nothing; "on" deletes; "off" does nothing.

const DAY = 86_400_000;
const BUCKET = "event-media";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const EVENTS_A_NIGHT = 20;
const FOLDERS_A_NIGHT = 10;   // two calls each: well inside a Worker's limit

export const cleanupMode = (v) => (v === "on" ? "on" : v === "off" ? "off" : "dry");

export async function dataCleanup({ url, headers, apply, nowMs, fetcher = fetch }) {
  const post = (path, body, method = "POST") =>
    fetcher(`${url}${path}`, { method, headers: { ...headers, "content-type": "application/json" }, body: JSON.stringify(body) });

  // Succeeds only with the server's secret key, so what follows really sees every event.
  const r = await post("/rest/v1/rpc/data_cleanup", { p_apply: apply, p_limit: EVENTS_A_NIGHT });
  if (!r.ok) return { failed: `Data clean-up FAILED: the database said ${r.status}.${r.status === 404 ? " Has supabase/migrations/0027_data_cleanup.sql been run?" : ""}` };
  const db = await r.json();

  const media = await sweepMedia({ url, headers, post, apply, nowMs, fetcher });
  if (media.failed) return media;
  return { apply, ...db, media };
}

async function sweepMedia({ url, headers, post, apply, nowMs, fetcher }) {
  const fail = (what, status) => ({ failed: `Data clean-up FAILED: ${what} (${status}).` });
  const list = async (prefix, offset = 0) => {
    const r = await post(`/storage/v1/object/list/${BUCKET}`, { prefix, limit: 1000, offset });
    return r.ok ? { rows: await r.json() } : { status: r.status };
  };

  const folders = [];
  for (let offset = 0; offset < 10_000; offset += 1000) {
    const l = await list("", offset);
    if (!l.rows) return fail("listing the stored photos", l.status);
    folders.push(...l.rows.filter((o) => o.id === null && UUID.test(o.name)).map((o) => o.name));
    if (l.rows.length < 1000) break;
  }

  // Read the events AFTER the folders, so a brand-new event is never seen as missing.
  const events = new Set();
  for (let from = 0; ; from += 1000) {
    const r = await fetcher(`${url}/rest/v1/events?select=id&order=id&limit=1000&offset=${from}`, { headers });
    if (!r.ok) return fail("listing events", r.status);
    const rows = await r.json();
    for (const e of rows) events.add(e.id);
    if (rows.length < 1000) break;
  }

  const orphans = folders.filter((id) => !events.has(id));
  const out = { folders: 0, files: 0, deleted: 0, more: Math.max(0, orphans.length - FOLDERS_A_NIGHT) };
  for (const id of orphans.slice(0, FOLDERS_A_NIGHT)) {
    const l = await list(id);
    if (!l.rows) return fail("listing a folder", l.status);
    const files = l.rows.filter((o) => o.id !== null);
    if (!files.length || files.some((o) => !(nowMs - Date.parse(o.created_at) >= DAY))) continue;
    out.folders++;
    out.files += files.length;
    if (!apply) continue;
    const d = await post(`/storage/v1/object/${BUCKET}`, { prefixes: files.map((o) => `${id}/${o.name}`) }, "DELETE");
    if (!d.ok) return fail("deleting photos", d.status);
    out.deleted += files.length;
  }
  return out;
}

const s = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const date = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

// The owner's email. No names: kinds, dates and counts only.
export function cleanupLine(r) {
  const nothing = !r.due && !r.enquiries && !r.media.files && !r.lists;
  if (nothing) return r.apply ? null : "Data clean-up is in practice mode and working: nothing is due for deletion yet.";
  const parts = [];
  if (r.due) {
    const list = r.events.map((e) => `- ${e.type}, closed ${date(e.ended)}: ${s(e.replies, "reply").replace("replys", "replies")}, ${s(e.photos, "photo")}`).join("\n");
    parts.push(`${s(r.due, "event")} closed more than 30 days ago:\n${list}${r.due > r.events.length ? `\n- and ${r.due - r.events.length} more, on later nights` : ""}`);
  }
  if (r.enquiries) parts.push(`${s(r.enquiries, "contact message")} older than 12 months.`);
  if (r.lists) parts.push(`${s(r.lists, "guest list")} not used or changed for 12 months.`);
  if (r.media.files) parts.push(`${s(r.media.files, "main or preview photo")} left by deleted events.`);
  const head = r.apply ? "Data clean-up: these have been deleted for good." : "Data clean-up, practice run (nothing deleted). These would go:";
  const foot = r.apply ? "Guests' photos from those events are cleared the next night." : "When this looks right, tell Claude Code to switch deletion on.";
  return `${head}\n\n${parts.join("\n\n")}\n\n${foot}`;
}
