-- KALA NUSA Ruang Rukun: authenticated, text-only community chat.
-- Additive Supabase migration. No email, password, phone, birth date, or private journal
-- is copied into public tables. Public profile data is limited to username/display name.

create table if not exists public.community_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_rooms (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 300),
  room_type text not null default 'public' check (room_type in ('public', 'direct')),
  direct_key text unique,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint community_rooms_type_key_check check (
    (room_type = 'direct' and direct_key is not null and slug is null)
    or (room_type = 'public' and direct_key is null)
  )
);

create table if not exists public.community_room_members (
  room_id uuid not null references public.community_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  member_role text not null default 'member' check (member_role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table if not exists public.community_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.community_rooms(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  content text not null check (char_length(btrim(content)) between 1 and 2000),
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  constraint community_messages_edit_order check (edited_at is null or edited_at >= created_at)
);
create index if not exists community_messages_room_time_idx
  on public.community_messages (room_id, created_at desc, id desc);

create table if not exists public.community_user_blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint community_blocks_not_self check (blocker_id <> blocked_id)
);

create table if not exists public.community_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  message_id uuid references public.community_messages(id) on delete set null,
  reported_user_id uuid references auth.users(id) on delete set null,
  reason text not null check (reason in ('spam', 'harassment', 'unsafe', 'other')),
  details text not null default '' check (char_length(details) <= 500),
  created_at timestamptz not null default now()
);

create or replace function public.community_touch_room()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    update public.community_rooms set updated_at = now() where id = old.room_id;
    return old;
  end if;
  update public.community_rooms set updated_at = now() where id = new.room_id;
  return new;
end;
$$;

drop trigger if exists community_message_touches_room on public.community_messages;
create trigger community_message_touches_room
after insert or update or delete on public.community_messages
for each row execute function public.community_touch_room();

create or replace function public.community_enforce_message_rate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent_count integer;
  last_message_at timestamptz;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(new.sender_id::text));
  select count(*)::integer, max(created_at)
    into recent_count, last_message_at
  from public.community_messages
  where sender_id = new.sender_id and created_at > now() - interval '1 minute';
  if recent_count >= 20 then raise exception 'Rate limit: maksimum 20 pesan per menit'; end if;
  if last_message_at is not null and last_message_at > now() - interval '700 milliseconds' then
    raise exception 'Tunggu sebentar sebelum mengirim pesan berikutnya';
  end if;
  return new;
end;
$$;

drop trigger if exists community_message_rate_limit on public.community_messages;
create trigger community_message_rate_limit
before insert on public.community_messages
for each row execute function public.community_enforce_message_rate();

create or replace function public.community_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  candidate_username text;
  candidate_name text;
begin
  candidate_username := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', ''), '[^a-z0-9_]', '', 'g'));
  if char_length(candidate_username) < 3 or char_length(candidate_username) > 24 then
    candidate_username := 'kn_' || substr(replace(new.id::text, '-', ''), 1, 10);
  end if;
  if exists (select 1 from public.community_profiles p where p.username = candidate_username) then
    candidate_username := 'kn_' || substr(replace(new.id::text, '-', ''), 1, 10);
  end if;

  candidate_name := left(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 60);
  if char_length(candidate_name) = 0 then
    candidate_name := candidate_username;
  end if;

  insert into public.community_profiles (user_id, username, display_name)
  values (new.id, candidate_username, candidate_name)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists community_auth_user_created on auth.users;
create trigger community_auth_user_created
after insert on auth.users
for each row execute function public.community_handle_new_user();

create or replace function public.is_community_member(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.community_room_members m
    where m.room_id = p_room_id and m.user_id = auth.uid()
  );
$$;

