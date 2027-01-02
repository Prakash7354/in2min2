// The Worker's front door (wrangler.jsonc "main"): the Next.js app that
// OpenNext builds into .open-next/worker.js, plus a job Cloudflare runs at
// 7 minutes past every hour (CONCEPT 21; owner: "safety first", 19 Nov 2026).
//
// Every hour:
//   - asks the database a simple question. This keeps the free Supabase
//     project from pausing, and emails the owner if it stops answering;
//   - notes any errors (lib/ops.ts) and new enquiries from /contact. These go into
//     one email a day (from 08:00 UTC, only on days with something to say). Only the
//     database not answering, a failed backup or 10+ errors in an hour email at once.
// Every night (the 02:07 UTC run, or the next hour's if that one fails):
//   - saves a copy of every table (0012 backup_snapshot) and of the sign-in
//     accounts to the private R2 bucket in2min2-backups (EU), as
//     db/YYYY-MM-DD.json and auth/YYYY-MM-DD.json, and deletes copies older
//     than 30 days. R2 encrypts everything it stores.
//   - tidies the guests' photo bucket (worker/tidy.js): files of deleted events
//     and of events 30 days past closing. Practice run (counts only) until
//     TIDY_PHOTOS in wrangler.jsonc says otherwise.
//   - emails hosts about their page (worker/notices.js): "your page is live,
//     online until [date]" and, a little before the end, "ends on [date]; save
//     your photos". NOTICE_EMAILS in wrangler.jsonc: "test" (the default) sends
//     them to the owner only, "on" to the hosts, "off" sends nothing. Needs the
//     secrets SUPABASE_SECRET_KEY and RESEND_API_KEY.
//   - tells Bing (IndexNow, worker/indexnow.js) which public pages are new, changed or gone.
//   - a short welcome email to each new account, within the hour (same NOTICE_EMAILS switch).
//   - counts new sign-ups once a day (worker/signups.js) for that daily email.
//   - on Mondays, a short "all well" email if there is nothing else, so the owner knows alerts work.
//
// Needs two Worker secrets, set by the owner in the dashboard:
//   SUPABASE_SECRET_KEY (for the backup) and ALERT_EMAIL (where alerts go;
//   it must be an address verified in Cloudflare Email Routing).
// Without them the job skips that part and says so in the logs.

import { EmailMessage } from "cloudflare:email";
import app from "../.open-next/worker.js";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "../lib/supabase/config.ts";
import { indexNow } from "./indexnow.js";
import { oneAddress } from "./one-address.js";
import { compose, composeWelcome, dueNotices } from "./notices.js";
import { newSignups, signupLine } from "./signups.js";
import { cleanupLine, cleanupMode, dataCleanup } from "./cleanup.js";
import { tidy, tidyLine } from "./tidy.js";

export { BucketCachePurge, DOQueueHandler, DOShardedTagCache } from "../.open-next/worker.js";

const KEEP_DAYS = 30;
const FROM = "alerts@in2min2.com";

// Browsers must ask for a page afresh each time (11 Dec 2026). Next marks built pages "reuse for up to 30 days
// while checking", and a reused page asks for files that the last update removed, so it crashes.
async function freshPages(request, env, ctx) {
  const to = oneAddress(request.url, request.headers.get("cf-visitor"));
  if (to) return Response.redirect(to, 308);
  const res = await app.fetch(request, env, ctx);
  const page = /text\/(html|x-component)/.test(res.headers.get("content-type") ?? "");
  if (!page || !res.headers.get("cache-control")?.includes("s-maxage")) return res;
  const out = new Response(res.body, res);
  out.headers.set("cache-control", "private, no-cache, max-age=0, must-revalidate");
  return out;
}

const worker = {
  fetch: freshPages,

  async scheduled(event, env, ctx) {
    ctx.waitUntil(hourly(env, new Date(event.scheduledTime), ctx));
  },
};
export default worker;

