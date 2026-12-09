-- 0023: the "try it on a TV" demo (0019) gets twelve new sample pictures (9 Dec 2026).
-- Real birthday and wedding photos of every age and family (public/site/*.jpg), instead of the
-- first twelve. The ids are the file names; lib/tv-demo.ts DEMO_PICS holds the same twelve:
-- change both together. Nothing else about the demo changes (limits, clean-up, who can call what).
--
-- The demo table only ever holds pictures sent in the last two hours, so clearing it first
-- loses nothing that matters.

delete from public.tv_demo_picks;
alter table public.tv_demo_picks drop constraint if exists tv_demo_picks_scene_check;
alter table public.tv_demo_picks add constraint tv_demo_picks_scene_check check (scene in (
  'wd-forehead-kiss-s', 'bd-friends-hats-s', 'bd-sparkler-s', 'w-mist-s', 'bd-gran65-s', 'wd-confetti-walk-s',
  'bd-family-baby-s', 'wd-field-asian-s', 'bd-girl-garden-s', 'w-heart-s', 'at-pink-room-s', 'bd-grandad-s'));

create or replace function public.tv_demo_send(p_scene text, p_device text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if p_device is null or p_device !~ '^[a-z0-9]{16,40}$' then return jsonb_build_object('ok', false, 'reason', 'bad_scene'); end if;
  if p_scene is null or p_scene not in (
       'wd-forehead-kiss-s', 'bd-friends-hats-s', 'bd-sparkler-s', 'w-mist-s', 'bd-gran65-s', 'wd-confetti-walk-s',
       'bd-family-baby-s', 'wd-field-asian-s', 'bd-girl-garden-s', 'w-heart-s', 'at-pink-room-s', 'bd-grandad-s') then
    return jsonb_build_object('ok', false, 'reason', 'bad_scene');
  end if;
  delete from public.tv_demo_picks where created_at < now() - interval '2 hours';
  if (select count(*) from public.tv_demo_picks where device = p_device and created_at > now() - interval '1 minute') >= 3 then
    return jsonb_build_object('ok', false, 'reason', 'slow_down');
  end if;
  if (select count(*) from public.tv_demo_picks where device = p_device and created_at > now() - interval '1 hour') >= 20 then
    return jsonb_build_object('ok', false, 'reason', 'your_share');
  end if;
  if (select count(*) from public.tv_demo_picks where created_at > now() - interval '1 hour') >= 120 then
    return jsonb_build_object('ok', false, 'reason', 'busy');
  end if;
  insert into public.tv_demo_picks (scene, device) values (p_scene, p_device) returning id into v_id;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;
revoke all on function public.tv_demo_send(text, text) from public;
grant execute on function public.tv_demo_send(text, text) to anon, authenticated, service_role;