create or replace function public.can_access_community_room(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.community_rooms r
    join public.community_room_members m on m.room_id = r.id
    where r.id = p_room_id
      and m.user_id = auth.uid()
      and (
        r.room_type <> 'direct'
        or not exists (
          select 1 from public.community_room_members other_m
          join public.community_user_blocks b
            on (b.blocker_id = auth.uid() and b.blocked_id = other_m.user_id)
            or (b.blocker_id = other_m.user_id and b.blocked_id = auth.uid())
          where other_m.room_id = r.id and other_m.user_id <> auth.uid()
        )
      )
  );
$$;

create or replace function public.is_public_community_room(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.community_rooms r
    where r.id = p_room_id and r.room_type = 'public'
  );
$$;

create or replace function public.create_community_room(p_name text, p_description text default '')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_room_id uuid;
  safe_name text := btrim(coalesce(p_name, ''));
  safe_description text := btrim(coalesce(p_description, ''));
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  if char_length(safe_name) not between 1 and 80 then raise exception 'Room name must be 1 to 80 characters'; end if;
  if char_length(safe_description) > 300 then raise exception 'Room description is too long'; end if;

  insert into public.community_rooms (name, description, room_type, created_by)
  values (safe_name, safe_description, 'public', auth.uid())
  returning id into new_room_id;

  insert into public.community_room_members (room_id, user_id, member_role)
  values (new_room_id, auth.uid(), 'owner');
  return new_room_id;
end;
$$;

