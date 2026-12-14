import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ddlPath = resolve(process.cwd(), 'database/sql/0001_initial_schema.sql')
const seedPath = resolve(process.cwd(), 'database/seeds/0001_demo.sql')
const ddl = readFileSync(ddlPath, 'utf8')
const seed = readFileSync(seedPath, 'utf8')

let db: PGlite

describe('integrasi skema dan seed PostgreSQL lokal (PGlite)', () => {
  beforeAll(async () => {
    db = new PGlite()
    // PGlite does not package pgcrypto. PostgreSQL 13+ has gen_random_uuid()
    // in core; skip only the optional extension install in this WASM test run.
    const extension = /^CREATE EXTENSION IF NOT EXISTS pgcrypto;\s*/m
    expect(ddl).toMatch(extension)
    await db.exec(ddl.replace(extension, '-- pgcrypto install omitted in PGlite test; UUID generator is built into this PostgreSQL version.\n'))
    await db.exec(seed)
    await db.exec(seed)
  }, 30_000)

  afterAll(async () => {
    await db?.close()
  })

  it('membangun skema domain dan fixture dua kali tanpa duplikasi', async () => {
    const tableResult = await db.query<{ count: number }>(`
      SELECT count(*)::int AS count
      FROM information_schema.tables
      WHERE table_schema IN ('identity','calendar','chronology','knowledge','history','intelligence','ai','planning','personal','system')
        AND table_type = 'BASE TABLE'
    `)
    const eventResult = await db.query<{ count: number }>('SELECT count(*)::int AS count FROM history.events')
    const sourceResult = await db.query<{ count: number }>('SELECT count(*)::int AS count FROM knowledge.sources')

    expect(tableResult.rows[0].count).toBe(67)
    expect(eventResult.rows[0].count).toBe(1)
    expect(sourceResult.rows[0].count).toBe(1)
  })

  it('menolak rentang chronology terbalik dan foreign key yang tidak ada', async () => {
    await expect(db.query(`
      INSERT INTO chronology.date_assertions (
        date_type, calendar_code, lower_year_astronomical, upper_year_astronomical
      ) VALUES ('DATE_RANGE', 'gregorian', 10, -10)
    `)).rejects.toThrow()

    await expect(db.query(`
      INSERT INTO history.events (title, category_id)
      VALUES ('fixture FK invalid', '00000000-0000-4000-8000-000000000999')
    `)).rejects.toThrow(/foreign key/i)
  })

  it('menerapkan RLS pada jurnal: pemilik dapat melihat, principal lain tidak', async () => {
    await db.exec(`
      CREATE ROLE kala_nusa_test_runtime NOLOGIN;
      GRANT USAGE ON SCHEMA identity, personal TO kala_nusa_test_runtime;
      GRANT SELECT, INSERT, UPDATE, DELETE ON identity.profiles, personal.journals TO kala_nusa_test_runtime;
    `)

    const principalA = (await db.query<{ id: string }>(`
      INSERT INTO identity.principals (provider, provider_subject)
      VALUES ('test', 'principal-a') RETURNING id
    `)).rows[0].id
    const principalB = (await db.query<{ id: string }>(`
      INSERT INTO identity.principals (provider, provider_subject)
      VALUES ('test', 'principal-b') RETURNING id
    `)).rows[0].id

    await db.exec('SET ROLE kala_nusa_test_runtime')
    await db.query("SELECT set_config('app.principal_id', $1, false)", [principalA])
    await db.query('INSERT INTO personal.journals (principal_id, title, body) VALUES ($1, $2, $3)', [principalA, 'Catatan A', 'fixture private'])
    const ownRows = await db.query<{ count: number }>('SELECT count(*)::int AS count FROM personal.journals')
    expect(ownRows.rows[0].count).toBe(1)

    await db.query("SELECT set_config('app.principal_id', $1, false)", [principalB])
    const otherRows = await db.query<{ count: number }>('SELECT count(*)::int AS count FROM personal.journals')
    expect(otherRows.rows[0].count).toBe(0)
    await expect(
      db.query('INSERT INTO personal.journals (principal_id, title, body) VALUES ($1, $2, $3)', [principalA, 'Lintas pemilik', 'harus ditolak']),
    ).rejects.toThrow(/row-level security/i)
    await db.exec('RESET ROLE')
  })
})
