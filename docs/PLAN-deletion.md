# Plan: automatic deletion

Written 14 December 2026. **Built the same day, in practice mode** (nothing is deleted until `DELETE_DATA` is "on").

**Owner's answers (14 December):** all three recommendations. "Delete is delete, as promised." No "keep it for next year": a host either pays for the next event or loses it once deleted. **Possible future work:** offer keeping to bigger events (the column `keep_for_next_year` is still there, unused and ignored).

The sections below are the plan as agreed.

## Where we are

The privacy notice (sections 2 and 6) and terms (section 5) say:

| Data | Promise | Today |
|---|---|---|
| Replies, food needs, guest list, comments, photos | Deleted 30 days after the page closes | Not built |
| Event details and main photo | Deleted 30 days after the page closes | Not built |
| Photo files of an event the host deletes | Gone within a few days | Guests' photos (R2): built. Main and preview photos (Supabase Storage): **not built**, they stay |
| Contact messages | Deleted up to 12 months after answering | Not built |
| Backups | 30 days | Built |
| Account unused for 2 years | Email first, then delete | Not built (nothing due before late 2028) |

By the rules, the earliest guest data due is about **23 December 2026** (a page closed early on 23 November). Not checked against the live database.

## The rule

A page **ends** at the earliest of: the plan's end, the host closing it, or the host cancelling it (**Recommended** for cancelling). **30 days later** the whole event is deleted. A host can reopen within those 30 days, as now.

## What gets built

1. **Database file 0027.** Records when an event was cancelled (cleared if published again). Two functions only the server can call: list the events due, and delete one (it checks again that it is due). Everything belonging to the event goes with it. Never the demo, never "keep for next year". Contact messages older than 12 months are deleted.
2. **Nightly job** (`worker/`). Deletes the due events, then removes photo files left without an event, in both photo stores. At most 20 events a night.
3. **Practice mode first.** `DELETE_DATA` = `dry` emails the owner what *would* go and deletes nothing. Change to `on` after the owner has read a few of those emails.
4. **The app.** Your events shows "Deleted on [date]" for an ended event. A phone still holding a deleted event says so clearly, instead of an error on **Update my page**.
5. **Words.** Help articles, privacy notice and terms checked against what was built.
6. **Tests.** Database checks: not due at 29 days, due at 30; reopened, demo and kept events survive; the public and hosts cannot call the functions. A script for the nightly job with a pretend store.

## Safety

- **Undo:** for 30 days, replies and details are in the nightly backups and could be put back by hand. **Photos cannot.**
- **After a restore** from backup, deleted events come back and are deleted again the next night.
- If any list cannot be read, nothing is deleted.
- Old links to a deleted event show "not found" instead of "closed".

## To decide

1. After 30 days, does the event leave **Your events** completely (**Recommended**), or stay as a nameless record (kind, date, how many said yes)?
2. "Keep it for next year" is in the privacy notice but has no switch. Remove the sentence until it is built (**Recommended**), or build the switch now?
3. Does cancelling start the 30 days (**Recommended**)?

## Owner's steps when built

Run 0027 in Supabase, read the practice emails, then say "switch deletion on".