async function hourly(env, at, ctx) {
  const lines = [];
  let urgent = false;
  const state = await readState(env);

  // 1. Is the database answering? (Also keeps it awake.)
  const dbOk = await fetch(`${SUPABASE_URL}/rest/v1/rpc/offer_places_left`, {
    method: "POST",
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, "content-type": "application/json" },
    body: JSON.stringify({ p_code: "LAUNCH50" }),
  }).then((r) => r.ok).catch(() => false);
  if (!dbOk) {
    state.dbDownSince ??= at.toISOString();
    // First failure, then every 6 hours while it lasts.
    if (!state.dbAlertAt || at - new Date(state.dbAlertAt) > 6 * 3_600_000) {
      urgent = true;
      lines.push(`The database isn't answering (since ${state.dbDownSince}). If Supabase paused the project: supabase.com › your project › Restore project. Otherwise check status.supabase.com.`);
      state.dbAlertAt = at.toISOString();
    }
  } else if (state.dbDownSince) {
    urgent = true;
    lines.push(`The database is answering again (it stopped at ${state.dbDownSince}).`);
    state.dbDownSince = null;
    state.dbAlertAt = null;
  }

  // 2. The nightly backup: from 02:07 UTC, and every hour after until one
  // works that day (20 Nov 2026: the first night's didn't arrive). A
  // failure is emailed once a day, not every hour.
  let backupNote = null;
  const day = at.toISOString().slice(0, 10);
  if (at.getUTCHours() >= 2 && state.backupDay !== day) {
    backupNote = await backup(env, at).catch((e) => `Nightly backup FAILED: ${e?.message ?? e}`);
    const bad = backupNote.includes("FAILED") || backupNote.includes("skipped");
    state.lastBackup = { at: at.toISOString(), note: backupNote };
    if (!bad) state.backupDay = day;
    else if (state.backupAlertDay !== day) { urgent = true; lines.push(backupNote); state.backupAlertDay = day; }
  }

  // 2b. Photo clean-up, once a day after the backup hour. Failure is emailed once a day.
  if (at.getUTCHours() >= 3 && state.tidyDay !== day) {
    const r = await tidyPhotos(env, at).catch((e) => ({ failed: `Photo clean-up FAILED: ${e?.message ?? e}` }));
    if (r.failed) {
      if (state.tidyAlertDay !== day) { lines.push(r.failed); state.tidyAlertDay = day; }
    } else {
      state.tidyDay = day;
      state.lastTidy = { at: at.toISOString(), ...r.summary };
      // Say it when something is there, and only when it changed since the last email.
      const sig = JSON.stringify(r.summary);
      if (r.line && sig !== state.tidySig) { lines.push(r.line); state.tidySig = sig; }
    }
  }

  // 2b2. Automatic deletion (worker/cleanup.js), once a day from 04:00 UTC.
  const deleting = cleanupMode(env.DELETE_DATA);
  if (at.getUTCHours() >= 4 && state.cleanupDay !== day && deleting !== "off") {
    const r = await cleanup(env, at, deleting === "on", state.backupDay === day).catch((e) => ({ failed: `Data clean-up FAILED: ${e?.message ?? e}` }));
    if (r.failed) {
      if (state.cleanupAlertDay !== day) { lines.push(r.failed); state.cleanupAlertDay = day; }
    } else {
      state.cleanupDay = day;
      const summary = { apply: r.apply, due: r.due, deleted: r.deleted, ids: r.events.map((e) => e.id), enquiries: r.enquiries, media: r.media };
      state.lastCleanup = { at: at.toISOString(), ...summary };
      // Say it only when it changed since the last email.
      const line = cleanupLine(r), sig = JSON.stringify(summary);
      if (line && sig !== state.cleanupSig) { lines.push(line); }
      state.cleanupSig = sig;
    }
  }

  // 2c. Emails to hosts, once a day in the morning (UTC). Failures are emailed once a day.
  if (at.getUTCHours() >= 8 && state.noticeDay !== day) {
    const r = await sendNotices(env, at, state).catch((e) => ({ failed: `Host emails FAILED: ${e?.message ?? e}` }));
    if (r.failed) { if (state.noticeAlertDay !== day) { lines.push(r.failed); state.noticeAlertDay = day; } }
    else {
      state.noticeDay = day; state.lastNotices = { at: at.toISOString(), mode: r.mode, sent: r.sent };
      if (r.problems) lines.push(`Some host emails were refused:\n${r.problems.join("\n")}`);
    }
  }

  // 2d. Welcome email to anyone new, every hour (so it arrives soon after signing in).
  {
    const r = await sendWelcomes(env, at, state).catch((e) => ({ failed: `Welcome emails FAILED: ${e?.message ?? e}` }));
    const said = r.failed ?? (r.problems && `Some welcome emails were refused:\n${r.problems.join("\n")}`);
    if (said && state.welcomeAlertDay !== day) { lines.push(said); state.welcomeAlertDay = day; }
  }

  // 2e. Tell search engines about new, changed or removed public pages (worker/indexnow.js).
  // Nothing is sent unless the sitemap differs from what was last accepted.
  // Once a day at most: sending the same list every hour after a refusal only earns more refusals.
  // A 429 ("too many requests") is Bing rate-limiting Cloudflare's shared addresses, not a fault:
  // wait 3 days before trying again and only email if it is still refused after 7 days.
  if (state.indexDay !== day && !(state.indexNext && at.toISOString() < state.indexNext)) try {
    state.indexDay = day;
    const res = await app.fetch(new Request("https://in2min2.com/sitemap.xml"), env, ctx);
    if (!res.ok) throw new Error(`the sitemap said ${res.status}`);
    const r = await indexNow(await res.text(), state.indexPages ?? {});
    state.indexPages = r.pages;
    if (r.sent) state.lastIndexNow = { at: at.toISOString(), sent: r.sent };
    delete state.indexFailSince; delete state.indexNext;
  } catch (e) {
    state.lastIndexNowError = { at: at.toISOString(), why: String(e?.message ?? e).slice(0, 200) };
    const limited = /429/.test(String(e?.message)) && !/said (?!429)\d/.test(String(e?.message));
    if (limited) {
      state.indexFailSince ??= at.toISOString();
      state.indexNext = new Date(at.getTime() + 3 * 864e5).toISOString();
    }
    const quiet = limited && at.getTime() - new Date(state.indexFailSince).getTime() < 7 * 864e5;
    if (!quiet && state.indexAlertDay !== day) { lines.push(`Telling Bing about new pages (IndexNow) FAILED: ${e?.message ?? e}`); state.indexAlertDay = day; }
  }

  // 3. Errors noted since the last run.
  const errors = await listErrors(env);
  if (errors.length >= 10) urgent = true;
  if (errors.length) {
    lines.push(`${errors.length} error${errors.length === 1 ? "" : "s"} on the site in the last hour${errors.length >= 50 ? " (showing the first 50)" : ""}:`);
    for (const e of errors.slice(0, 15)) {
      const m = e.customMetadata ?? {};
      lines.push(`- ${e.key.slice(7, 26).replace("T", " ")} UTC · ${m.where ?? "?"}\n  ${m.message ?? ""}${m.kind ? ` [${m.kind}]` : ""}`);
    }
    if (errors.length > 15) lines.push(`…and ${errors.length - 15} more like these.`);
  }

  // 3b. New enquiries from in2min2.com/contact (0018): one nudge, never the
  // message itself, which lives only in in2min2.com/admin. Needs the secret key.
  let enquiryCount = 0;
  if (env.SUPABASE_SECRET_KEY) {
    const since = state.enquiriesSeen ?? "1970-01-01T00:00:00Z";
    const key = env.SUPABASE_SECRET_KEY;
    const r = await fetch(`${SUPABASE_URL}/rest/v1/enquiries?select=id&status=eq.new&created_at=gt.${encodeURIComponent(since)}&limit=100`, {
      headers: { apikey: key, ...(key.startsWith("eyJ") ? { authorization: `Bearer ${key}` } : {}) },
    }).catch(() => null);
    if (r?.ok) {
      enquiryCount = (await r.json().catch(() => [])).length;
      if (enquiryCount) lines.push(`${enquiryCount} new enquir${enquiryCount === 1 ? "y" : "ies"} on in2min2.com. Open https://in2min2.com/admin to read and reply.`);
    }
  }

  // 4. Sending. Only the urgent things email at once: the database not answering (or back),
  // a failed backup, or 10 or more site errors in an hour. Everything else (clean-up notes,
  // a few errors, enquiries, search-engine notes) is kept and goes out in one email a day
  // from 08:00 UTC, and only on days there is something to say. Mondays always send one, so
  // silence never hides a broken alert.
  const stamp = at.toISOString().slice(5, 16).replace("T", " ");
  state.digest = state.digest ?? [];
  if (!urgent && lines.length) {
    for (const l of lines) state.digest.push(`${stamp} UTC · ${l}`);
    state.digest = state.digest.slice(-60);
    if (errors.length) await env.BACKUPS.delete(errors.map((e) => e.key));
    if (enquiryCount) state.enquiriesSeen = at.toISOString();
  }

  // New sign-ups, once a day, straight into the daily email's notes so a failed send keeps them.
  // The first count looks back 24 hours.
  if (env.SUPABASE_SECRET_KEY && at.getUTCHours() >= 8 && state.signupDay !== day) {
    try {
      const since = Date.parse(state.signupsSeen ?? "") || at.getTime() - 86_400_000;
      const n = await newSignups(SUPABASE_URL, env.SUPABASE_SECRET_KEY, since);
      if (n) state.digest.push(`${stamp} UTC · ${signupLine(n)}`);
      state.signupDay = day;
      state.signupsSeen = at.toISOString();
    } catch (e) { console.log("sign-up count failed:", e?.message ?? e); }   // tried again next hour
  }

  const weekly = at.getUTCHours() >= 8 && at.getUTCDay() === 1;
  const digestDue = at.getUTCHours() >= 8 && state.digestDay !== day && (state.digest.length > 0 || (weekly && state.weeklyDay !== day));
  if (urgent || digestDue) {
    const backlog = state.digest;
    const body = urgent
      ? [...backlog.map((l) => `Earlier: ${l}`), ...lines]
      : backlog.length ? backlog : [`All well this week. ${state.lastBackup?.note ?? ""}`.trim()];
    const subject = urgent
      ? (errors.length >= 10 ? `in2min2: ${errors.length} errors in an hour` : !dbOk ? "in2min2: database not answering"
        : lines.some((l) => l.includes("answering again")) ? "in2min2: database answering again" : "in2min2: backup problem")
      : backlog.length ? `in2min2: daily check (${backlog.length} note${backlog.length === 1 ? "" : "s"})` : "in2min2: weekly check";
    const sent = await email(env, subject, `${body.join("\n\n")}\n\nSent by the in2min2 Worker. Urgent problems email at once; everything else comes once a day. Give this email to Claude Code if anything needs fixing.\n`);
    state.lastEmail = { at: at.toISOString(), subject, sent: sent === true, ...(sent === true ? {} : { why: sent || "not set up" }) };
    if (sent === true) {
      state.digest = [];
      if (urgent) {
        if (errors.length) await env.BACKUPS.delete(errors.map((e) => e.key));
        if (enquiryCount) state.enquiriesSeen = at.toISOString();
      } else { state.digestDay = day; if (weekly) state.weeklyDay = day; }
    } else console.log("alert (email not sent):", body.join(" | "));
  }
  // What the job last did, readable with wrangler (ops/state.json), so a
  // problem can be found without the dashboard. Only yes/no for the secrets.
  // The newest few errors too, in case the email can't go.
  if (errors.length) {
    state.recentErrors = errors.slice(-5).map((e) => ({ at: e.key.slice(7, 26), where: e.customMetadata?.where ?? "?", message: String(e.customMetadata?.message ?? "").slice(0, 300) }));
  }
  state.lastRun = at.toISOString();
  state.setup = { secretKey: !!env.SUPABASE_SECRET_KEY, alertEmail: !!env.ALERT_EMAIL, emailBinding: !!env.ALERTS, backups: !!env.BACKUPS };
  await writeState(env, state);
}

