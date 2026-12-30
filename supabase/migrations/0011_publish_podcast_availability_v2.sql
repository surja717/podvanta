-- Podvanta: Availability 2.0 Atomic Publish RPC
create or replace function public.publish_podcast_availability_v2(
  p_podcast_id uuid,
  p_duration_minutes integer,
  p_notice_hours integer,
  p_buffer_minutes integer,
  p_rules jsonb,
  p_exceptions jsonb default '[]'::jsonb
)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Authentication required.' using errcode = '42501';
  end if;

  if p_podcast_id is null or not exists (
    select 1 from public.podcasts p where p.id = p_podcast_id and p.host_id = v_uid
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

  update public.podcasts
  set duration_minutes = p_duration_minutes,
      notice_hours = p_notice_hours,
      buffer_minutes = p_buffer_minutes,
      updated_at = pg_catalog.now()
  where id = p_podcast_id and host_id = v_uid;

  delete from public.availability_rules where podcast_id = p_podcast_id;

  if p_rules is not null and pg_catalog.jsonb_typeof(p_rules) = 'array' and pg_catalog.jsonb_array_length(p_rules) > 0 then
    insert into public.availability_rules (podcast_id, weekday, start_time, end_time, is_active)
    select
      p_podcast_id,
      (x.elem->>'weekday')::smallint,
      (x.elem->>'start_time')::time,
      (x.elem->>'end_time')::time,
      true
    from pg_catalog.jsonb_array_elements(p_rules) as x(elem);
  end if;

  delete from public.availability_exceptions where podcast_id = p_podcast_id;

  if p_exceptions is not null and pg_catalog.jsonb_typeof(p_exceptions) = 'array' and pg_catalog.jsonb_array_length(p_exceptions) > 0 then
    insert into public.availability_exceptions (podcast_id, exception_date, is_available, custom_slots)
    select
      p_podcast_id,
      (x.elem->>'exception_date')::date,
      coalesce((x.elem->>'is_available')::boolean, false),
      coalesce(x.elem->'custom_slots', '[]'::jsonb)
    from pg_catalog.jsonb_array_elements(p_exceptions) as x(elem);
  end if;
end;
$$;

revoke all on function public.publish_podcast_availability_v2(uuid, integer, integer, integer, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.publish_podcast_availability_v2(uuid, integer, integer, integer, jsonb, jsonb) to authenticated;
