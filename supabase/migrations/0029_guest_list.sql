-- 0029: the guest list, from the start of planning, and group links
-- (owner, 14 December 2026; docs/PLAN-guest-list.md, stage 1). Safe to run twice.
--   guest_lists, guest_list_entries: a host's names before they are invitations.
--     Only the person who made the list sees it.
--   use_guest_list(): moves a list into the event's Who's invited, in one go.
--   A group link: one link a group's contact passes round. Every family's reply
--     is its own, labelled with the group (team_name).
--   data_cleanup(): also removes lists unused for 12 months.

create table if not exists public.guest_lists (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  event_id   uuid references public.events(id) on delete cascade,   -- set once published with a shared or open link
  event_type text check (event_type ~ '^[a-z_]+$' and char_length(event_type) <= 40),
  title      text check (char_length(title) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists guest_lists_owner_idx on public.guest_lists (owner_id);
create index if not exists guest_lists_event_idx on public.guest_lists (event_id);

create table if not exists public.guest_list_entries (
  id         uuid primary key,                       -- made on the phone, so saving twice never makes two
  list_id    uuid not null references public.guest_lists(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 120),   -- a group: who will share it
  party_size smallint not null default 1 check (party_size between 1 and 500),
  group_name text check (char_length(group_name) between 1 and 80),       -- set for a group only
  note       text check (char_length(note) <= 300),                        -- only the host sees it
  position   bigint not null default 0,            -- the order added (a time in milliseconds)
  created_at timestamptz not null default now()
);
create index if not exists guest_list_entries_list_idx on public.guest_list_entries (list_id, position);

drop trigger if exists guest_lists_touch on public.guest_lists;
create trigger guest_lists_touch before update on public.guest_lists
  for each row execute function public.touch_updated_at();

-- Safety limits: 20 lists a person, 2,000 entries a list.
create or replace function public.guest_list_limits() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_table_name = 'guest_lists' then
    if not exists (select 1 from public.guest_lists where id = new.id)
       and (select count(*) from public.guest_lists where owner_id = new.owner_id) >= 20 then
      raise exception 'too many guest lists';
    end if;
  elsif not exists (select 1 from public.guest_list_entries where id = new.id)
        and (select count(*) from public.guest_list_entries where list_id = new.list_id) >= 2000 then
    raise exception 'guest list is full';
  end if;
  return new;
end $$;
drop trigger if exists guest_lists_limit on public.guest_lists;
create trigger guest_lists_limit before insert on public.guest_lists
  for each row execute function public.guest_list_limits();
drop trigger if exists guest_list_entries_limit on public.guest_list_entries;
create trigger guest_list_entries_limit before insert on public.guest_list_entries
  for each row execute function public.guest_list_limits();

alter table public.guest_lists        enable row level security;
alter table public.guest_list_entries enable row level security;

drop policy if exists lists_own on public.guest_lists;
create policy lists_own on public.guest_lists for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid() and (event_id is null or public.is_event_host(event_id, 'co_host')));
drop policy if exists list_entries_own on public.guest_list_entries;
create policy list_entries_own on public.guest_list_entries for all to authenticated
  using (exists (select 1 from public.guest_lists l where l.id = list_id and l.owner_id = auth.uid()))
  with check (exists (select 1 from public.guest_lists l where l.id = list_id and l.owner_id = auth.uid()));

revoke all on public.guest_lists, public.guest_list_entries from anon, authenticated;
grant select, insert, update, delete on public.guest_lists, public.guest_list_entries to authenticated;
grant all on public.guest_lists, public.guest_list_entries to service_role;

-- The list becomes personal invitations and is gone, all or nothing.
create or replace function public.use_guest_list(p_list uuid, p_event uuid) returns integer
language plpgsql volatile security definer set search_path = public as $$
declare
  v_count integer;
begin
  if not public.is_event_host(p_event, 'co_host') then raise exception 'not your event'; end if;
  -- Locked, so two taps can't move it twice.
  perform 1 from public.guest_lists where id = p_list and owner_id = auth.uid() for update;
  if not found then return 0; end if;
  insert into public.guest_crm (event_id, full_name, party_size, team_name, rsvp_status, source, guest_metadata, created_at)
  select p_event, x.name, x.party_size, x.group_name, 'invited', 'host',
         case when x.group_name is not null then '{"group_link": true}'::jsonb else '{}'::jsonb end
           || case when x.note is not null then jsonb_build_object('note', x.note) else '{}'::jsonb end,
         now() + (row_number() over (order by x.position, x.created_at, x.id)) * interval '1 millisecond'
    from public.guest_list_entries x where x.list_id = p_list;
  get diagnostics v_count = row_count;
  delete from public.guest_lists where id = p_list;
  return v_count;
end $$;
revoke execute on function public.use_guest_list(uuid, uuid) from public, anon;
grant execute on function public.use_guest_list(uuid, uuid) to authenticated;

-- Replies: as 0028, and a group link takes a new reply each time.
create or replace function public.submit_rsvp(p_type text, p_slug text, p_token text, p_reply jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  e public.events;
  f public.feature_toggles;
  g public.guest_crm;
  w public.guest_crm;
  v_name   text := btrim(coalesce(p_reply->>'name', ''));
  v_status text := coalesce(p_reply->>'status', '');
  v_note   text := nullif(btrim(coalesce(p_reply->>'note', '')), '');
  v_food   jsonb;   -- null: not sent, keep what was there
  v_gift   boolean; -- null: not sent, keep what was there
  v_meta   jsonb;
  v_size   int;
  v_limit  int;
  v_people int;
  v_coming int;
  v_final  public.rsvp_status;
  v_via    text := coalesce(p_reply->>'via', '');   -- the group link the page was opened with
  grp      public.guest_crm;
begin
  if jsonb_typeof(p_reply) is distinct from 'object' or v_status not in ('attending', 'maybe', 'declined') then
    return jsonb_build_object('ok', false, 'reason', 'bad_reply');
  end if;
  if char_length(v_name) not between 1 and 80 then
    return jsonb_build_object('ok', false, 'reason', 'name');
  end if;
  begin
    v_size := coalesce((p_reply->>'party_size')::int, 1);
  exception when others then
    v_size := 0;
  end;
  if v_size not between 1 and 20 then
    return jsonb_build_object('ok', false, 'reason', 'party_size');
  end if;
  if char_length(coalesce(v_note, '')) > 280 then
    return jsonb_build_object('ok', false, 'reason', 'note');
  end if;
  if p_reply ? 'food' then
    if jsonb_typeof(p_reply->'food') is distinct from 'array' or jsonb_array_length(p_reply->'food') > 20 then
      return jsonb_build_object('ok', false, 'reason', 'bad_reply');
    end if;
    -- Only the known needs, each once, in the form's order.
    select coalesce(jsonb_agg(k order by n), '[]'::jsonb) into v_food
      from unnest(array['vegetarian', 'vegan', 'halal', 'gluten_free', 'nut_allergy', 'dairy_free']) with ordinality as a(k, n)
      where p_reply->'food' ? k;
  end if;
  if p_reply ? 'gift' and jsonb_typeof(p_reply->'gift') is distinct from 'boolean' then
    return jsonb_build_object('ok', false, 'reason', 'bad_reply');
  end if;
  if v_status <> 'declined' then
    v_gift := false;                                   -- only a "can't come" reply can carry a gift
  elsif p_reply ? 'gift' then
    v_gift := (p_reply->>'gift')::boolean;
  end if;

  -- Lock the event, so two replies can never both take the last place.
  select * into e from public.events where event_type = p_type and slug = p_slug and status <> 'draft' for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no_event'); end if;
  if public.stage(e) <> 'pre' then return jsonb_build_object('ok', false, 'reason', 'closed'); end if;
  select * into f from public.feature_toggles where event_id = e.id;
  if not coalesce(f.rsvp, true) then return jsonb_build_object('ok', false, 'reason', 'closed'); end if;

  if coalesce(p_token, '') <> '' then
    select * into g from public.guest_crm where event_id = e.id and invite_token = p_token;
  end if;
  -- A group link holds no reply of its own: each family's answer is a new one,
  -- labelled with the group. Coming back with their own token changes theirs.
  if g.guest_metadata->>'group_link' = 'true' then
    grp := g;
    g := null;
  elsif v_via <> '' then
    select * into grp from public.guest_crm
     where event_id = e.id and invite_token = v_via and guest_metadata->>'group_link' = 'true';
  end if;
  if e.is_private and g.id is null and grp.id is null then return jsonb_build_object('ok', false, 'reason', 'private'); end if;

  if g.id is null then
    if (select count(*) from public.guest_crm where event_id = e.id and source = 'rsvp_form'
          and created_at > now() - interval '10 minutes') >= 60
       or (select count(*) from public.guest_crm where event_id = e.id and source = 'rsvp_form') >= 2000 then
      return jsonb_build_object('ok', false, 'reason', 'busy');
    end if;
  end if;

  -- Numbers so far, not counting this guest's earlier reply.
  select coalesce(sum(party_size) filter (where rsvp_status in ('attending', 'maybe')), 0),
         coalesce(sum(party_size) filter (where rsvp_status = 'attending'), 0)
    into v_people, v_coming
    from public.guest_crm where event_id = e.id and id is distinct from g.id;
  select p.guest_limit + e.extra_guests into v_limit from public.plans p where p.key = e.plan;

  v_final := v_status::public.rsvp_status;
  if v_status in ('attending', 'maybe') and v_limit is not null and v_people + v_size > floor(v_limit * 1.1) then
    return jsonb_build_object('ok', false, 'reason', 'full');
  end if;
  if v_status = 'attending' and e.venue_capacity is not null and v_coming + v_size > e.venue_capacity then
    -- Someone already coming who asks for more places keeps what they had.
    if g.rsvp_status = 'attending' then return jsonb_build_object('ok', false, 'reason', 'no_more_room'); end if;
    v_final := 'waitlist';
  end if;

  -- What the host's notes hold for this guest: food needs and the gift note, each changed only if sent.
  v_meta := coalesce(g.guest_metadata, '{}'::jsonb);
  if v_food is not null then v_meta := v_meta || jsonb_build_object('food', v_food); end if;
  if v_gift is true then v_meta := v_meta || jsonb_build_object('gift', true);
  elsif v_gift is false then v_meta := v_meta - 'gift';
  end if;

  if grp.id is not null and coalesce(g.source, 'rsvp_form') = 'rsvp_form' then
    v_meta := v_meta || jsonb_build_object('group_id', grp.id);
  end if;

  if g.id is null then
    insert into public.guest_crm (event_id, full_name, party_size, rsvp_status, rsvp_at, rsvp_note, source, guest_metadata, team_name)
    values (e.id, v_name, v_size, v_final, now(), v_note, 'rsvp_form', v_meta, grp.team_name)
    returning * into g;
  else
    update public.guest_crm set
      full_name      = case when g.source = 'rsvp_form' then v_name else full_name end,  -- the host's spelling stays
      party_size     = v_size,
      rsvp_status    = v_final,
      rsvp_at        = case when rsvp_status is distinct from v_final then now() else coalesce(rsvp_at, now()) end,
      rsvp_note      = v_note,
      guest_metadata = v_meta,
      team_name      = case when g.source = 'rsvp_form' then coalesce(team_name, grp.team_name) else team_name end
    where id = g.id
    returning * into g;
  end if;

  -- Places freed: the waiting list moves up, in the order people replied.
  if e.venue_capacity is not null then
    for w in select * from public.guest_crm where event_id = e.id and rsvp_status = 'waitlist' order by rsvp_at, created_at loop
      select coalesce(sum(party_size), 0) into v_coming from public.guest_crm where event_id = e.id and rsvp_status = 'attending';
      exit when v_coming + w.party_size > e.venue_capacity;
      update public.guest_crm set rsvp_status = 'attending' where id = w.id;
      if w.id = g.id then g.rsvp_status := 'attending'; end if;
    end loop;
  end if;

  return jsonb_build_object('ok', true, 'status', g.rsvp_status, 'name', g.full_name,
                            'party_size', g.party_size, 'token', g.invite_token);
end $$;

revoke execute on function public.submit_rsvp(text, text, text, jsonb) from public;
grant execute on function public.submit_rsvp(text, text, text, jsonb) to anon, authenticated, service_role;

-- The guest page: as 0007, and a group link greets the group.
create or replace function public.public_event(p_type text, p_slug text, p_token text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  e public.events;
  g public.guest_crm;
  f public.feature_toggles;
  s public.lifecycle_stage;
begin
  select * into e from public.events where event_type = p_type and slug = p_slug and status <> 'draft';
  if not found then return null; end if;

  if p_token is not null then
    select * into g from public.guest_crm where event_id = e.id and invite_token = p_token;
  end if;

  s := public.stage(e);
  if s in ('expired', 'cancelled') then
    return jsonb_build_object('stage', s, 'title', e.title);
  end if;
  if e.is_private and g.id is null then
    return jsonb_build_object('stage', s, 'private', true);
  end if;

  select * into f from public.feature_toggles where event_id = e.id;

  return jsonb_build_object(
    'stage', s,
    'event', jsonb_build_object(
      'type', e.event_type, 'slug', e.slug, 'short_code', e.short_code,
      'title', e.title, 'host_names', e.host_names,
      'timezone', e.timezone, 'starts_at', e.starts_at, 'ends_at', e.ends_at,
      'venue_name', e.venue_name, 'venue_address', e.venue_address, 'venue_lat', e.venue_lat, 'venue_lng', e.venue_lng,
      'parking', e.parking, 'parking_note', e.parking_note,
      'organiser_name', e.organiser_name, 'organiser_type', e.organiser_type, 'for_profit', e.for_profit,
      'charity_number', e.charity_number, 'organiser_contact', e.organiser_contact,
      'is_demo', e.is_demo,
      'card_headline', e.card_headline, 'card_invite_body', e.card_invite_body,
      'landing_page_story', e.landing_page_story, 'guest_note_box', e.guest_note_box,
      'post_event_thank_you', case when s = 'post' then e.post_event_thank_you end,
      'languages', to_jsonb(e.languages),
      'translations', case when s = 'post' then e.copy_translations else
        (select coalesce(jsonb_object_agg(l.lang, l.box - 'post_event_thank_you'), '{}'::jsonb)
           from jsonb_each(e.copy_translations) as l(lang, box)) end,
      'scale', e.scale,
      'theme', e.theme, 'palette', e.palette, 'primary_color', e.primary_color,
      'text_style', e.text_style, 'border', e.border, 'photo_style', e.photo_style, 'motion', e.motion,
      'effect', e.effect,
      'cover_image_key', e.cover_image_key, 'cover_fit', e.cover_fit, 'share_image_key', e.share_image_key,
      'hero_keys', to_jsonb(e.hero_keys), 'hero_motion', e.hero_motion,
      'hide_branding', (select p.hide_branding from public.plans p where p.key = e.plan)),
    'people', coalesce((
      select jsonb_agg(jsonb_build_object('role', p.role, 'relation', p.relation, 'names', p.names,
                                          'names_local', p.names_local, 'photo_key', p.photo_key)
             order by p.role desc, p.sort_order)
      from public.event_people p where p.event_id = e.id), '[]'::jsonb),
    'features', (select to_jsonb(ft) - 'event_id' - 'updated_at' from public.feature_toggles ft where ft.event_id = e.id),
    'sub_events', case when coalesce(f.schedule, true) then coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', se.id, 'title', se.title, 'kind', se.kind, 'starts_at', se.starts_at, 'ends_at', se.ends_at,
               'venue_name', se.venue_name, 'venue_address', se.venue_address, 'venue_lat', se.venue_lat, 'venue_lng', se.venue_lng,
               'description', se.description, 'dress_code', se.dress_code,
               'menu', case when coalesce(f.menu, true) and se.kind = 'meal' then se.details->'menu' end)
             order by se.starts_at, se.sort_order)
      from public.sub_events se
      where se.event_id = e.id
        and (not se.invite_only
             or exists (select 1 from public.sub_event_guests sg where sg.sub_event_id = se.id and sg.guest_id = g.id))
    ), '[]'::jsonb) else '[]'::jsonb end,
    -- A group link greets the group by its name, and holds nobody's reply.
    'guest', case when g.id is null then null
      when g.guest_metadata->>'group_link' = 'true' then jsonb_build_object(
        'name', g.team_name, 'group', true, 'rsvp_status', 'invited', 'party_size', 1)
      else jsonb_build_object('name', g.full_name, 'rsvp_status', g.rsvp_status, 'party_size', g.party_size) end
  );
