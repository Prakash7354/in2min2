-- 0021: remember which emails the hosts have had (owner, 3 Dec 2026).
--
-- The Worker (worker/notices.js) sends a host two plain emails about their
-- page: one when it goes live ("online until [date]; save your photos and
-- guest list") and one a little before it ends ("ends on [date]; files are
-- kept 30 more days, then deleted"). These two columns record when each was
-- sent so nobody gets the same email twice.
--
--   live_email_at : the "your page is live" email was sent
--   end_email_at  : the "your page ends soon" email was sent
--
-- Written only by the server (the Worker, with the service key). They are
-- left out of the column grants at the end of 0001, so a signed-in host
-- cannot write them; the tests check that. A host can read them (events are
-- readable by their own hosts), and public_event() does not return them.
-- No new table, so no new grants.
--
-- Events that are already published are marked "live email sent" now, so
-- nobody receives a "your page is live" email about a page they made weeks
-- ago. They still get the "ends soon" email when their time comes.
--
-- Run once in Supabase › SQL Editor › New query › paste › Run.

alter table public.events add column if not exists live_email_at timestamptz;
alter table public.events add column if not exists end_email_at timestamptz;

update public.events set live_email_at = now() where live_email_at is null;
