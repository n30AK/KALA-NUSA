-- Tighten client privileges after the first chat rollout: clients cannot edit room metadata,
-- rewrite messages, or read/forge report rows. Reporting remains available through the
-- validated SECURITY DEFINER RPC; deletion is restricted to the message author's RLS policy.
drop policy if exists community_rooms_update_owner on public.community_rooms;
drop policy if exists community_messages_edit_self on public.community_messages;
revoke all on public.community_profiles, public.community_rooms,
  public.community_room_members, public.community_messages,
  public.community_user_blocks, public.community_reports from anon, authenticated;
grant select, update on public.community_profiles to authenticated;
grant select on public.community_rooms to authenticated;
grant select, insert, delete on public.community_room_members to authenticated;
grant select, insert, delete on public.community_messages to authenticated;
grant select, insert, delete on public.community_user_blocks to authenticated;
