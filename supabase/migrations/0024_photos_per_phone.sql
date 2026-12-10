-- 0024: photos from each phone (owner, 10 December 2026).
-- Each phone can add 3 photos unless the host chooses 1, 5 or 10 in
-- Photos › Rules (feature_toggles.settings.photo_wall.per_guest). It is never
-- more than the plan allows (plans.photos_per_guest). Before this, a phone got
-- the plan's whole share (20 on a festive page), so a few guests could fill it.
-- Photos already on a wall stay.
--
-- Run once in Supabase › SQL Editor › New query › paste › Run.

-- The same rule as lib/photos.ts (perPhoneChoice): change both together.
create or replace function public.per_phone(p_event uuid, p_plan_limit integer) returns integer
language sql stable security definer set search_path = public as $$
  select least(
    coalesce((select case when f.settings #> '{photo_wall,per_guest}' in ('1'::jsonb, '3'::jsonb, '5'::jsonb, '10'::jsonb)
                          then (f.settings #>> '{photo_wall,per_guest}')::integer end
              from public.feature_toggles f where f.event_id = p_event), 3),
    p_plan_limit)
$$;
revoke execute on function public.per_phone(uuid, integer) from public, anon, authenticated;
grant execute on function public.per_phone(uuid, integer) to service_role;

create or replace function public.add_photo(p_type text, p_slug text, p_token text, p_device text, p_name text,
  p_width integer, p_height integer, p_bytes integer)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  e public.events;
  r jsonb;
  p public.plans;
  v_name   text := nullif(btrim(coalesce(p_name, '')), '');
  v_all    int;
  v_mine   int;
  v_share  int;
  v_id     uuid;
  v_secret text := encode(extensions.gen_random_bytes(16), 'hex');
begin
  if coalesce(p_device, '') !~ '^[a-z0-9]{16,40}$'
     or coalesce(p_width, 0) not between 16 and 4096 or coalesce(p_height, 0) not between 16 and 4096
     or coalesce(p_bytes, 0) not between 1 and 4194304 or char_length(coalesce(v_name, '')) > 60 then
    return jsonb_build_object('ok', false, 'reason', 'bad_photo');
  end if;

  -- Lock the event, so two phones can never both take the last place.
  select * into e from public.events where event_type = p_type and slug = p_slug and status <> 'draft' for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no_event'); end if;
  if not public.photo_access(e, p_token) then return jsonb_build_object('ok', false, 'reason', 'private'); end if;
  r := public.photo_rules(e);
  if not (r->>'on')::boolean then return jsonb_build_object('ok', false, 'reason', 'off'); end if;
  if not (r->>'open')::boolean then return jsonb_build_object('ok', false, 'reason', 'closed'); end if;

  if (select count(*) from public.event_photos where event_id = e.id and created_at > now() - interval '10 minutes') >= 300 then
    return jsonb_build_object('ok', false, 'reason', 'busy');
  end if;
  select * into p from public.plans where key = e.plan;
  select count(*), count(*) filter (where device = p_device) into v_all, v_mine
    from public.event_photos
    where event_id = e.id and (status <> 'uploading' or created_at > now() - interval '1 hour');
  if p.photo_limit is not null and v_all >= p.photo_limit then
    return jsonb_build_object('ok', false, 'reason', 'full');
  end if;
  v_share := public.per_phone(e.id, p.photos_per_guest);
  if v_mine >= v_share then
    return jsonb_build_object('ok', false, 'reason', 'your_share', 'per_guest', v_share);
  end if;

  insert into public.event_photos (event_id, width, height, bytes, added_by, device, upload_secret)
  values (e.id, p_width, p_height, p_bytes, v_name, p_device, v_secret)
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id, 'event_id', e.id, 'secret', v_secret,
                            'left', v_share - v_mine - 1);
end $$;

create or replace function public.public_photos(p_type text, p_slug text, p_token text default null,
  p_device text default null, p_before timestamptz default null, p_limit integer default 60)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  e public.events;
  s public.lifecycle_stage;
  r jsonb;
  p public.plans;
  v_dev text := case when p_device ~ '^[a-z0-9]{16,40}$' then p_device end;
