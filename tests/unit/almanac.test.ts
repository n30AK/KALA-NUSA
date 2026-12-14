import { describe, expect, it } from 'vitest'
import { createLocalObservation, validateObservationDraft, type ObservationDraft } from '../../src/domain/almanac'
import { routeAgent } from '../../src/lib/agents'

const draft: ObservationDraft = {
  threadId: 'seasonal-signs',
  observedOn: '2026-12-13',
  region: '  Mojokerto  ',
  indicator: ' Curah hujan ',
  value: 'Catatan dari lembar pengamatan contoh',
  sourceReference: '  Arsip pengamatan lokal, halaman 2  ',
  methodNote: '  Belum diverifikasi  ',
}

describe('catatan almanak lokal', () => {
  it('menolak pengamatan tanpa tanggal, lokasi, indikator, nilai, atau rujukan/metode', () => {
    const issues = validateObservationDraft({
      ...draft,
      observedOn: '2027-02-30',
      region: ' ',
      indicator: '',
      value: '',
      sourceReference: '',
    }, new Date('2026-12-13T12:00:00.000Z'))
    expect(issues).toHaveLength(5)
  })

  it('menolak tanggal masa depan agar skenario tidak tersimpan sebagai pengamatan', () => {
    const issues = validateObservationDraft({ ...draft, observedOn: '2026-12-14' }, new Date('2026-12-13T12:00:00.000Z'))
    expect(issues).toContain('Tanggal pengamatan tidak boleh di masa depan; skenario bukan pengamatan.')
  })

  it('membuat catatan lokal dengan status belum diverifikasi dan menormalkan teks', () => {
    const observation = createLocalObservation(draft, new Date('2026-12-13T12:00:00.000Z'))
    expect(observation.recordKind).toBe('local_observation')
    expect(observation.verificationStatus).toBe('unreviewed')
    expect(observation.region).toBe('Mojokerto')
    expect(observation.sourceReference).toBe('Arsip pengamatan lokal, halaman 2')
    expect(observation.recordedAt).toBe('2026-12-13T12:00:00.000Z')
  })

  it('tidak mengarang kutipan naskah ketika ditanya tentang ramalan', () => {
    const answer = routeAgent('Apakah ramalan Joyoboyo tentang pesawat terbukti?')
    expect(answer.teks).toContain('belum menyediakan katalog naskah primer')
    expect(answer.teks).toContain('tidak akan mengarang kutipan')
  })

  it('tidak mengizinkan thread kajian yang tidak dikenal', () => {
    const issues = validateObservationDraft({ ...draft, threadId: 'unknown-thread' as ObservationDraft['threadId'] })
    expect(issues).toContain('Pilih pertanyaan kajian yang tersedia.')
  })
})