async function backup(env, at) {
  const key = env.SUPABASE_SECRET_KEY;
  if (!key) return "Nightly backup skipped: the Worker secret SUPABASE_SECRET_KEY isn't set yet.";
  const day = at.toISOString().slice(0, 10);
  // New secret keys (sb_secret_…) go in "apikey" only; an older service_role key also as a Bearer token.
  const headers = { apikey: key, "content-type": "application/json", ...(key.startsWith("eyJ") ? { authorization: `Bearer ${key}` } : {}) };

  const db = await fetch(`${SUPABASE_URL}/rest/v1/rpc/backup_snapshot`, { method: "POST", headers, body: "{}" });
  if (!db.ok) return `Nightly backup FAILED: the database said ${db.status} ${(await db.text()).slice(0, 200)}`;
  const data = await db.arrayBuffer();
  await env.BACKUPS.put(`db/${day}.json`, data, { httpMetadata: { contentType: "application/json" } });

  // Sign-in accounts (ids and emails; there are no passwords). 1,000 is plenty for the pilot.
  const users = await fetch(`${SUPABASE_URL}/auth/v1/admin/users?page=1&per_page=1000`, { headers });
  const usersNote = users.ok ? "" : ` Accounts copy failed (${users.status}).`;
  if (users.ok) await env.BACKUPS.put(`auth/${day}.json`, await users.arrayBuffer(), { httpMetadata: { contentType: "application/json" } });

  // Keep 30 days.
  const cutoff = new Date(at.getTime() - KEEP_DAYS * 86_400_000).toISOString().slice(0, 10);
  const old = [];
  let saved = 0;
  for (const prefix of ["db/", "auth/"]) {
    const list = await env.BACKUPS.list({ prefix, limit: 1000 });
    for (const o of list.objects) {
      if (o.key.slice(prefix.length, prefix.length + 10) < cutoff) old.push(o.key);
      else if (prefix === "db/") saved++;
    }
  }
  if (old.length) await env.BACKUPS.delete(old);
  return `Backup saved (${Math.round(data.byteLength / 1024)} KB); ${saved} nightly copies kept.${usersNote}${usersNote ? " FAILED" : ""}`;
}

