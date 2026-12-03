// Checks worker/tidy.js against a pretend bucket (no network): node scripts/dev/tidy-check.mjs
import assert from "node:assert/strict";
import { tidy, tidyLine } from "../../worker/tidy.js";

const NOW = Date.parse("2027-06-01T12:00:00Z"), D = 86_400_000;
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const iso = (ms) => new Date(ms).toISOString();
const files = new Map();
const add = (n, count, age) => { for (let i = 0; i < count; i++) files.set(`${id(n)}/p/${i}.jpg`, { size: 1000, uploaded: iso(NOW - age) }); };
add(1, 3, 40 * D);   // deleted event, old files        -> orphan
add(2, 2, 3_600_000); // deleted event, upload an hour ago -> left alone
add(3, 4, 99 * D);   // live event                       -> left alone
add(4, 5, 99 * D);   // closed 45 days ago               -> expired
add(5, 2, 99 * D);   // closed 45 days ago, keep for next year -> left alone
add(6, 1, 99 * D);   // closed 10 days ago               -> inside the 30 days
files.set("notes/readme.txt", { size: 5, uploaded: iso(NOW - 99 * D) });   // not an event folder
const bucket = {
  async list({ prefix = "", delimiter, limit = 1000 }) {
    const all = [...files].filter(([k]) => k.startsWith(prefix));
    if (delimiter) return { objects: [], delimitedPrefixes: [...new Set(all.filter(([k]) => k.includes("/")).map(([k]) => k.split("/")[0] + "/"))], truncated: false };
    return { objects: all.slice(0, limit).map(([key, v]) => ({ key, ...v })), truncated: false };
  },
  async delete(keys) { for (const k of [].concat(keys)) files.delete(k); },
};
const ev = (n, o) => [id(n), { hosting_until: iso(NOW + 30 * D), closed_at: null, keep_for_next_year: false, ...o }];
const events = new Map([
  ev(3, {}),
  ev(4, { closed_at: iso(NOW - 45 * D) }),
  ev(5, { closed_at: iso(NOW - 45 * D), keep_for_next_year: true }),
  ev(6, { closed_at: iso(NOW - 10 * D) }),
]);

let r = await tidy(bucket, events, NOW, "dry");
assert.equal(files.size, 3 + 2 + 4 + 5 + 2 + 1 + 1, "dry run deletes nothing");
assert.deepEqual([r.orphans.folders, r.orphans.files, r.expired.folders, r.expired.files], [1, 3, 1, 5]);
console.log(tidyLine(r));

r = await tidy(bucket, events, NOW, "orphans");
assert.equal(r.orphans.deleted, 3); assert.equal(r.expired.deleted, 0);
assert.ok(!files.has(`${id(1)}/p/0.jpg`) && files.has(`${id(2)}/p/0.jpg`) && files.has(`${id(4)}/p/0.jpg`));
console.log(tidyLine(r));

r = await tidy(bucket, events, NOW, "all");
assert.equal(r.expired.deleted, 5);
assert.ok(!files.has(`${id(4)}/p/0.jpg`) && files.has(`${id(3)}/p/0.jpg`) && files.has(`${id(5)}/p/0.jpg`) && files.has(`${id(6)}/p/0.jpg`) && files.has("notes/readme.txt"));
console.log(tidyLine(r));
console.log("tidy: all checks passed");