begin
  select * into e from public.events where event_type = p_type and slug = p_slug and status <> 'draft';
  if not found then return null; end if;
  s := public.stage(e);
  if s in ('expired', 'cancelled') then return jsonb_build_object('stage', s, 'title', e.title); end if;
  if not public.photo_access(e, p_token) then return jsonb_build_object('stage', s, 'private', true); end if;
  r := public.photo_rules(e);
  select * into p from public.plans where key = e.plan;

  return jsonb_build_object(
    'stage', s,
    'event', jsonb_build_object('id', e.id, 'type', e.event_type, 'slug', e.slug, 'short_code', e.short_code,
      'title', e.title, 'headline', e.card_headline, 'scale', e.scale, 'palette', e.palette,
      'primary_color', e.primary_color, 'text_style', e.text_style, 'private', e.is_private,
      'sensitive', coalesce((select t.sensitive from public.event_types t where t.key = e.event_type), false)),
    'rules', r,
    'limit', p.photo_limit,
    'per_guest', public.per_phone(e.id, p.photos_per_guest),
    'shown', (select count(*) from public.event_photos where event_id = e.id and status = 'shown'),
    'photos', case when (r->>'on')::boolean then coalesce((
      select jsonb_agg(jsonb_build_object('id', x.id, 'w', x.width, 'h', x.height, 'by', x.added_by, 'at', x.ready_at,
                                          'loves', x.love_count, 'fav', x.favourite,
                                          'pg', (select coalesce(nullif(btrim(g.business), ''), g.name) from public.event_photographers g where g.id = x.photographer_id),
                                          'mine', v_dev is not null and exists (select 1 from public.photo_loves l where l.photo_id = x.id and l.device = v_dev))
                       order by x.ready_at desc)
      from (select * from public.event_photos
            where event_id = e.id and status = 'shown' and (p_before is null or ready_at < p_before)
            order by ready_at desc
            limit least(greatest(coalesce(p_limit, 60), 1), 200)) x), '[]'::jsonb) else '[]'::jsonb end,
    -- The hosts' favourites and the most-loved photos, wherever they are in
    -- the list, so the wheel can bring them round more often (0008).
    'featured', case when (r->>'on')::boolean then coalesce((
      select jsonb_agg(jsonb_build_object('id', y.id, 'w', y.width, 'h', y.height, 'by', y.added_by, 'at', y.ready_at,
                                          'loves', y.love_count, 'fav', y.favourite,
                                          'pg', (select coalesce(nullif(btrim(g.business), ''), g.name) from public.event_photographers g where g.id = y.photographer_id),
                                          'mine', v_dev is not null and exists (select 1 from public.photo_loves l where l.photo_id = y.id and l.device = v_dev))
                       order by y.favourite desc, y.love_count desc, y.ready_at desc)
      from (select * from public.event_photos
            where event_id = e.id and status = 'shown' and (favourite or love_count > 0)
            order by favourite desc, love_count desc, ready_at desc
            limit 24) y), '[]'::jsonb) else '[]'::jsonb end,
    -- The event's photographers, for the "Book them" card (0009): only those
    -- still switched on who have a photo on the wall.
    'photographers', coalesce((
      select jsonb_agg(jsonb_build_object('name', g.name, 'business', g.business, 'link', g.link,
                                          'photos', (select count(*) from public.event_photos ph where ph.photographer_id = g.id and ph.status = 'shown'))
                       order by g.created_at)
      from public.event_photographers g
      where g.event_id = e.id and g.active
        and exists (select 1 from public.event_photos ph where ph.photographer_id = g.id and ph.status = 'shown')), '[]'::jsonb),
    'mine', case when v_dev is null then null else jsonb_build_object(
      'added', (select count(*) from public.event_photos where event_id = e.id and device = v_dev
                  and (status <> 'uploading' or created_at > now() - interval '1 hour')),
      'waiting', (select count(*) from public.event_photos where event_id = e.id and device = v_dev and status = 'waiting')) end
  );
end $$;
