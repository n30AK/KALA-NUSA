-- Keep handle discovery available through the bounded search RPC, but do not let every
-- authenticated client enumerate the complete profile table through PostgREST.
drop policy if exists community_profiles_read on public.community_profiles;
create policy community_profiles_read on public.community_profiles
  for select to authenticated using (
    user_id = auth.uid()
    or exists (
      select 1
      from public.community_room_members mine
      join public.community_room_members other_member on other_member.room_id = mine.room_id
      where mine.user_id = auth.uid()
        and other_member.user_id = community_profiles.user_id
        and public.can_access_community_room(mine.room_id)
    )
  );
