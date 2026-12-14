-- 0030: let a guest list remember "New Year's Eve party" (14 December 2026).
--
-- 0029's guest_lists.event_type only allowed a-z and underscore, but one real
-- kind of event, "new-year", has a hyphen. So saving a guest list to the
-- account failed for anyone planning a New Year's Eve party, with the error
-- Prakash saw on his phone: "new row ... violates check constraint
-- guest_lists_event_type_check". Safe to run twice.

alter table public.guest_lists drop constraint if exists guest_lists_event_type_check;
alter table public.guest_lists add constraint guest_lists_event_type_check
  check (event_type ~ '^[a-z_-]+$' and char_length(event_type) <= 40);