// The events the database still holds, then the bucket tidy (worker/tidy.js).
async function tidyPhotos(env, at) {
  if (!env.PHOTOS) return { failed: "Photo clean-up skipped: the PHOTOS binding is missing. FAILED" };
  const key = env.SUPABASE_SECRET_KEY;
  if (!key) return { failed: "Photo clean-up skipped: the Worker secret SUPABASE_SECRET_KEY isn't set yet. FAILED" };
  const headers = { apikey: key, ...(key.startsWith("eyJ") ? { authorization: `Bearer ${key}` } : {}) };
  const events = new Map();
  for (let from = 0; ; from += 1000) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/events?select=id,hosting_until,closed_at&order=id&limit=1000&offset=${from}`, { headers });
    // Never guess which events exist: if the list can't be read, delete nothing.
    if (!r.ok) return { failed: `Photo clean-up FAILED: the database said ${r.status} when listing events.` };
    const rows = await r.json();
    for (const e of rows) events.set(e.id, e);
    if (rows.length < 1000) break;
  }
  const mode = env.TIDY_PHOTOS === "all" ? "all" : env.TIDY_PHOTOS === "orphans" ? "orphans" : "dry";
  const result = await tidy(env.PHOTOS, events, at.getTime(), mode);
  return { line: tidyLine(result), summary: { mode, orphans: result.orphans, expired: result.expired } };
}

// Deleting for real only on a day whose backup worked, so it can be undone by hand.
async function cleanup(env, at, apply, backedUp) {
  const key = env.SUPABASE_SECRET_KEY;
  if (!key) return { failed: "Data clean-up skipped: the Worker secret SUPABASE_SECRET_KEY isn't set yet. FAILED" };
  if (apply && !backedUp) return { failed: "Data clean-up skipped: today's backup hasn't worked, so nothing was deleted. It tries again in an hour." };
  const headers = { apikey: key, ...(key.startsWith("eyJ") ? { authorization: `Bearer ${key}` } : {}) };
  return dataCleanup({ url: SUPABASE_URL, headers, apply, nowMs: at.getTime() });
}

// Resend, from hello@in2min2.com. Replies go to the same address (the owner's inbox).
async function resend(env, to, subject, text) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: "in2min2 <hello@in2min2.com>", to: [to], reply_to: "hello@in2min2.com", subject, text }),
  }).catch(() => null);
  if (r?.ok) return true;
  return r ? `${r.status} ${(await r.text()).slice(0, 160)}` : "no answer from Resend";
}

// Resend says 400 or 422 when it won't take this one email; anything else (limits, outage) affects them all.
const onlyThisOne = (res) => /^(400|422) /.test(res);

// Which hosts are due an email (worker/notices.js), and sending it.
async function sendNotices(env, at, state) {
  const mode = env.NOTICE_EMAILS === "on" ? "on" : env.NOTICE_EMAILS === "off" ? "off" : "test";
  if (mode === "off") return { mode, sent: 0 };
  const key = env.SUPABASE_SECRET_KEY;
  if (!key || !env.RESEND_API_KEY) return { failed: "Host emails skipped: the Worker secret SUPABASE_SECRET_KEY or RESEND_API_KEY isn't set. FAILED" };
  if (mode === "test" && !env.ALERT_EMAIL) return { failed: "Host emails (test) skipped: ALERT_EMAIL isn't set. FAILED" };
  const headers = { apikey: key, "content-type": "application/json", ...(key.startsWith("eyJ") ? { authorization: `Bearer ${key}` } : {}) };
  const cols = "id,owner_id,title,short_code,is_private,timezone,published_at,hosting_until,closed_at,status,is_demo,live_email_at,end_email_at";
  const rows = [];
  for (let from = 0; from < 10_000; from += 1000) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/events?select=${cols}&status=eq.published&is_demo=eq.false&closed_at=is.null&hosting_until=gt.${encodeURIComponent(at.toISOString())}&or=(live_email_at.is.null,end_email_at.is.null)&order=hosting_until,id&limit=1000&offset=${from}`, { headers });
    if (!r.ok) return { failed: `Host emails FAILED: the database said ${r.status} when listing events.${r.status === 400 ? " Has supabase/migrations/0021_host_notices.sql been run?" : ""}` };
    const page = await r.json();
    rows.push(...page);
    if (page.length < 1000) break;
  }
  const due = dueNotices(rows, at.getTime()).slice(0, 30);   // a day's cap, well inside Resend's free limit
  state.noticeTest ??= {};
  let sent = 0;
  const problems = [];
  for (const { event: e, kind } of due) {
    const tag = `${e.id}:${kind}`;
    if (mode === "test" && state.noticeTest[tag]) continue;
    const u = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${e.owner_id}`, { headers });
    const to = u.ok ? (await u.json().catch(() => ({}))).email : null;
    if (!to) { console.log("host email: no address for", e.id); continue; }
    const m = compose(kind, e, at.getTime());
    const res = mode === "on"
      ? await resend(env, to, m.subject, m.text)
      : await resend(env, env.ALERT_EMAIL, `[TEST: would go to ${to}] ${m.subject}`, m.text);
    if (res !== true) {
      if (!onlyThisOne(res)) return { failed: `Host emails FAILED after ${sent} sent: Resend said ${res}` };
      problems.push(`event ${e.id}: ${res}`);
      continue;
    }
    sent++;
    if (mode === "test") { state.noticeTest[tag] = at.toISOString().slice(0, 10); continue; }
    // Recorded only once the email has gone, so a failure is tried again tomorrow.
    const noted = await fetch(`${SUPABASE_URL}/rest/v1/events?id=eq.${e.id}`, {
      method: "PATCH", headers: { ...headers, prefer: "return=minimal" },
      body: JSON.stringify(kind === "live" ? { live_email_at: at.toISOString() } : { end_email_at: at.toISOString() }),
    });
    // Not recorded would mean the same email again, so stop and say so.
    if (!noted.ok) return { failed: `Host emails FAILED: an email went but couldn't be recorded (database said ${noted.status}).` };
  }
  return { mode, sent, ...(problems.length ? { problems } : {}) };
}