end $$;

-- Deletion: as 0027, and unused guest lists.
create or replace function public.data_cleanup(p_apply boolean default false, p_limit integer default 20)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_cutoff  timestamptz := now() - interval '30 days';
  v_old     timestamptz := now() - interval '12 months';
  v_ids     uuid[];
  v_events  jsonb;
  v_due     integer;
  v_enq     integer;
  v_deleted integer := 0;
  v_enq_deleted integer := 0;
  v_lists   integer;
  v_lists_deleted integer := 0;
begin
  select count(*) into v_due from public.events e
   where not e.is_demo and public.page_ended_at(e) <= v_cutoff;

  select coalesce(array_agg(x.id), '{}'), coalesce(jsonb_agg(jsonb_build_object(
           'id', x.id, 'type', x.event_type, 'ended', x.ended,
           'replies', (select count(*) from public.guest_crm g where g.event_id = x.id),
           'photos',  (select count(*) from public.event_photos p where p.event_id = x.id)
         ) order by x.ended), '[]'::jsonb)
    into v_ids, v_events
    from (select e.id, e.event_type, public.page_ended_at(e) as ended
            from public.events e
           where not e.is_demo and public.page_ended_at(e) <= v_cutoff
           order by public.page_ended_at(e)
           limit least(greatest(coalesce(p_limit, 20), 0), 100)) x;

  select count(*) into v_enq from public.enquiries where coalesce(replied_at, created_at) < v_old;

  -- A guest list never used: 12 months after its last change (owner, 14 Dec 2026).
  select count(*) into v_lists from public.guest_lists where updated_at < v_old;

  if p_apply then
    delete from public.guest_lists where updated_at < v_old;
    get diagnostics v_lists_deleted = row_count;
    delete from public.events e
     where e.id = any (v_ids) and not e.is_demo and public.page_ended_at(e) <= v_cutoff;
    get diagnostics v_deleted = row_count;
    delete from public.enquiries where coalesce(replied_at, created_at) < v_old;
    get diagnostics v_enq_deleted = row_count;
  end if;

  return jsonb_build_object('due', v_due, 'events', v_events, 'deleted', v_deleted,
                            'enquiries', v_enq, 'enquiries_deleted', v_enq_deleted,
                            'lists', v_lists, 'lists_deleted', v_lists_deleted);
end $$;
revoke execute on function public.data_cleanup(boolean, integer) from public, anon, authenticated;
grant execute on function public.data_cleanup(boolean, integer) to service_role;
