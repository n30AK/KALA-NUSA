-- Give each newly registered Ruang Rukun account a useful first conversation.
-- The default public room remains optional to leave later.
create or replace function public.community_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  candidate_username text;
  candidate_name text;
  default_room_id uuid;
begin
  candidate_username := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', ''), '[^a-z0-9_]', '', 'g'));
  if char_length(candidate_username) < 3 or char_length(candidate_username) > 24 then
    candidate_username := 'kn_' || substr(replace(new.id::text, '-', ''), 1, 10);
  end if;
  if exists (select 1 from public.community_profiles p where p.username = candidate_username) then
    candidate_username := 'kn_' || substr(replace(new.id::text, '-', ''), 1, 10);
  end if;

  candidate_name := left(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 60);
  if char_length(candidate_name) = 0 then candidate_name := candidate_username; end if;

  insert into public.community_profiles (user_id, username, display_name)
  values (new.id, candidate_username, candidate_name)
  on conflict (user_id) do nothing;

  select id into default_room_id from public.community_rooms where slug = 'ruang-umum';
  if default_room_id is not null then
    insert into public.community_room_members (room_id, user_id, member_role)
    values (default_room_id, new.id, 'member')
    on conflict (room_id, user_id) do nothing;
  end if;
  return new;
end;
$$;
