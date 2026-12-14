import { describe, expect, it } from 'vitest'
import { validateAgentResult, validateChronologyAssertion, validateSourceMetadata } from '../../src/domain/validation'
import type { AgentResult, ChronologyAssertion, SourceMetadata } from '../../src/domain/contracts'

const source: SourceMetadata = {
  id: 'src-1', title: 'Katalog Arsip Contoh', authors: ['Tim Arsip'], institution: 'Arsip Contoh',
  publisher: 'Penerbit Contoh', publicationDate: '2024-02-01', sourceType: 'ARCHIVE', language: 'id',
  identifier: 'ARCH-001', url: 'https://example.org/archive/1', locator: 'halaman 4', accessDate: '2026-12-13',
  license: 'Lisensi uji', attribution: 'Cantumkan Arsip Contoh', reliabilityNotes: 'Fixture untuk pengujian, bukan sumber sejarah.',
  version: '1.0', verificationStatus: 'SOURCE_IDENTIFIED',
}
const assertion: ChronologyAssertion = {
  id: 'claim-1', subjectType: 'event', subjectId: 'event-1', claimType: 'historical_date', dateType: 'DATE_RANGE',
  startValue: 1200, endValue: 1250, periodLabel: null, unit: 'CE year', calendarSystem: 'gregorian_year',
  datingMethodId: 'method-1', uncertainty: 'Rentang untuk fixture.', verificationStatus: 'UNDER_REVIEW',
  sourceIds: ['src-1'], interpretation: 'Data uji; bukan fakta historis.', version: '1.0',
}
const agentResult: AgentResult = {
  taskId: 'task-1', agentId: 'CHRONOS', agentVersion: 'local-demo-1', status: 'completed',
  answer: 'Contoh jawaban uji dengan sumber yang terdaftar.',
  claims: [{ id: 'claim-1', text: 'Contoh klaim uji.', claimType: 'historical_fact', evidenceGrade: 'E1', sourceIds: ['src-1'], uncertainty: 'Fixture saja.' }],
  sources: [{ sourceId: 'src-1', locator: 'halaman 4' }], assumptions: [], limitations: ['Data uji'], uncertainty: ['Fixture'], conflicts: [], recommendations: [], errorCode: null,
}

describe('validasi metadata sumber', () => {
  it('menerima metadata lengkap dengan tanggal ISO dan HTTPS', () => {
    expect(validateSourceMetadata(source)).toEqual({ ok: true, value: source })
  })
  it('menolak tanggal invalid dan URL non-HTTPS', () => {
    const result = validateSourceMetadata({ ...source, accessDate: '2027-02-30', url: 'http://example.org/a' })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.issues.map(x => x.code)).toEqual(expect.arrayContaining(['invalid_date', 'https_required']))
  })
  it('menuntut atribusi atau institusi eksplisit', () => {
    const result = validateSourceMetadata({ ...source, authors: [], institution: null })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.issues.some(x => x.code === 'attribution_missing')).toBe(true)
  })
})

describe('validasi kronologi', () => {
  it('menerima rentang dengan kedua batas dan sumber terdaftar', () => {
    expect(validateChronologyAssertion(assertion, new Set(['src-1'])).ok).toBe(true)
  })
  it('menolak rentang yang urutannya terbalik', () => {
    const result = validateChronologyAssertion({ ...assertion, startValue: 1300, endValue: 1200 })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.issues.some(x => x.code === 'range_order')).toBe(true)
  })
  it('menolak tahun nol pada sistem BCE/CE', () => {
    const result = validateChronologyAssertion({ ...assertion, dateType: 'YEAR', startValue: 0, endValue: null, calendarSystem: 'BCE/CE', verificationStatus: 'DRAFT', sourceIds: [] })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.issues.some(x => x.code === 'no_year_zero')).toBe(true)
  })
  it('menolak minimum age yang diubah menjadi tanggal pasti', () => {
    const result = validateChronologyAssertion({ ...assertion, dateType: 'MINIMUM_AGE', startValue: null, endValue: '2020-01-01', unit: 'years BP', verificationStatus: 'DRAFT', sourceIds: [] })
    expect(result.ok).toBe(false)
  })
  it('UNKNOWN membutuhkan uncertainty dan tidak menerima tanggal tebakan', () => {
    const unknown = { ...assertion, dateType: 'UNKNOWN', startValue: null, endValue: null, periodLabel: null, uncertainty: 'Belum ada data', verificationStatus: 'DRAFT', sourceIds: [] }
    expect(validateChronologyAssertion(unknown).ok).toBe(true)
    expect(validateChronologyAssertion({ ...unknown, startValue: 1945 }).ok).toBe(false)
  })
  it('menolak klaim VERIFIED tanpa sumber/metode penanggalan', () => {
    const result = validateChronologyAssertion({ ...assertion, verificationStatus: 'VERIFIED', sourceIds: [], datingMethodId: null })
    expect(result.ok).toBe(false)
  })
})

describe('kontrak hasil agen', () => {
  it('menerima claim bersumber dengan grade dan versi', () => {
    expect(validateAgentResult(agentResult, new Set(['src-1'])).ok).toBe(true)
  })
  it('menolak sumber palsu atau tidak terdaftar', () => {
    const result = validateAgentResult({ ...agentResult, sources: [], claims: [{ ...agentResult.claims[0], sourceIds: ['invented'] }] }, new Set(['src-1']))
    expect(result.ok).toBe(false)
  })
  it('menolak hasil failed yang menyertakan claim', () => {
    const result = validateAgentResult({ ...agentResult, status: 'failed', errorCode: 'ROUTE_FAILED' })
    expect(result.ok).toBe(false)
  })
  it('menolak E0 yang berpura-pura memiliki sumber', () => {
    const result = validateAgentResult({ ...agentResult, claims: [{ ...agentResult.claims[0], evidenceGrade: 'E0' }] })
    expect(result.ok).toBe(false)
  })
})