// A welcome to each account made in the last 3 days that hasn't had one. "Had one" is
// kept on the account itself (user_metadata.welcomed_at), so no table is needed. Uses
// NOTICE_EMAILS like the host emails: "test" sends to the owner only, once per account.
async function sendWelcomes(env, at, state) {
  const mode = env.NOTICE_EMAILS === "on" ? "on" : env.NOTICE_EMAILS === "off" ? "off" : "test";
  const key = env.SUPABASE_SECRET_KEY;
  if (mode === "off" || !key || !env.RESEND_API_KEY || (mode === "test" && !env.ALERT_EMAIL)) return {};
  const headers = { apikey: key, "content-type": "application/json", ...(key.startsWith("eyJ") ? { authorization: `Bearer ${key}` } : {}) };
  const since = at.getTime() - 3 * 86_400_000;
  const fresh = [];
  for (let page = 1; page <= 5; page++) {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/users?page=${page}&per_page=1000`, { headers });
    if (!r.ok) return { failed: `Welcome emails FAILED: the accounts list said ${r.status}.` };
    const users = (await r.json().catch(() => ({}))).users ?? [];
    for (const u of users) if (u.email && Date.parse(u.created_at) >= since && !u.user_metadata?.welcomed_at) fresh.push(u);
    if (users.length < 1000) break;
  }
  state.welcomeTest ??= {};
  const m = composeWelcome();
  const problems = [];
  for (const u of fresh.slice(0, 20)) {
    if (mode === "test") {
      if (state.welcomeTest[u.id]) continue;
      const res = await resend(env, env.ALERT_EMAIL, `[TEST: would go to ${u.email}] ${m.subject}`, m.text);
      if (res !== true) return { failed: `Welcome emails FAILED: Resend said ${res}` };
      state.welcomeTest[u.id] = at.toISOString().slice(0, 10);
      continue;
    }
    const res = await resend(env, u.email, m.subject, m.text);
    if (res !== true) {
      if (!onlyThisOne(res)) return { failed: `Welcome emails FAILED: Resend said ${res}` };
      problems.push(`account ${u.id}: ${res}`);
    }
    // Recorded for a refused address too, so it isn't tried every hour.
    const noted = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${u.id}`, {
      method: "PUT", headers, body: JSON.stringify({ user_metadata: { ...(u.user_metadata ?? {}), welcomed_at: at.toISOString() } }),
    });
    if (!noted.ok) return { failed: `Welcome emails FAILED: an email went but couldn't be recorded (accounts said ${noted.status}).` };
  }
  return problems.length ? { problems } : {};
}

