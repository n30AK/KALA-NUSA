import { describe, expect, it } from 'vitest'
import { buildAlmanacCapsule, createLocalObservation } from '../../src/domain/almanac'

const stamp = new Date('2026-12-13T09:30:00.000Z')
const observation = createLocalObservation({
  threadId: 'seasonal-signs',
  observedOn: '2026-12-12',
  region: 'Mojokerto',
  indicator: 'fase tanaman',
  value: 'catatan contoh',
  sourceReference: 'catatan lapangan milik pengguna',
  methodNote: 'Uji transfer tanpa klaim verifikasi',
}, stamp)

describe('kapsul pengetahuan portabel', () => {
  it('mempertahankan struktur, provenance dan ketidakpastian tanpa memasukkan PDF binary', () => {
    const capsule = buildAlmanacCapsule([observation], stamp)
    expect(capsule.format).toBe('kala-nusa.almanac-capsule')
    expect(capsule.schemaVersion).toBe(1)
    expect(capsule.sources[0]).toMatchObject({ sourceCode: 'KALENDER-2027-PDF', licenseReviewStatus: 'belum ditinjau', binaryIncluded: false })
    expect(capsule.observations[0]).toMatchObject({ id: observation.id, verificationStatus: 'unreviewed', recordKind: 'local_observation', region: 'Mojokerto', recordedAt: stamp.toISOString(), updatedAt: stamp.toISOString() })
    expect(capsule.userSuppliedReferences).toEqual([{ referenceText: 'catatan lapangan milik pengguna', attributionType: 'user_supplied_unreviewed', verified: false }])
    expect(capsule.preservationNote).toContain('belum diverifikasi')
    expect(capsule.integrityNote).toContain('bukan tanda tangan digital')
    expect(JSON.stringify(capsule)).not.toContain('JVBERi0')
  })
})
