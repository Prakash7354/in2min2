// Two plain emails to a host about their page (owner, 3 Dec 2026), sent by
// worker/main.js once a day:
//   live: when the page goes live ("online until [date]; save your photos and
//         guest list before then");
//   end:  a little before it ends (14 days, or 3 days for short pages such as
//         the 14-day Free plan), with the date the files are deleted.
// From hello@in2min2.com; a reply lands in the owner's inbox. Which emails
// were sent is recorded in events.live_email_at / end_email_at (0021).
//
// Only say what is built: "Save all photos" (Photos) and "Copy the list"
// (Replies). Change this text when those buttons change.

import { GRACE_DAYS } from "./tidy.js";

const DAY = 86_400_000;
const SITE = "https://in2min2.com";

// Which emails are due for these events (rows from the events table).
export function dueNotices(events, nowMs) {
  const out = [];
  for (const e of events) {
    if (e.status !== "published" || e.is_demo || e.closed_at || !e.hosting_until) continue;
    const ends = Date.parse(e.hosting_until);
    if (!(ends > nowMs)) continue;
    if (!e.live_email_at) { out.push({ event: e, kind: "live" }); continue; }
    if (e.end_email_at) continue;
    const total = e.published_at ? ends - Date.parse(e.published_at) : Infinity;
    const lead = total > 28 * DAY ? 14 * DAY : 3 * DAY;
    if (ends - nowMs <= lead) out.push({ event: e, kind: "end" });
  }
  return out;
}

const day = (ms, tz) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: tz || "Europe/London" });

const SIGN_OFF = `Regards,
in2min2 team
hello@in2min2.com
in2min2.com

You are getting this because you made a page on in2min2. If you reply, we read it.

in2min2 is a GoChuchuro service. GoChuchuro, Suite RA01, 195-197 Wood Street, London E17 3NU, UK. ICO registration no: ZC335801.`;

export function compose(kind, e, nowMs = Date.now()) {
  const tz = e.timezone;
  const ends = Date.parse(e.hosting_until);
  const title = e.title || "your event";
  const link = e.short_code ? `${SITE}/e/${e.short_code}` : SITE;
  const gone = day(ends + GRACE_DAYS * DAY, tz);
  const save = `- Photos: open your event in in2min2 (${SITE}/new), tap Photos, then "Save all photos".
- Replies: tap Replies, then "Copy the list", and paste it somewhere safe.`;
  if (kind === "live") {
    // A private page opens only from a guest's own link, so never offer the general one.
    const share = e.is_private
      ? `It is private, so each guest needs their own link. To send them:
1. Open your event in in2min2 (${SITE}/new).
2. Tap "Who's invited", then choose "Personal".
3. In "Personal invitations", add each guest's name.
4. Send each guest their own link on WhatsApp, or copy it.`
      : `This is the link to share with your guests:
${link}`;
    return {
      subject: `Your page is live: ${title}`,
      text: `Hello,

Your page "${title}" is live. ${share}

It stays online until ${day(ends, tz)}. After that, guests can no longer open it.

Before then, please save anything you want to keep:
${save}

We keep your replies and photos for ${GRACE_DAYS} more days after your page ends. On ${gone} we delete your event for good: the page, the guest list and the photos.

You can change your page, or close it early, at any time: ${SITE}/new

${SIGN_OFF}
`,
    };
  }
  const left = Math.max(1, Math.round((ends - nowMs) / DAY));
  return {
    subject: `Your page ends on ${day(ends, tz)}: ${title}`,
    text: `Hello,

Your page "${title}" ends in about ${left} day${left === 1 ? "" : "s"}, on ${day(ends, tz)}. After that, guests can no longer open it.

Please save anything you want to keep now:
${save}

We keep your replies and photos for ${GRACE_DAYS} more days after your page ends. On ${gone} we delete your event for good: the page, the guest list and the photos. We can't get them back.

Open your event: ${SITE}/new

${SIGN_OFF}
`,
  };
}

// The welcome email: sent within the hour after someone first signs in.
// Only what is built; the steps are the ones on the home screen.
export function composeWelcome() {
  return {
    subject: "Welcome to in2min2",
    text: `Hello,

Welcome to in2min2. You can make an invitation page in about two minutes, on your phone.

How it works:
1. Open ${SITE}/new and tap what you are celebrating.
2. Answer a few quick questions. The AI can write the words for you.
3. Tap Publish, then share one link on WhatsApp or as a QR code.

Guests reply with a tap, and add their photos with no app. Your replies and photos come back to you in one place.

Good to know:
- Free to start. You can change your page whenever you like.
- Your page stays online for a set time. We email you the date when it goes live, and again before it ends.
- Stuck? Our help pages answer most questions: ${SITE}/help

If you have a question, just reply to this email. We read every one.

${SIGN_OFF.replace("You are getting this because you made a page on in2min2. If you reply, we read it.", "You are getting this once, because you signed in to in2min2.")}
`,
  };
}
