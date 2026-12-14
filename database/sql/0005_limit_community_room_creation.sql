-- Limit account-level room creation to reduce spam while keeping room participation open.
create or replace function public.create_community_room(p_name text, p_description text default '')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  new_room_id uuid;
  safe_name text := btrim(coalesce(p_name, ''));
  safe_description text := btrim(coalesce(p_description, ''));
  rooms_created_today integer;
begin
  if current_user_id is null then raise exception 'Sign in required'; end if;
  if char_length(safe_name) not between 1 and 80 then raise exception 'Room name must be 1 to 80 characters'; end if;
  if char_length(safe_description) > 300 then raise exception 'Room description is too long'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(current_user_id::text));
  select count(*)::integer into rooms_created_today
  from public.community_rooms
  where created_by = current_user_id and created_at > now() - interval '24 hours';
  if rooms_created_today >= 5 then raise exception 'Room limit: maksimum 5 ruang publik per 24 jam'; end if;

  insert into public.community_rooms (name, description, room_type, created_by)
  values (safe_name, safe_description, 'public', current_user_id)
  returning id into new_room_id;
  insert into public.community_room_members (room_id, user_id, member_role)
  values (new_room_id, current_user_id, 'owner');
  return new_room_id;
end;
$$;
