// Photo clean-up (owner, 3 Dec 2026): guests' files in the R2 bucket
// in2min2-photos all sit under a folder named after their event's id, so a
// folder with no event behind it (the host deleted the event) or whose page
// closed more than 30 days ago (privacy page: "deleted 30 days after the page
// closes") can go. Run once a day by worker/main.js.
//
// TIDY_PHOTOS (wrangler.jsonc vars) chooses what happens:
//   "dry" (the default): count only, delete nothing, tell the owner.
//   "orphans": delete folders of events that no longer exist (24 h grace, for
//              uploads still arriving).
//   "all":     also delete files of events 30 days past their close. Switch on
//              only once hosts get their warning email and can download.
// An event with keep_for_next_year on is never touched.

export const GRACE_DAYS = 30;
const DAY = 86_400_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const MAX_FOLDERS = 200;   // per night, so one run stays short

// When the page stopped being online: the host's early close, if sooner than the plan's end.
export function pageEnded(e) {
  const plan = e.hosting_until ? Date.parse(e.hosting_until) : null;
  const early = e.closed_at ? Date.parse(e.closed_at) : null;
  if (early !== null && (plan === null || early < plan)) return early;
  return plan;
}

// Which folders are leftovers, and which belong to events past the grace.
export function classify(folders, events, nowMs) {
  const orphans = [], expired = [];
  for (const id of folders) {
    if (!UUID.test(id)) continue;
    const e = events.get(id);
    if (!e) { orphans.push(id); continue; }
    if (e.keep_for_next_year) continue;
    const ended = pageEnded(e);
    if (ended !== null && nowMs >= ended + GRACE_DAYS * DAY) expired.push(id);
  }
  return { orphans, expired };
}

// Counts a folder's files; deletes them when `live`. `fresh`: skip the folder if
// anything in it is newer than 24 hours.
async function sweep(bucket, id, nowMs, { live, fresh }) {
  let files = 0, bytes = 0, newest = 0, cursor;
  const keys = [];
  for (let page = 0; page < 20; page++) {
    const l = await bucket.list({ prefix: `${id}/`, limit: 1000, cursor });
    for (const o of l.objects) {
      files++; bytes += o.size; keys.push(o.key);
      newest = Math.max(newest, new Date(o.uploaded).getTime());
    }
    if (!l.truncated) break;
    cursor = l.cursor;
  }
  if (fresh && nowMs - newest < DAY) return { files: 0, bytes: 0, deleted: 0, skipped: true };
  let deleted = 0;
  if (live) {
    for (let i = 0; i < keys.length; i += 1000) {
      const chunk = keys.slice(i, i + 1000);
      await bucket.delete(chunk);
      deleted += chunk.length;
    }
  }
  return { files, bytes, deleted, skipped: false };
}

// events: Map of id -> { hosting_until, closed_at, keep_for_next_year }.
export async function tidy(bucket, events, nowMs, mode) {
  const folders = [];
  let cursor;
  do {
    const l = await bucket.list({ delimiter: "/", cursor, limit: 1000 });
    for (const p of l.delimitedPrefixes ?? []) folders.push(p.slice(0, -1));
    cursor = l.truncated ? l.cursor : undefined;
  } while (cursor);

  const { orphans, expired } = classify(folders, events, nowMs);
  const out = { mode, orphans: { folders: 0, files: 0, bytes: 0, deleted: 0 }, expired: { folders: 0, files: 0, bytes: 0, deleted: 0 }, more: 0 };
  for (const [name, list, live, fresh] of [
    ["orphans", orphans, mode === "orphans" || mode === "all", true],
    ["expired", expired, mode === "all", false],
  ]) {
    for (const id of list.slice(0, MAX_FOLDERS)) {
      const r = await sweep(bucket, id, nowMs, { live, fresh });
      if (r.skipped || !r.files) continue;
      const t = out[name];
      t.folders++; t.files += r.files; t.bytes += r.bytes; t.deleted += r.deleted;
    }
    out.more += Math.max(0, list.length - MAX_FOLDERS);
  }
  return out;
}

const mb = (n) => (n < 1_048_576 ? `${Math.round(n / 1024)} KB` : `${(n / 1_048_576).toFixed(1)} MB`);

// The line for the owner's email; null when there is nothing to say.
export function tidyLine(r) {
  const { orphans: o, expired: x } = r;
  if (!o.files && !x.files) return null;
  const parts = [];
  if (o.files) parts.push(`${o.folders} deleted event${o.folders === 1 ? "" : "s"} left ${o.files} files (${mb(o.bytes)})`);
  if (x.files) parts.push(`${x.folders} event${x.folders === 1 ? "" : "s"} more than ${GRACE_DAYS} days past closing hold ${x.files} files (${mb(x.bytes)})`);
  const said = parts.join("; ");
  if (r.mode === "dry") return `Photo clean-up, practice run (nothing deleted): ${said}. When this looks right, set TIDY_PHOTOS in wrangler.jsonc to "orphans" (deleted events only) or "all".`;
  const gone = o.deleted + x.deleted;
  return `Photo clean-up (${r.mode}): ${said}. Deleted ${gone} files.${r.mode === "orphans" && x.files ? " The past-closing ones are left until TIDY_PHOTOS is \"all\"." : ""}${r.more ? ` ${r.more} more folders wait for tomorrow.` : ""}`;
}
