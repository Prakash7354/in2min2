-- 0019: the "try it on a TV" demo (owner's decision, 29 Nov 2026).
--
-- A TV opens in2min2.com/tv and types the code `demo`; a phone opens
-- in2min2.com/e/demo and taps one of twelve sample pictures; it appears on the
-- TV. Nothing real is stored: no names, no uploads, no free text.
--
--   public.tv_demo_picks   one row per picture tapped; rows older than 2 hours
--                          are deleted by the next tap. Not event-owned (it
--                          belongs to the demo, not to any host), so there is
--                          no event_id and no host policy: nobody reads or
--                          writes it directly.
--   tv_demo_send()         the phone sends one picture. The scene must be one
--                          of the twelve in lib/tv-demo.ts (change both
--                          together). Limits (so nobody can flood the demo):
--                          3 a minute and 20 an hour from one phone, 120 an
--                          hour in all.
--   tv_demo_list()         the TV reads the last 30 minutes (at most 40).

create table public.tv_demo_picks (
  id         uuid primary key default gen_random_uuid(),
  scene      text not null check (scene in (
               'w-ceremony-s', 'party-s', 'birthday-s', 'harisita-s', 'lhosar-s', 'w-cake-s',
               'reunion-s', 'w-mist-s', 'christmas-s', 'jeena-s', 'w-heart-s', 'newyear-s')),
  device     text not null check (device ~ '^[a-z0-9]{16,40}$'),
  created_at timestamptz not null default now()
);
create index tv_demo_picks_at_idx on public.tv_demo_picks (created_at desc);
alter table public.tv_demo_picks enable row level security;
revoke all on public.tv_demo_picks from anon, authenticated;
grant all on public.tv_demo_picks to service_role;

create or replace function public.tv_demo_send(p_scene text, p_device text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if p_device is null or p_device !~ '^[a-z0-9]{16,40}$' then return jsonb_build_object('ok', false, 'reason', 'bad_scene'); end if;
  if p_scene is null or p_scene not in (
       'w-ceremony-s', 'party-s', 'birthday-s', 'harisita-s', 'lhosar-s', 'w-cake-s',
       'reunion-s', 'w-mist-s', 'christmas-s', 'jeena-s', 'w-heart-s', 'newyear-s') then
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

create or replace function public.tv_demo_list() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'scene', scene, 'at', created_at) order by created_at), '[]'::jsonb)
  from (select id, scene, created_at from public.tv_demo_picks
        where created_at > now() - interval '30 minutes' order by created_at desc limit 40) x
$$;
revoke all on function public.tv_demo_list() from public;
grant execute on function public.tv_demo_list() to anon, authenticated, service_role;
