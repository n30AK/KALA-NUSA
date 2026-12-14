import { describe, expect, it } from 'vitest'
import { OFFLINE_MUSIC_CATALOG, OFFLINE_MUSIC_DURATION_SECONDS } from '../../src/data/offlineMusicCatalog'
import { REFLECTION_BANDS } from '../../src/components/ReflectionAudioSession'

describe('sesi audio refleksi', () => {
  it('menyediakan pilihan selisih nada untuk Alfa, Theta, dan Delta tanpa mengklaim pengukuran EEG', () => {
    expect(REFLECTION_BANDS.map(band => [band.id, band.beatHz])).toEqual([
      ['alpha', 10], ['theta', 6], ['delta', 2],
    ])
    expect(REFLECTION_BANDS.every(band => band.use.includes('sesi refleksi'))).toBe(true)
  })

  it('menyediakan setidaknya 25 komposisi instrumental sintetis offline berdurasi sekurang-kurangnya tiga menit', () => {
    expect(OFFLINE_MUSIC_CATALOG.length).toBeGreaterThanOrEqual(25)
    expect(OFFLINE_MUSIC_DURATION_SECONDS).toBeGreaterThanOrEqual(180)
    expect(new Set(OFFLINE_MUSIC_CATALOG.map(track => track.id)).size).toBe(OFFLINE_MUSIC_CATALOG.length)
    for (const track of OFFLINE_MUSIC_CATALOG) {
      expect(track.durationSeconds).toBeGreaterThanOrEqual(180)
      expect(track.notes.length).toBeGreaterThanOrEqual(7)
      expect(track.offline).toBe(true)
      expect(track.audioSource).toBe('procedural_web_audio_no_third_party_recordings')
      expect(track.licenseStatus).toBe('project_distribution_review_required')
      expect(track.timbre).toBeTruthy()
      expect(track.description.length).toBeGreaterThan(10)
    }
  })

  it('menghasilkan trek sepenuhnya di browser tanpa ketergantungan kepada aset atau streaming jaringan', async () => {
    const source = await import('../../src/lib/proceduralMusic')
    expect(source.playProceduralTrack).toBeTypeOf('function')
    expect(OFFLINE_MUSIC_CATALOG.every(track => !('src' in track))).toBe(true)
  })
})
