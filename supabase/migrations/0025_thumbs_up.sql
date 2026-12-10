-- 👍 joins the emojis guests can send (owner, 10 Dec 2026). The table and
-- post_cheer() each keep the list; the older emojis stay, so comments already
-- sent still show. Safe to run twice.

alter table public.event_cheers drop constraint if exists event_cheers_emoji_check;
alter table public.event_cheers add constraint event_cheers_emoji_check
  check (emoji in ('clap', 'love', 'party', 'wow', 'laugh', 'fire', 'pray', 'tears', 'like'));

create or replace function public.post_cheer(p_type text, p_slug text, p_token text, p_device text,
  p_name text, p_body text, p_emoji text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  e        public.events;
  r        jsonb;
  v_body   text := nullif(btrim(coalesce(p_body, '')), '');
  v_name   text := nullif(btrim(coalesce(p_name, '')), '');
  v_emoji  text := nullif(btrim(coalesce(p_emoji, '')), '');
  v_status text;
  v_id     uuid;
begin
  if coalesce(p_device, '') !~ '^[a-z0-9]{16,40}$'
     or (v_body is null and v_emoji is null)
     or char_length(coalesce(v_body, '')) > 140 or char_length(coalesce(v_name, '')) > 40
     or (v_emoji is not null and v_emoji not in ('clap', 'love', 'party', 'wow', 'laugh', 'fire', 'pray', 'tears', 'like')) then
    return jsonb_build_object('ok', false, 'reason', 'bad');
  end if;
  select * into e from public.events where event_type = p_type and slug = p_slug and status <> 'draft';
  if not found then return jsonb_build_object('ok', false, 'reason', 'no_event'); end if;
  if public.stage(e) in ('expired', 'cancelled') then return jsonb_build_object('ok', false, 'reason', 'closed'); end if;
  if not public.photo_access(e, p_token) then return jsonb_build_object('ok', false, 'reason', 'private'); end if;
  r := public.cheer_rules(e);
  if not (r->>'on')::boolean then return jsonb_build_object('ok', false, 'reason', 'off'); end if;
  if not (r->>'open')::boolean then return jsonb_build_object('ok', false, 'reason', 'not_open'); end if;
  -- Each phone: 20 comments and 80 cheers in all per 10 minutes; each event: 5,000.
  if (v_body is not null and (select count(*) from public.event_cheers
        where event_id = e.id and device = p_device and body is not null and created_at > now() - interval '10 minutes') >= 20)
     or (select count(*) from public.event_cheers where event_id = e.id and device = p_device and created_at > now() - interval '10 minutes') >= 80
     or (select count(*) from public.event_cheers where event_id = e.id and created_at > now() - interval '10 minutes') >= 5000 then
    return jsonb_build_object('ok', false, 'reason', 'busy');
  end if;
  v_status := case when v_body is not null and (r->>'approve_first')::boolean then 'waiting' else 'shown' end;
  insert into public.event_cheers (event_id, device, name, body, emoji, status)
    values (e.id, p_device, v_name, v_body, v_emoji, v_status) returning id into v_id;
  return jsonb_build_object('ok', true, 'id', v_id, 'status', v_status);
end $$;
