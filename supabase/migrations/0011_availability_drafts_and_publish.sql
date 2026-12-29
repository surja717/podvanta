-- Availability 2.0: Persistent Drafts + Atomic Publish (Weekly Rules + Specific Date Overrides)

create table if not exists public.availability_drafts (
  id uuid primary key default gen_random_uuid(),
  podcast_id uuid not null unique references public.podcasts(id) on delete cascade,
  host_id uuid not null references auth.users(id) on delete cascade,
  duration_minutes integer not null default 45,
  notice_hours integer not null default 24,
  buffer_minutes integer not null default 15,
  weekly_rules jsonb not null default '[]'::jsonb,
  exceptions jsonb not null default '[]'::jsonb,
  revision bigint not null default 1,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create index if not exists idx_availability_drafts_host_podcast
  on public.availability_drafts(host_id, podcast_id);

alter table public.availability_drafts enable row level security;

drop policy if exists "Hosts can manage own availability drafts" on public.availability_drafts;
create policy "Hosts can manage own availability drafts"
  on public.availability_drafts
  for all
  to authenticated
  using (
    host_id = auth.uid()
    and exists (
      select 1
      from public.podcasts p
      where p.id = podcast_id
        and p.host_id = auth.uid()
    )
  )
  with check (
    host_id = auth.uid()
    and exists (
      select 1
      from public.podcasts p
      where p.id = podcast_id
        and p.host_id = auth.uid()
    )
  );

revoke all on public.availability_drafts from public, anon;
grant select, insert, update, delete on public.availability_drafts to authenticated;

-- Atomic publish RPC for Availability 2.0 (weekly rules + specific date overrides + settings)
create or replace function public.publish_podcast_availability_v2(
  p_podcast_id uuid,
  p_duration_minutes integer,
  p_notice_hours integer,
  p_buffer_minutes integer,
  p_rules jsonb,
  p_exceptions jsonb
)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_elem jsonb;
  v_slot jsonb;
  v_weekday integer;
  v_start_text text;
  v_end_text text;
  v_start_time time;
  v_end_time time;
  v_exc_date_text text;
  v_exc_date date;
  v_is_avail boolean;
  v_custom_slots jsonb;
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

  if p_duration_minutes is null or p_duration_minutes not in (30, 45, 60) then
    raise exception 'Meeting duration must be 30, 45, or 60 minutes.' using errcode = '22023';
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

  if p_exceptions is null or pg_catalog.jsonb_typeof(p_exceptions) <> 'array' then
    raise exception 'Availability exceptions must be a JSON array.' using errcode = '22023';
  end if;

  -- Validate weekly rules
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

  -- Validate specific date exceptions
  for v_elem in select * from pg_catalog.jsonb_array_elements(p_exceptions)
  loop
    if pg_catalog.jsonb_typeof(v_elem) <> 'object' then
      raise exception 'Each exception must be a JSON object.' using errcode = '22023';
    end if;

    v_exc_date_text := v_elem->>'exception_date';
    if coalesce(v_exc_date_text, '') !~ '^\d{4}-\d{2}-\d{2}$' then
      raise exception 'Exception date must be in YYYY-MM-DD format.' using errcode = '22023';
    end if;
    v_exc_date := v_exc_date_text::date;

    v_is_avail := coalesce((v_elem->>'is_available')::boolean, false);
    v_custom_slots := coalesce(v_elem->'custom_slots', '[]'::jsonb);

    if pg_catalog.jsonb_typeof(v_custom_slots) <> 'array' then
      raise exception 'custom_slots must be a JSON array.' using errcode = '22023';
    end if;

    if v_is_avail then
      if pg_catalog.jsonb_array_length(v_custom_slots) = 0 then
        raise exception 'Available date override must include at least one time slot.' using errcode = '22023';
      end if;

      for v_slot in select * from pg_catalog.jsonb_array_elements(v_custom_slots)
      loop
        v_start_text := v_slot->>'start_time';
        v_end_text := v_slot->>'end_time';
        if coalesce(v_start_text, '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
           or coalesce(v_end_text, '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then
          raise exception 'Custom slot times must be in HH:MM format.' using errcode = '22023';
        end if;
        v_start_time := v_start_text::time;
        v_end_time := v_end_text::time;
        if v_end_time <= v_start_time then
          raise exception 'Custom slot end time must be later than start time.' using errcode = '22023';
        end if;
      end loop;

      if exists (
        with parsed_slots as (
          select
            (s.elem->>'start_time')::time as start_time,
            (s.elem->>'end_time')::time as end_time,
            row_number() over () as rn
          from pg_catalog.jsonb_array_elements(v_custom_slots) as s(elem)
        )
        select 1
        from parsed_slots a
        join parsed_slots b
          on a.rn < b.rn
         and a.start_time < b.end_time
         and b.start_time < a.end_time
      ) then
        raise exception 'Custom slots on the same date cannot overlap or duplicate.' using errcode = '22023';
      end if;
    end if;
  end loop;

  -- Atomic update: podcasts + availability_rules + availability_exceptions + clear draft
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

  delete from public.availability_exceptions
  where podcast_id = p_podcast_id;

  if pg_catalog.jsonb_array_length(p_exceptions) > 0 then
    insert into public.availability_exceptions (podcast_id, exception_date, is_available, custom_slots)
    select
      p_podcast_id,
      (x.elem->>'exception_date')::date,
      coalesce((x.elem->>'is_available')::boolean, false),
      case
        when coalesce((x.elem->>'is_available')::boolean, false) then coalesce(x.elem->'custom_slots', '[]'::jsonb)
        else '[]'::jsonb
      end
    from pg_catalog.jsonb_array_elements(p_exceptions) as x(elem);
  end if;

  delete from public.availability_drafts
  where podcast_id = p_podcast_id and host_id = v_uid;
end;
$$;

revoke all on function public.publish_podcast_availability_v2(uuid, integer, integer, integer, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.publish_podcast_availability_v2(uuid, integer, integer, integer, jsonb, jsonb) to authenticated;
