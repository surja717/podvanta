-- Podly: Narrowly scoped public host profile RPC for /book/:slug
-- Returns ONLY full_name and avatar_url for a published podcast.
-- Do not modify 0001–0004.

create or replace function public.get_public_host_profile(p_slug text)
returns table (
  full_name text,
  avatar_url text
)
language sql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select pr.full_name, pr.avatar_url
  from public.podcasts p
  join public.profiles pr on pr.id = p.host_id
  where p.slug = p_slug
    and p.is_published = true
  limit 1;
$$;

revoke all on function public.get_public_host_profile(text) from public, anon, authenticated;
grant execute on function public.get_public_host_profile(text) to anon, authenticated;