async function listErrors(env) {
  if (!env.BACKUPS) return [];
  const list = await env.BACKUPS.list({ prefix: "errors/", limit: 50, include: ["customMetadata"] }).catch(() => null);
  return list?.objects ?? [];
}

// true when sent; otherwise why not (kept in ops/state.json).
async function email(env, subject, text) {
  if (!env.ALERTS || !env.ALERT_EMAIL) return "not set up";
  const raw = [
    `From: in2min2 alerts <${FROM}>`,
    `To: <${env.ALERT_EMAIL}>`,
    `Subject: ${subject}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@in2min2.com>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: 8bit",
    "",
    text.replace(/\r?\n/g, "\r\n"),
  ].join("\r\n");
  try {
    await env.ALERTS.send(new EmailMessage(FROM, env.ALERT_EMAIL, raw));
    return true;
  } catch (e) {
    console.log("alert email failed:", e?.message ?? e);
    return String(e?.message ?? e).slice(0, 200);
  }
}

async function readState(env) {
  try {
    const o = await env.BACKUPS?.get("ops/state.json");
    return o ? await o.json() : {};
  } catch {
    return {};
  }
}
async function writeState(env, state) {
  try { await env.BACKUPS?.put("ops/state.json", JSON.stringify(state)); } catch { /* next hour */ }
}
