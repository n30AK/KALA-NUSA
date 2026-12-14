import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const migrationPath = resolve(process.cwd(), 'database/sql/0002_community_chat.sql')
const defaultRoomMigrationPath = resolve(process.cwd(), 'database/sql/0003_community_default_room_autojoin.sql')
const hardeningMigrationPath = resolve(process.cwd(), 'database/sql/0004_harden_community_chat_privileges.sql')
const roomLimitMigrationPath = resolve(process.cwd(), 'database/sql/0005_limit_community_room_creation.sql')
const profileVisibilityMigrationPath = resolve(process.cwd(), 'database/sql/0006_limit_community_profile_visibility.sql')
const migration = readFileSync(migrationPath, 'utf8')
const defaultRoomMigration = readFileSync(defaultRoomMigrationPath, 'utf8')
const hardeningMigration = readFileSync(hardeningMigrationPath, 'utf8')
const roomLimitMigration = readFileSync(roomLimitMigrationPath, 'utf8')
const profileVisibilityMigration = readFileSync(profileVisibilityMigrationPath, 'utf8')
let db: PGlite

async function asUser<T = Record<string, unknown>>(userId: string, sql: string, params: unknown[] = []) {
  await db.exec('SET ROLE authenticated')
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId])
  try {
    return await db.query<T>(sql, params)
  } finally {
    await db.exec('RESET ROLE')
  }
}

