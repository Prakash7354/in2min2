-- 0032: a round photo shape (18 Dec 2026): 'circle', a round photo in a fine
-- gold ring, alone or with a painted wreath round it (the wreath itself is
-- kept in feature_toggles.settings.photo_ring, so it needs no change here).
--
-- Only events.photo_style's allowed list changes. No new table, so no new
-- grants: photo_style keeps its column grants (0001), and public_event()
-- already returns it.
--
-- Run once in Supabase › SQL Editor › New query › paste › Run.

alter table public.events drop constraint events_photo_style_check;
alter table public.events add constraint events_photo_style_check
  check (photo_style in ('hero', 'arch', 'polaroid', 'split', 'heart', 'oval', 'fade', 'curve', 'scatter', 'circle'));
