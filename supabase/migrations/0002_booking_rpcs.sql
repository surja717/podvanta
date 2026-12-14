-- Podly Phase 3 (Step 1 - Revised v3): Overlap & Buffer Exclusion Constraint + Hardened Booking RPCs
-- Do not modify 0001_initial_schema.sql.

-- ============================================================================
-- PRE-MIGRATION DIAGNOSTIC QUERIES (Run against 0001_initial_schema.sql)
-- Run manually before applying this migration; do not auto-modify/delete rows.
-- ============================================================================
/*
-- A. Detect existing overlapping active bookings
SELECT b1.id AS booking_1, b2.id AS booking_2, b1.podcast_id,
       b1.start_time_utc AS b1_start, b1.end_time_utc AS b1_end, p.buffer_minutes,
       b2.start_time_utc AS b2_start, b2.end_time_utc AS b2_end
FROM public.bookings b1
JOIN public.bookings b2
  ON b1.podcast_id = b2.podcast_id
 AND b1.id < b2.id
JOIN public.podcasts p
  ON p.id = b1.podcast_id
WHERE b1.status IN ('pending', 'confirmed')
  AND b2.status IN ('pending', 'confirmed')
  AND pg_catalog.tstzrange(b1.start_time_utc, b1.end_time_utc + pg_catalog.make_interval(mins => p.buffer_minutes), '[)')
   && pg_catalog.tstzrange(b2.start_time_utc, b2.end_time_utc + pg_catalog.make_interval(mins => p.buffer_minutes), '[)');

-- B. Detect podcasts with buffer_minutes outside 0..120
SELECT id, slug, buffer_minutes
FROM public.podcasts
WHERE buffer_minutes < 0 OR buffer_minutes > 120;
*/

-- 1. Enable btree_gist for GiST exclusion constraints on (uuid, tstzrange)
create extension if not exists btree_gist;

-- 2. Reasonable buffer limits on podcasts & bookings
alter table public.podcasts
  drop constraint if exists podcasts_buffer_minutes_limit;
alter table public.podcasts
  add constraint podcasts_buffer_minutes_limit check (buffer_minutes between 0 and 120);

alter table public.bookings
  add column if not exists buffer_minutes integer not null default 0;
alter table public.bookings
  drop constraint if exists bookings_buffer_minutes_limit;
alter table public.bookings
  add constraint bookings_buffer_minutes_limit check (buffer_minutes between 0 and 120);

-- Backfill existing bookings with their podcast's current buffer_minutes
update public.bookings b
set buffer_minutes = p.buffer_minutes
from public.podcasts p
where p.id = b.podcast_id;

-- 3. Prevent overlapping bookings (including post-booking buffer_minutes) for active statuses
alter table public.bookings
  drop constraint if exists bookings_no_overlap;

alter table public.bookings
  add constraint bookings_no_overlap
  exclude using gist (
    podcast_id with =,
    tstzrange(
      start_time_utc,
      end_time_utc + make_interval(mins => buffer_minutes),
      '[)'
    ) with &&
  )
  where (status in ('pending', 'confirmed'));

-- 4. Prevent direct public/client INSERTs on public.bookings;
--    All booking creation must go through the validated create_booking() RPC.
--    Host dashboard SELECT, UPDATE, DELETE remain intact via RLS.
drop policy if exists "Public can create bookings for published podcasts" on public.bookings;
revoke insert on public.bookings from public, anon, authenticated;
grant select, update, delete on public.bookings to authenticated;

-- 5. Publicly callable RPC: get_available_slots
--    Pure CTE/set-returning query (no temp tables).
--    Step interval = duration_minutes + buffer_minutes so consecutive slots respect buffer.
--    Overnight windows are not supported (same-day HH:MM windows only).
create or replace function public.get_available_slots(
  p_slug text,
  p_date date
)
returns table (
  start_time_utc timestamptz,
  end_time_utc timestamptz
)
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_podcast public.podcasts%rowtype;
  v_host_tz text := 'UTC';
  v_host_today date;
  v_exception public.availability_exceptions%rowtype;
  v_use_custom_slots boolean := false;
  v_min_notice timestamptz;
