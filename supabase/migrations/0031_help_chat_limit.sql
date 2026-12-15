-- 0031: a limit on the help chat (15 Dec 2026).
--
-- The help chat on /help (components/site/help-chat.tsx, /api/help-chat) lets
-- anyone ask Anthropic's Claude a question, and every question costs a little
-- of the owner's credit. So the website's server counts questions before it
-- asks: per visitor, 12 in 10 minutes and 40 in a day, and 1,500 a day in all.
--   public.help_chat_hits  one row per question, kept one day. The visitor is a
--                          scrambled value of their internet address (made by
--                          the server, lib/ai/help-chat.ts), never the address.
--                          The question itself is NEVER stored. Not event-owned,
--                          so no event_id and no host policy: nobody reads or
--                          writes it directly.
--   help_chat_take()       only the website's server may call it (secret key).
--                          Answers 'ok' (and counts it), 'slow' (this visitor
--                          has asked enough), 'busy' (everyone together has)
--                          or 'bad' (not a scrambled visitor value).

create table public.help_chat_hits (
  visitor    text not null check (visitor ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);
create index help_chat_hits_visitor_idx on public.help_chat_hits (visitor, created_at);
create index help_chat_hits_at_idx on public.help_chat_hits (created_at);
alter table public.help_chat_hits enable row level security;
revoke all on public.help_chat_hits from anon, authenticated;
grant all on public.help_chat_hits to service_role;

create or replace function public.help_chat_take(p_visitor text, p_per_10min int default 12, p_per_day int default 40, p_total int default 1500) returns text
language plpgsql security definer set search_path = public as $$
begin
  if p_visitor is null or p_visitor !~ '^[0-9a-f]{64}$' then return 'bad'; end if;
  -- One at a time for each visitor, or a burst would all be counted before any was written down.
  perform pg_advisory_xact_lock(hashtextextended(p_visitor, 1));
  delete from public.help_chat_hits where created_at < now() - interval '24 hours';
  if (select count(*) from public.help_chat_hits where visitor = p_visitor and created_at > now() - interval '10 minutes') >= p_per_10min
     or (select count(*) from public.help_chat_hits where visitor = p_visitor) >= p_per_day then
    return 'slow';
  end if;
  if (select count(*) from public.help_chat_hits) >= p_total then return 'busy'; end if;
  insert into public.help_chat_hits (visitor) values (p_visitor);
  return 'ok';
end $$;
revoke all on function public.help_chat_take(text, int, int, int) from public, anon, authenticated;
grant execute on function public.help_chat_take(text, int, int, int) to service_role;
