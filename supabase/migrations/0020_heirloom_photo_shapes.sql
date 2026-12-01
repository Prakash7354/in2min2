-- 0020: four more photo shapes (Heirloom collection, owner, 30 Nov 2026):
-- 'oval' (an oval in a double gold ring), 'fade' (the photo melts into the
-- page), 'curve' (a wide photo with a curved edge) and 'scatter' (the best
-- photo with a few more tossed beside it).
--
-- Only events.photo_style's allowed list changes. No new table, so no new
-- grants: photo_style keeps its column grants (0001), and public_event()
-- already returns it.
--
-- Run once in Supabase › SQL Editor › New query › paste › Run.

alter table public.events drop constraint events_photo_style_check;
alter table public.events add constraint events_photo_style_check
  check (photo_style in ('hero', 'arch', 'polaroid', 'split', 'heart', 'oval', 'fade', 'curve', 'scatter'));