create or replace function public.get_or_create_direct_room(p_other_username text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  other_user_id uuid;
  pair_key text;
  direct_room_id uuid;
begin
  if current_user_id is null then raise exception 'Sign in required'; end if;
  select p.user_id into other_user_id
  from public.community_profiles p
  where p.username = lower(btrim(coalesce(p_other_username, '')));
  if other_user_id is null then raise exception 'User not found'; end if;
  if other_user_id = current_user_id then raise exception 'Cannot start a chat with yourself'; end if;
  if exists (
    select 1 from public.community_user_blocks b
    where (b.blocker_id = current_user_id and b.blocked_id = other_user_id)
       or (b.blocker_id = other_user_id and b.blocked_id = current_user_id)
  ) then raise exception 'This conversation is unavailable'; end if;

  pair_key := least(current_user_id::text, other_user_id::text) || ':' || greatest(current_user_id::text, other_user_id::text);
  insert into public.community_rooms (name, room_type, direct_key, created_by)
  values ('Percakapan pribadi', 'direct', pair_key, current_user_id)
  on conflict (direct_key) do update set updated_at = now()
  returning id into direct_room_id;

  insert into public.community_room_members (room_id, user_id, member_role)
  values (direct_room_id, current_user_id, 'owner'), (direct_room_id, other_user_id, 'member')
  on conflict (room_id, user_id) do nothing;
  return direct_room_id;
end;
$$;

create or replace function public.search_community_profiles(p_query text)
returns table (user_id uuid, username text, display_name text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  term text := lower(btrim(coalesce(p_query, '')));
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  if char_length(term) < 2 then return; end if;
  return query
    select p.user_id, p.username, p.display_name
    from public.community_profiles p
    where p.user_id <> auth.uid()
      and (position(term in lower(p.username)) > 0 or position(term in lower(p.display_name)) > 0)
      and not exists (
        select 1 from public.community_user_blocks b
        where (b.blocker_id = auth.uid() and b.blocked_id = p.user_id)
           or (b.blocker_id = p.user_id and b.blocked_id = auth.uid())
      )
    order by p.username
    limit 20;
end;
$$;

create or replace function public.report_community_message(
  p_message_id uuid,
  p_reason text,
  p_details text default ''
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  message_row public.community_messages%rowtype;
  report_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  if p_reason not in ('spam', 'harassment', 'unsafe', 'other') then raise exception 'Invalid report reason'; end if;
  select * into message_row from public.community_messages where id = p_message_id;
  if message_row.id is null or not public.can_access_community_room(message_row.room_id) then
    raise exception 'Message not found';
  end if;
  if message_row.sender_id = auth.uid() then raise exception 'Cannot report your own message'; end if;
  insert into public.community_reports (reporter_id, message_id, reported_user_id, reason, details)
  values (auth.uid(), p_message_id, message_row.sender_id, p_reason, left(btrim(coalesce(p_details, '')), 500))
  returning id into report_id;
  return report_id;
end;
$$;

create or replace function public.block_community_user(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  if p_user_id = auth.uid() then raise exception 'Cannot block yourself'; end if;
  if not exists (select 1 from public.community_profiles p where p.user_id = p_user_id) then raise exception 'User not found'; end if;
  insert into public.community_user_blocks (blocker_id, blocked_id)
  values (auth.uid(), p_user_id)
  on conflict do nothing;
end;
$$;

create or replace function public.unblock_community_user(p_user_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.community_user_blocks
  where blocker_id = auth.uid() and blocked_id = p_user_id;
$$;

alter table public.community_profiles enable row level security;
alter table public.community_rooms enable row level security;
alter table public.community_room_members enable row level security;
alter table public.community_messages enable row level security;
alter table public.community_user_blocks enable row level security;
alter table public.community_reports enable row level security;

-- Profiles disclose only public handles and display names to authenticated users.
drop policy if exists community_profiles_read on public.community_profiles;
create policy community_profiles_read on public.community_profiles
  for select to authenticated using (auth.uid() is not null);
drop policy if exists community_profiles_update_self on public.community_profiles;
create policy community_profiles_update_self on public.community_profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Public rooms are discoverable; direct rooms are limited to their two members.
drop policy if exists community_rooms_read on public.community_rooms;
create policy community_rooms_read on public.community_rooms
  for select to authenticated using (
    (room_type = 'public' and auth.uid() is not null)
    or public.can_access_community_room(id)
  );
drop policy if exists community_rooms_update_owner on public.community_rooms;
create policy community_rooms_update_owner on public.community_rooms
  for update to authenticated using (created_by = auth.uid() and room_type = 'public')
  with check (created_by = auth.uid() and room_type = 'public');

-- Memberships can be read by members and can join only public rooms. Private/DM memberships
-- are created only by the SECURITY DEFINER RPC above.
drop policy if exists community_members_read on public.community_room_members;
create policy community_members_read on public.community_room_members
  for select to authenticated using (
    user_id = auth.uid() or public.can_access_community_room(room_id)
  );
drop policy if exists community_members_join_public on public.community_room_members;
create policy community_members_join_public on public.community_room_members
  for insert to authenticated with check (
    user_id = auth.uid() and public.is_public_community_room(room_id)
  );
drop policy if exists community_members_leave on public.community_room_members;
create policy community_members_leave on public.community_room_members
  for delete to authenticated using (user_id = auth.uid());

-- Messages are visible only to members; a user's blocked accounts are hidden from their view.
drop policy if exists community_messages_read on public.community_messages;
create policy community_messages_read on public.community_messages
  for select to authenticated using (
    public.can_access_community_room(room_id)
    and not exists (
      select 1 from public.community_user_blocks b
      where b.blocker_id = auth.uid() and b.blocked_id = sender_id
    )
  );
drop policy if exists community_messages_send on public.community_messages;
create policy community_messages_send on public.community_messages
  for insert to authenticated with check (
    sender_id = auth.uid()
    and public.can_access_community_room(room_id)
    and char_length(btrim(content)) between 1 and 2000
  );
drop policy if exists community_messages_edit_self on public.community_messages;
create policy community_messages_edit_self on public.community_messages
  for update to authenticated using (
    sender_id = auth.uid() and created_at > now() - interval '15 minutes'
  ) with check (
    sender_id = auth.uid() and created_at > now() - interval '15 minutes'
    and char_length(btrim(content)) between 1 and 2000
  );
drop policy if exists community_messages_delete_self on public.community_messages;
create policy community_messages_delete_self on public.community_messages
  for delete to authenticated using (
    sender_id = auth.uid() and created_at > now() - interval '15 minutes'
  );

-- A user can manage only their own block list. No email addresses are stored here.
drop policy if exists community_blocks_read_self on public.community_user_blocks;
create policy community_blocks_read_self on public.community_user_blocks
  for select to authenticated using (blocker_id = auth.uid());
drop policy if exists community_blocks_insert_self on public.community_user_blocks;
create policy community_blocks_insert_self on public.community_user_blocks
  for insert to authenticated with check (blocker_id = auth.uid() and blocker_id <> blocked_id);
drop policy if exists community_blocks_delete_self on public.community_user_blocks;
create policy community_blocks_delete_self on public.community_user_blocks
  for delete to authenticated using (blocker_id = auth.uid());

-- Reports can be submitted by the reporter only; no client can read other people's reports.
drop policy if exists community_reports_insert_self on public.community_reports;
create policy community_reports_insert_self on public.community_reports
  for insert to authenticated with check (reporter_id = auth.uid());
drop policy if exists community_reports_read_self on public.community_reports;
create policy community_reports_read_self on public.community_reports
  for select to authenticated using (reporter_id = auth.uid());

revoke all on public.community_profiles, public.community_rooms,
  public.community_room_members, public.community_messages,
  public.community_user_blocks, public.community_reports from anon;
grant select, update on public.community_profiles to authenticated;
grant select, update on public.community_rooms to authenticated;
grant select, insert, delete on public.community_room_members to authenticated;
grant select, insert, update, delete on public.community_messages to authenticated;
grant select, insert, delete on public.community_user_blocks to authenticated;
grant select, insert on public.community_reports to authenticated;

revoke all on function public.community_handle_new_user() from public, anon, authenticated;
revoke all on function public.is_community_member(uuid) from public, anon;
revoke all on function public.can_access_community_room(uuid) from public, anon;
revoke all on function public.is_public_community_room(uuid) from public, anon;
revoke all on function public.create_community_room(text, text) from public, anon;
revoke all on function public.get_or_create_direct_room(text) from public, anon;
revoke all on function public.search_community_profiles(text) from public, anon;
revoke all on function public.report_community_message(uuid, text, text) from public, anon;
revoke all on function public.block_community_user(uuid) from public, anon;
revoke all on function public.unblock_community_user(uuid) from public, anon;
grant execute on function public.is_community_member(uuid) to authenticated;
grant execute on function public.can_access_community_room(uuid) to authenticated;
grant execute on function public.is_public_community_room(uuid) to authenticated;
grant execute on function public.create_community_room(text, text) to authenticated;
grant execute on function public.get_or_create_direct_room(text) to authenticated;
grant execute on function public.search_community_profiles(text) to authenticated;
grant execute on function public.report_community_message(uuid, text, text) to authenticated;
grant execute on function public.block_community_user(uuid) to authenticated;
grant execute on function public.unblock_community_user(uuid) to authenticated;

insert into public.community_rooms (slug, name, description, room_type)
values
  ('ruang-umum', 'Ruang Umum', 'Sapa, berbagi cerita, dan saling membantu dengan santun.', 'public'),
  ('belajar-nusantara', 'Belajar Nusantara', 'Diskusi budaya, sejarah, bahasa, dan sumber pengetahuan.', 'public'),
  ('refleksi-harian', 'Refleksi Harian', 'Berbagi satu hal baik dan langkah kecil hari ini.', 'public')
on conflict (slug) do nothing;

-- Publish the chat tables for Supabase Realtime. Polling fallback is kept in the UI if
-- the Realtime service is temporarily disconnected.
do $$
begin
  alter table public.community_messages replica identity full;
  alter publication supabase_realtime add table public.community_messages;
exception when duplicate_object then
  null;
end;
$$;
