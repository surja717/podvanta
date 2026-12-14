-- Podly Phase 3: Atomic Availability Save RPC
-- Do not modify 0001_initial_schema.sql or 0002_booking_rpcs.sql.

create or replace function public.save_podcast_availability(
  p_podcast_id uuid,
  p_duration_minutes integer,
  p_notice_hours integer,
  p_buffer_minutes integer,
  p_rules jsonb
)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_elem jsonb;
  v_weekday integer;
  v_start_text text;
  v_end_text text;
  v_start_time time;
  v_end_time time;
begin
  if v_uid is null then
    raise exception 'Authentication required.' using errcode = '42501';
  end if;

  if p_podcast_id is null then
    raise exception 'Podcast ID is required.' using errcode = '22023';
  end if;

  if not exists (
    select 1
    from public.podcasts p
    where p.id = p_podcast_id and p.host_id = v_uid
  ) then
    raise exception 'Podcast not found or access denied.' using errcode = '42501';
  end if;

  if p_duration_minutes is null
     or p_duration_minutes not in (30, 45, 60) then
    raise exception 'Meeting duration must be 30, 45, or 60 minutes.'
      using errcode = '22023';
  end if;

  if p_notice_hours is null or p_notice_hours < 0 then
    raise exception 'Notice hours must be 0 or greater.' using errcode = '22023';
  end if;

  if p_buffer_minutes is null or p_buffer_minutes < 0 or p_buffer_minutes > 120 then
    raise exception 'Buffer minutes must be between 0 and 120.' using errcode = '22023';
  end if;

  if p_rules is null or pg_catalog.jsonb_typeof(p_rules) <> 'array' then
    raise exception 'Availability rules must be a JSON array.' using errcode = '22023';
  end if;

  -- Validate every rule element
  for v_elem in select * from pg_catalog.jsonb_array_elements(p_rules)
  loop
    if pg_catalog.jsonb_typeof(v_elem) <> 'object' then
      raise exception 'Each availability rule must be a JSON object.' using errcode = '22023';
    end if;

    v_weekday := (v_elem->>'weekday')::integer;
    if v_weekday is null or v_weekday < 0 or v_weekday > 6 then
      raise exception 'Weekday must be between 0 and 6.' using errcode = '22023';
    end if;

    v_start_text := v_elem->>'start_time';
    v_end_text := v_elem->>'end_time';
    if coalesce(v_start_text, '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
       or coalesce(v_end_text, '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then
      raise exception 'Times must be in HH:MM format.' using errcode = '22023';
    end if;

    v_start_time := v_start_text::time;
    v_end_time := v_end_text::time;
    if v_end_time <= v_start_time then
      raise exception 'End time must be later than start time.' using errcode = '22023';
    end if;
  end loop;

  -- Reject duplicate or overlapping intervals on the same weekday
  if exists (
    with parsed as (
      select
        (x.elem->>'weekday')::integer as weekday,
        (x.elem->>'start_time')::time as start_time,
        (x.elem->>'end_time')::time as end_time,
        row_number() over () as rn
      from pg_catalog.jsonb_array_elements(p_rules) as x(elem)
    )
    select 1
    from parsed a
    join parsed b
      on a.weekday = b.weekday
     and a.rn < b.rn
     and a.start_time < b.end_time
     and b.start_time < a.end_time
  ) then
    raise exception 'Availability intervals on the same weekday cannot overlap or duplicate.' using errcode = '22023';
  end if;

  -- Atomic update + replace
  update public.podcasts
  set duration_minutes = p_duration_minutes,
      notice_hours = p_notice_hours,
      buffer_minutes = p_buffer_minutes,
      updated_at = pg_catalog.now()
  where id = p_podcast_id and host_id = v_uid;

  delete from public.availability_rules
  where podcast_id = p_podcast_id;

  if pg_catalog.jsonb_array_length(p_rules) > 0 then
    insert into public.availability_rules (podcast_id, weekday, start_time, end_time, is_active)
    select
      p_podcast_id,
      (x.elem->>'weekday')::smallint,
      (x.elem->>'start_time')::time,
      (x.elem->>'end_time')::time,
      true
    from pg_catalog.jsonb_array_elements(p_rules) as x(elem);
  end if;
end;
$$;

revoke all on function public.save_podcast_availability(uuid, integer, integer, integer, jsonb) from public, anon, authenticated;
grant execute on function public.save_podcast_availability(uuid, integer, integer, integer, jsonb) to authenticated;
