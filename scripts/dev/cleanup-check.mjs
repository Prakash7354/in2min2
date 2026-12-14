// Checks worker/cleanup.js against a pretend database and photo store:
//   node scripts/dev/cleanup-check.mjs
import assert from "node:assert/strict";
import { cleanupLine, cleanupMode, dataCleanup } from "../../worker/cleanup.js";

const D = 86_400_000, NOW = Date.parse("2027-03-01T04:07:00Z"), iso = (ms) => new Date(ms).toISOString();
const id = (n) => `00000000-0000-0000-0000-00000000000${n}`;
const file = (name, age) => ({ id: name, name, created_at: iso(NOW - age) });

function fake({ rpcStatus = 200, due = 0, enquiries = 0 } = {}) {
  const calls = [];
  const folders = { [id(1)]: [file("cover-aaaaaa.jpg", 9 * D), file("share-aaaaaa.jpg", 9 * D)], [id(2)]: [file("cover-bbbbbb.jpg", 9 * D)], [id(3)]: [file("cover-cccccc.jpg", 1000)] };
  const fetcher = async (url, o = {}) => {
    const body = o.body ? JSON.parse(o.body) : null;
    calls.push({ url, method: o.method ?? "GET", body });
    const json = (v, status = 200) => new Response(JSON.stringify(v), { status });
    if (url.includes("/rpc/data_cleanup")) return json({ due, events: due ? [{ id: id(9), type: "birthday", ended: iso(NOW - 40 * D), replies: 1, photos: 4 }] : [], deleted: body.p_apply ? due : 0, enquiries, enquiries_deleted: 0 }, rpcStatus);
    if (url.includes("/object/list/")) return json(body.prefix ? folders[body.prefix] : Object.keys(folders).map((name) => ({ id: null, name })));
    if (url.includes("/rest/v1/events")) return json([{ id: id(2) }]);
    return json([]);
  };
  return { calls, fetcher };
}
const run = (f, apply) => dataCleanup({ url: "http://x", headers: {}, apply, nowMs: NOW, fetcher: f.fetcher });
const deletes = (f) => f.calls.filter((c) => c.method === "DELETE");

assert.deepEqual([cleanupMode(undefined), cleanupMode("yes"), cleanupMode("on"), cleanupMode("off")], ["dry", "dry", "on", "off"]);

let f = fake({ due: 1, enquiries: 2 });
let r = await run(f, false);
assert.equal(deletes(f).length, 0, "practice deletes nothing");
assert.equal(f.calls[0].body.p_apply, false);
assert.deepEqual([r.media.folders, r.media.files, r.media.deleted], [1, 2, 0], "one orphan; the event that exists and the fresh upload stay");
console.log(cleanupLine(r), "\n");

f = fake();
r = await run(f, true);
assert.equal(f.calls[0].body.p_apply, true);
assert.deepEqual(deletes(f).map((c) => c.body.prefixes), [[`${id(1)}/cover-aaaaaa.jpg`, `${id(1)}/share-aaaaaa.jpg`]]);

f = fake({ rpcStatus: 404 });
r = await run(f, true);
assert.match(r.failed, /0027/);
assert.equal(f.calls.length, 1, "nothing else is touched when the database can't answer");

const quiet = { due: 0, enquiries: 0, events: [], media: { files: 0 } };
assert.match(cleanupLine({ ...quiet, apply: false }), /nothing is due/);
assert.equal(cleanupLine({ ...quiet, apply: true }), null);
console.log("clean-up checks passed");