describe('skema chat Ruang Rukun (PGlite)', () => {
  beforeAll(async () => {
    db = new PGlite()
    await db.exec(`
      create schema auth;
      create table auth.users (id uuid primary key, raw_user_meta_data jsonb not null default '{}'::jsonb);
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      create role anon nologin;
      create role authenticated nologin;
      grant usage on schema auth to authenticated;
      grant execute on function auth.uid() to authenticated;
    `)
    // PGlite does not implement PostgreSQL logical publications. Keep all schema,
    // trigger, RPC, constraints and RLS statements in this integration check.
    const withoutPublication = migration.replace(/-- Publish the chat tables[\s\S]*$/m, '')
    await db.exec(withoutPublication)
    await db.exec(defaultRoomMigration)
    await db.exec(hardeningMigration)
    await db.exec(roomLimitMigration)
    await db.exec(profileVisibilityMigration)
  }, 30_000)

  afterAll(async () => { await db?.close() })

  it('membuat profil publik dari metadata signup tanpa menyimpan email', async () => {
    const userId = '10000000-0000-4000-8000-000000000001'
    await db.query(`insert into auth.users (id, raw_user_meta_data) values ($1, $2::jsonb)`, [userId, JSON.stringify({ username: 'sari_rukun', display_name: 'Sari' })])
    const profile = await db.query<{ username: string; display_name: string }>(`select username, display_name from public.community_profiles where user_id = $1`, [userId])
    expect(profile.rows).toEqual([{ username: 'sari_rukun', display_name: 'Sari' }])
    const defaultMember = await db.query<{ count: number }>(`select count(*)::int as count from public.community_room_members m join public.community_rooms r on r.id = m.room_id where m.user_id = $1 and r.slug = 'ruang-umum'`, [userId])
    expect(defaultMember.rows[0].count).toBe(1)

    const fallbackId = '90000000-0000-4000-8000-000000000009'
    await db.query(`insert into auth.users (id, raw_user_meta_data) values ($1, $2::jsonb)`, [fallbackId, JSON.stringify({ username: 'sari_rukun', display_name: '' })])
    const fallback = await db.query<{ username: string }>(`select username from public.community_profiles where user_id = $1`, [fallbackId])
    expect(fallback.rows[0].username).toMatch(/^kn_[a-f0-9]{10}$/)
  })

  it('membatasi ruang dan pesan kepada anggota, serta mengizinkan chat pribadi lewat RPC aman', async () => {
    const [alice, bob, stranger] = [
      '10000000-0000-4000-8000-000000000001',
      '20000000-0000-4000-8000-000000000002',
      '30000000-0000-4000-8000-000000000003',
    ]
    await db.query(`insert into auth.users (id, raw_user_meta_data) values ($1, $2::jsonb)`, [bob, JSON.stringify({ username: 'bima_rukun', display_name: 'Bima' })])
    await db.query(`insert into auth.users (id, raw_user_meta_data) values ($1, $2::jsonb)`, [stranger, JSON.stringify({ username: 'dara_rukun', display_name: 'Dara' })])
    const roomId = (await asUser<{ id: string }>(alice, `select public.create_community_room('Sahabat', 'Ruang uji') as id`)).rows[0].id
    const visibleToMember = await asUser<{ count: number }>(alice, `select count(*)::int as count from public.community_rooms where id = $1`, [roomId])
    const hiddenFromNonMember = await asUser<{ count: number }>(stranger, `select count(*)::int as count from public.community_room_members where room_id = $1`, [roomId])
    expect(visibleToMember.rows[0].count).toBe(1)
    expect(hiddenFromNonMember.rows[0].count).toBe(0)
    await asUser(stranger, `delete from public.community_room_members m using public.community_rooms r where m.room_id = r.id and m.user_id = $1 and r.slug = 'ruang-umum'`, [stranger])
    const strangerCannotEnumerate = await asUser<{ count: number }>(stranger, `select count(*)::int as count from public.community_profiles where user_id = $1`, [alice])
    expect(strangerCannotEnumerate.rows[0].count).toBe(0)
    const boundedSearch = await asUser<{ username: string }>(stranger, `select username from public.search_community_profiles('sari')`)
    expect(boundedSearch.rows.map(row => row.username)).toContain('sari_rukun')
    for (let roomNumber = 2; roomNumber <= 5; roomNumber += 1) {
      await asUser<{ id: string }>(alice, `select public.create_community_room($1, '') as id`, [`Ruang uji ${roomNumber}`])
    }
    await expect(asUser<{ id: string }>(alice, `select public.create_community_room('Ruang keenam', '') as id`)).rejects.toThrow(/Room limit/i)

    await expect(asUser(stranger, `insert into public.community_messages (room_id, sender_id, content) values ($1, $2, 'tidak boleh')`, [roomId, stranger])).rejects.toThrow(/row-level security/i)
    await asUser(alice, `insert into public.community_messages (room_id, sender_id, content) values ($1, $2, 'Halo Bima')`, [roomId, alice])
    const ownMessages = await asUser<{ content: string }>(alice, `select content from public.community_messages where room_id = $1`, [roomId])
    expect(ownMessages.rows).toEqual([{ content: 'Halo Bima' }])
    await expect(asUser(alice, `update public.community_messages set sender_id = $1 where room_id = $2`, [bob, roomId])).rejects.toThrow(/permission denied|row-level security/i)

    const directRoomId = (await asUser<{ id: string }>(alice, `select public.get_or_create_direct_room('bima_rukun') as id`)).rows[0].id
    const directAgain = (await asUser<{ id: string }>(bob, `select public.get_or_create_direct_room('sari_rukun') as id`)).rows[0].id
    expect(directAgain).toBe(directRoomId)
    const directVisibleToBob = await asUser<{ count: number }>(bob, `select count(*)::int as count from public.community_rooms where id = $1`, [directRoomId])
    const directHiddenFromStranger = await asUser<{ count: number }>(stranger, `select count(*)::int as count from public.community_rooms where id = $1`, [directRoomId])
    expect(directVisibleToBob.rows[0].count).toBe(1)
    expect(directHiddenFromStranger.rows[0].count).toBe(0)

    await asUser(bob, `insert into public.community_room_members (room_id, user_id) values ($1, $2)`, [roomId, bob])
    const roomMemberCanSeeProfile = await asUser<{ count: number }>(bob, `select count(*)::int as count from public.community_profiles where user_id = $1`, [alice])
    expect(roomMemberCanSeeProfile.rows[0].count).toBe(1)
    await asUser(bob, `insert into public.community_messages (room_id, sender_id, content) values ($1, $2, 'Pesan untuk dilaporkan')`, [roomId, bob])
    const reportedMessage = await asUser<{ id: string }>(alice, `select id from public.community_messages where room_id = $1 and sender_id = $2`, [roomId, bob])
    const report = await asUser<{ id: string }>(alice, `select public.report_community_message($1, 'spam', '') as id`, [reportedMessage.rows[0].id])
    expect(report.rows[0].id).toMatch(/^[0-9a-f-]{36}$/i)

    await asUser(alice, `select public.block_community_user($1)`, [bob])
    const directHiddenAfterBlock = await asUser<{ count: number }>(alice, `select count(*)::int as count from public.community_rooms where id = $1`, [directRoomId])
    expect(directHiddenAfterBlock.rows[0].count).toBe(0)
    await expect(asUser<{ id: string }>(bob, `select public.get_or_create_direct_room('sari_rukun') as id`)).rejects.toThrow(/unavailable/i)
    await asUser(alice, `select public.unblock_community_user($1)`, [bob])
    const directRestored = await asUser<{ count: number }>(alice, `select count(*)::int as count from public.community_rooms where id = $1`, [directRoomId])
    expect(directRestored.rows[0].count).toBe(1)
  })

  it('menegakkan isolasi tabel melalui RLS dan mempublikasikan hanya tabel pesan', () => {
    const chatTables = ['community_profiles', 'community_rooms', 'community_room_members', 'community_messages', 'community_user_blocks', 'community_reports']
    for (const table of chatTables) {
      expect(migration).toMatch(new RegExp(`alter table public\\.${table} enable row level security`, 'i'))
      expect(migration).toMatch(new RegExp(`create policy [a-z_]+ on public\\.${table}`, 'i'))
    }
    expect(migration).toContain('alter publication supabase_realtime add table public.community_messages')
    expect(migration).toContain('revoke all on public.community_profiles, public.community_rooms')
  })
})
