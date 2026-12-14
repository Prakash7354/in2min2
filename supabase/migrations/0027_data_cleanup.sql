-- 0027: automatic deletion (owner, 14 December 2026; docs/PLAN-deletion.md).
-- The privacy notice and terms promise: everything about an event goes 30 days
-- after its page closes, and contact messages after 12 months. A page closes at
-- the earliest of: its time running out, the host closing it, or the host
-- cancelling it. Nothing is deleted by running this file: the Worker's nightly
-- job calls data_cleanup(), and only deletes when told to (DELETE_DATA).

-- 1. When an event was cancelled, and a closing time a wrong phone clock can't move.
alter table public.events add column if not exists cancelled_at timestamptz;  -- server only

create or replace function public.events_end_times() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.status <> 'cancelled' then
    new.cancelled_at := null;                 -- published again: no longer due
  elsif new.cancelled_at is null then
    new.cancelled_at := now();
  end if;
  -- A host's "close" is stamped by the server: a phone set to the wrong date
  -- must not bring the deletion forward.
  if new.closed_at is not null and current_user in ('anon', 'authenticated')
     and (tg_op = 'INSERT' or new.closed_at is distinct from old.closed_at) then
    new.closed_at := now();
  end if;
  return new;
end $$;

drop trigger if exists events_end_times on public.events;
create trigger events_end_times before insert or update on public.events
  for each row execute function public.events_end_times();

-- Events cancelled before today: their last change is the best date we have.
update public.events set cancelled_at = updated_at where status = 'cancelled' and cancelled_at is null;

-- 2. When the page closed (least() skips the empty ones).
create or replace function public.page_ended_at(e public.events) returns timestamptz
language sql immutable set search_path = public as $$
  select least(e.hosting_until, e.closed_at, e.cancelled_at)
$$;
revoke execute on function public.page_ended_at(public.events) from public, anon, authenticated;
grant execute on function public.page_ended_at(public.events) to service_role;

-- 3. What is due, and (only with p_apply) deleting it. The demo is never touched.
-- Everything belonging to an event goes with it (on delete cascade). The answer
-- carries no names: it is emailed to the owner.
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

  if p_apply then
    delete from public.events e
     where e.id = any (v_ids) and not e.is_demo and public.page_ended_at(e) <= v_cutoff;
    get diagnostics v_deleted = row_count;
    delete from public.enquiries where coalesce(replied_at, created_at) < v_old;
    get diagnostics v_enq_deleted = row_count;
  end if;

  return jsonb_build_object('due', v_due, 'events', v_events, 'deleted', v_deleted,
                            'enquiries', v_enq, 'enquiries_deleted', v_enq_deleted);
end $$;
revoke execute on function public.data_cleanup(boolean, integer) from public, anon, authenticated;
grant execute on function public.data_cleanup(boolean, integer) to service_role;
