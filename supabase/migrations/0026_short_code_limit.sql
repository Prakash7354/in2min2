-- 0026: a limit on guessing short codes (14 Dec 2026).
--
-- IMPORTANT: run this only AFTER the matching website change is live. It takes
-- the public's direct lookup away; the older website used that lookup, so
-- every /e/ link would stop working until the new website was published.
--
-- /e/{code} and /tv turn a 5-character code into an event's address, and the
-- address holds names. Until now anyone could try codes without end, either on
-- the website or by calling the database function straight from their own
-- computer with the public key. Now:
--   find_short_code()     only the website's server may call it (secret key).
--                         10 different wrong codes in 10 minutes, or 40 in a
--                         day, from one connection and it answers "slow".
--                         Right codes are never counted, and the same wrong
--                         code again is counted once (a room of guests opening
--                         one old link is not guessing).
--   resolve_short_code()  no longer callable by the public.
--   public.short_code_misses
--                         the wrong codes, kept one day. The visitor is a
--                         scrambled value of their internet address (made by
--                         the server, lib/short-code.ts), never the address.
--                         Not event-owned, so no event_id and no host policy:
--                         nobody reads or writes it directly.

create table public.short_code_misses (
  visitor    text not null check (visitor ~ '^[0-9a-f]{64}$'),
  code       text not null check (char_length(code) <= 24),
  created_at timestamptz not null default now(),
  primary key (visitor, code)
);
create index short_code_misses_at_idx on public.short_code_misses (created_at);
alter table public.short_code_misses enable row level security;
revoke all on public.short_code_misses from anon, authenticated;
grant all on public.short_code_misses to service_role;

create or replace function public.find_short_code(p_code text, p_visitor text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_code text := lower(coalesce(p_code, ''));
  v_hit  jsonb;
begin
  if p_visitor is null or p_visitor !~ '^[0-9a-f]{64}$' or v_code !~ '^[a-z0-9]{3,12}$' then return null; end if;
  -- One at a time for each visitor, or a burst of guesses would all be counted
  -- before any of them was written down.
  perform pg_advisory_xact_lock(hashtextextended(p_visitor, 0));
  delete from public.short_code_misses where created_at < now() - interval '24 hours';
  if (select count(*) from public.short_code_misses where visitor = p_visitor and created_at > now() - interval '10 minutes') >= 10
     or (select count(*) from public.short_code_misses where visitor = p_visitor) >= 40 then
    return jsonb_build_object('slow', true);
  end if;
  select jsonb_build_object('type', event_type, 'slug', slug) into v_hit
  from public.events where short_code = v_code and status = 'published';
  if v_hit is null then
    insert into public.short_code_misses (visitor, code) values (p_visitor, v_code) on conflict do nothing;
  end if;
  return v_hit;
end $$;
revoke all on function public.find_short_code(text, text) from public, anon, authenticated;
grant execute on function public.find_short_code(text, text) to service_role;

revoke all on function public.resolve_short_code(text) from public, anon, authenticated;
grant execute on function public.resolve_short_code(text) to service_role;
