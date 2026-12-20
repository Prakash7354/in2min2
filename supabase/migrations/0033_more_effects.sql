-- 0033: two more moving effects for a page, rose petals and gold sparkle
-- (lib/catalog.ts EFFECTS). Only the allowed list changes; no page changes.
alter table public.events drop constraint if exists events_effect_check;
alter table public.events
  add constraint events_effect_check check (effect in ('none', 'snow', 'fireworks', 'petals', 'roses', 'confetti', 'sparkle'));
