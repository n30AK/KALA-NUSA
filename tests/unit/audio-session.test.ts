import { describe, expect, it, vi } from 'vitest'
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

  it('menghasilkan not-nota musik berlapis dan menjadwalkan melodi saat sesi berlangsung', async () => {
    const { playProceduralTrack } = await import('../../src/lib/proceduralMusic')
    vi.useFakeTimers()
    try {
      for (const track of OFFLINE_MUSIC_CATALOG) {
        const oscillators: Array<{ start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }> = []
        const gains: Array<{ value: number; setValueAtTime: ReturnType<typeof vi.fn>; exponentialRampToValueAtTime: ReturnType<typeof vi.fn>; setTargetAtTime: ReturnType<typeof vi.fn> }> = []
        const connectable = () => ({ connect: (target: unknown) => target, disconnect: vi.fn() })
        const context = {
          currentTime: 0,
          destination: {},
          createGain: () => {
            const gain = { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), setTargetAtTime: vi.fn() }
            gains.push(gain)
            return { ...connectable(), gain }
          },
          createBiquadFilter: () => ({ ...connectable(), type: 'lowpass', frequency: { value: 0 } }),
          createOscillator: () => {
            const oscillator = { ...connectable(), type: 'sine', frequency: { setValueAtTime: vi.fn(), setTargetAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, start: vi.fn(), stop: vi.fn(), onended: null as (() => void) | null }
            oscillators.push(oscillator)
            return oscillator
          },
        }

        const handle = playProceduralTrack(context as unknown as AudioContext, {} as AudioNode, track)
        expect(gains[0]?.value, track.id).toBe(0.85)
        expect(oscillators.length, track.id).toBeGreaterThan(1)
        expect(oscillators.every(oscillator => oscillator.start.mock.calls.length === 1), track.id).toBe(true)
        const firstEventVoices = oscillators.length
        context.currentTime = 4
        await vi.advanceTimersByTimeAsync(100)
        expect(oscillators.length, track.id).toBeGreaterThan(firstEventVoices)
        handle.stop()
        expect(oscillators.every(oscillator => oscillator.stop.mock.calls.length >= 1), track.id).toBe(true)
      }
    } finally {
      vi.useRealTimers()
    }
  })

  it('menghasilkan trek sepenuhnya di browser tanpa ketergantungan kepada aset atau streaming jaringan', async () => {
    const source = await import('../../src/lib/proceduralMusic')
    expect(source.playProceduralTrack).toBeTypeOf('function')
    expect(OFFLINE_MUSIC_CATALOG.every(track => !('src' in track))).toBe(true)
  })
})