begin
  if p_slug is null or p_date is null then
    return;
  end if;

  select p.* into v_podcast
  from public.podcasts p
  where p.slug = p_slug and p.is_published = true
  limit 1;

  if not found or v_podcast.duration_minutes <= 0 or v_podcast.buffer_minutes < 0 or v_podcast.buffer_minutes > 120 then
    return;
  end if;

  select coalesce(nullif(trim(pr.timezone), ''), 'UTC') into v_host_tz
  from public.profiles pr
  where pr.id = v_podcast.host_id;

  if not found or not exists (
    select 1 from pg_catalog.pg_timezone_names tz where tz.name = v_host_tz
  ) then
    v_host_tz := 'UTC';
  end if;

  -- Date-range guard: allow today (-1 day for TZ) up to +90 days
  v_host_today := (pg_catalog.now() at time zone v_host_tz)::date;
  if p_date < (v_host_today - 1) or p_date > (v_host_today + 90) then
    return;
  end if;

  v_min_notice := pg_catalog.now() + pg_catalog.make_interval(hours => v_podcast.notice_hours);

  select * into v_exception
  from public.availability_exceptions ae
  where ae.podcast_id = v_podcast.id
    and ae.exception_date = p_date
  limit 1;

  if found and v_exception.is_available = false then
    return;
  end if;

  v_use_custom_slots := (
    v_exception.id is not null
    and v_exception.is_available = true
    and pg_catalog.jsonb_typeof(v_exception.custom_slots) = 'array'
    and pg_catalog.jsonb_array_length(v_exception.custom_slots) > 0
  );

  return query
  with raw_windows as (
    select
      case
        when pg_catalog.jsonb_typeof(x.elem) = 'object'
         and (x.elem->>'start_time') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
        then (x.elem->>'start_time')::time
        else null
      end as w_start,
      case
        when pg_catalog.jsonb_typeof(x.elem) = 'object'
         and (x.elem->>'end_time') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
        then (x.elem->>'end_time')::time
        else null
      end as w_end
    from pg_catalog.jsonb_array_elements(
      case when v_use_custom_slots then v_exception.custom_slots else '[]'::jsonb end
    ) as x(elem)
    union all
    select ar.start_time as w_start, ar.end_time as w_end
    from public.availability_rules ar
    where not v_use_custom_slots
      and ar.podcast_id = v_podcast.id
      and ar.is_active = true
      and ar.weekday = extract(dow from p_date)::smallint
  ),
  valid_windows as (
    select
      (p_date::timestamp + rw.w_start) at time zone v_host_tz as win_start,
      (p_date::timestamp + rw.w_end)   at time zone v_host_tz as win_end
    from raw_windows rw
    where rw.w_end > rw.w_start
      -- DST safety: reject nonexistent spring-forward local times
      and ((p_date::timestamp + rw.w_start) at time zone v_host_tz at time zone v_host_tz)::time = rw.w_start
      and ((p_date::timestamp + rw.w_end)   at time zone v_host_tz at time zone v_host_tz)::time = rw.w_end
  ),
  candidate_slots as (
    select distinct
      gs as slot_start,
      gs + pg_catalog.make_interval(mins => v_podcast.duration_minutes) as slot_end
    from valid_windows vw,
    lateral pg_catalog.generate_series(
      vw.win_start,
      vw.win_end - pg_catalog.make_interval(mins => v_podcast.duration_minutes),
      pg_catalog.make_interval(mins => v_podcast.duration_minutes + v_podcast.buffer_minutes)
    ) as gs
    where gs >= v_min_notice
  )
  select cs.slot_start, cs.slot_end
  from candidate_slots cs
  where not exists (
    select 1
    from public.bookings b
    where b.podcast_id = v_podcast.id
      and b.status in ('pending', 'confirmed')
      and pg_catalog.tstzrange(
            b.start_time_utc,
            b.end_time_utc + pg_catalog.make_interval(mins => b.buffer_minutes),
            '[)'
          ) && pg_catalog.tstzrange(
            cs.slot_start,
            cs.slot_end + pg_catalog.make_interval(mins => v_podcast.buffer_minutes),
            '[)'
          )
  )
  order by cs.slot_start;
end;
$$;

-- 6. Publicly callable RPC: create_booking
create or replace function public.create_booking(
  p_slug text,
  p_start_time_utc timestamptz,
  p_guest_name text,
  p_guest_email text,
  p_topic text,
  p_intro text default '',
  p_guest_website text default null,
  p_guest_social text default null,
  p_guest_timezone text default 'UTC',
  p_custom_answers jsonb default '{}'::jsonb
)
returns table (
  booking_id uuid,
  booking_status text,
  start_time_utc timestamptz,
  end_time_utc timestamptz
)
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_podcast public.podcasts%rowtype;
  v_host_tz text := 'UTC';
  v_guest_tz text;
  v_local_date date;
  v_end_time_utc timestamptz;
  v_status text;
  v_booking_id uuid;
begin
  if p_start_time_utc is null or coalesce(trim(p_slug), '') = '' then
    raise exception 'Podcast slug and start time are required.' using errcode = '22023';
  end if;

  if coalesce(trim(p_guest_name), '') = '' or char_length(trim(p_guest_name)) > 120 then
    raise exception 'Guest name must be between 1 and 120 characters.' using errcode = '22023';
  end if;

  if coalesce(trim(p_guest_email), '') = '' or char_length(trim(p_guest_email)) > 254 then
    raise exception 'Guest email must be between 1 and 254 characters.' using errcode = '22023';
  end if;

  if coalesce(trim(p_topic), '') = '' or char_length(trim(p_topic)) > 200 then
    raise exception 'Topic must be between 1 and 200 characters.' using errcode = '22023';
  end if;

  if char_length(coalesce(trim(p_intro), '')) > 2000 then
    raise exception 'Introduction must be 2000 characters or fewer.' using errcode = '22023';
  end if;

  if p_guest_website is not null and char_length(trim(p_guest_website)) > 500 then
    raise exception 'Website URL is too long.' using errcode = '22023';
  end if;

  if p_guest_social is not null and char_length(trim(p_guest_social)) > 200 then
    raise exception 'Social handle is too long.' using errcode = '22023';
  end if;

  v_guest_tz := coalesce(nullif(trim(p_guest_timezone), ''), 'UTC');
  if not exists (select 1 from pg_catalog.pg_timezone_names tz where tz.name = v_guest_tz) then
    raise exception 'Invalid guest timezone.' using errcode = '22023';
  end if;

  if p_custom_answers is not null then
    if pg_catalog.jsonb_typeof(p_custom_answers) <> 'object'
       or pg_catalog.octet_length(p_custom_answers::text) > 8192 then
      raise exception 'Invalid custom answers payload.' using errcode = '22023';
    end if;
  end if;

  select p.* into v_podcast
  from public.podcasts p
  where p.slug = p_slug and p.is_published = true
  limit 1;

  if not found then
    raise exception 'Podcast not found or not published.' using errcode = 'P0002';
  end if;

  if exists (
    select 1
    from pg_catalog.jsonb_object_keys(coalesce(p_custom_answers, '{}'::jsonb)) as k(key)
    where not exists (
      select 1
      from public.custom_questions cq
      where cq.podcast_id = v_podcast.id
        and cq.id::text = k.key
    )
  ) then
    raise exception 'Unknown or invalid custom question ID.'
      using errcode = '22023';
  end if;

  if exists (
    select 1
    from public.custom_questions cq
    where cq.podcast_id = v_podcast.id
      and cq.is_required = true
      and coalesce(
        nullif(trim(coalesce(p_custom_answers, '{}'::jsonb) ->> cq.id::text), ''),
        ''
      ) = ''
  ) then
    raise exception 'Please answer all required custom questions.'
      using errcode = '22023';
  end if;

  select coalesce(nullif(trim(pr.timezone), ''), 'UTC') into v_host_tz
  from public.profiles pr
  where pr.id = v_podcast.host_id;

  if not found or not exists (
    select 1 from pg_catalog.pg_timezone_names tz where tz.name = v_host_tz
  ) then
    v_host_tz := 'UTC';
  end if;

  v_local_date := (p_start_time_utc at time zone v_host_tz)::date;

  if not exists (
    select 1
    from public.get_available_slots(p_slug, v_local_date) s
    where s.start_time_utc = p_start_time_utc
  ) then
    raise exception 'Selected time slot is not available.' using errcode = '22023';
  end if;

  v_end_time_utc := p_start_time_utc + pg_catalog.make_interval(mins => v_podcast.duration_minutes);
  v_status := case when v_podcast.require_approval then 'pending' else 'confirmed' end;

  insert into public.bookings (
    podcast_id,
    guest_name,
    guest_email,
    guest_website,
    guest_social,
    topic,
    intro,
    custom_answers,
    start_time_utc,
    end_time_utc,
    buffer_minutes,
    guest_timezone,
    status
  ) values (
    v_podcast.id,
    trim(p_guest_name),
    trim(p_guest_email),
    nullif(trim(coalesce(p_guest_website, '')), ''),
    nullif(trim(coalesce(p_guest_social, '')), ''),
    trim(p_topic),
    coalesce(trim(p_intro), ''),
    coalesce(p_custom_answers, '{}'::jsonb),
    p_start_time_utc,
    v_end_time_utc,
    v_podcast.buffer_minutes,
    v_guest_tz,
    v_status
  )
  returning id into v_booking_id;

  booking_id := v_booking_id;
  booking_status := v_status;
  start_time_utc := p_start_time_utc;
  end_time_utc := v_end_time_utc;
  return next;
end;
$$;

-- 7. Minimal function permissions
revoke all on function public.get_available_slots(text, date) from public, anon, authenticated;
grant execute on function public.get_available_slots(text, date) to anon, authenticated;

revoke all on function public.create_booking(text, timestamptz, text, text, text, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_booking(text, timestamptz, text, text, text, text, text, text, text, jsonb) to anon, authenticated;
