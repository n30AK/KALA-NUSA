import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { OFFLINE_MUSIC_CATALOG } from '../data/offlineMusicCatalog'
import { playProceduralTrack, type ProceduralMusicHandle } from '../lib/proceduralMusic'

export const REFLECTION_BANDS = [
  { id: 'alpha', name: 'Alfa', range: '8–12 Hz', beatHz: 10, use: 'Pilihan nada selisih 10 Hz untuk sesi refleksi.' },
  { id: 'theta', name: 'Theta', range: '4–8 Hz', beatHz: 6, use: 'Pilihan nada selisih 6 Hz untuk sesi refleksi.' },
  { id: 'delta', name: 'Delta', range: '0,5–4 Hz', beatHz: 2, use: 'Pilihan nada selisih 2 Hz untuk sesi refleksi.' },
] as const

export type ReflectionBandId = typeof REFLECTION_BANDS[number]['id']
export const OFFLINE_MUSIC = OFFLINE_MUSIC_CATALOG

export default function ReflectionAudioSession() {
  const [bandId, setBandId] = useState<ReflectionBandId>('alpha')
  const [binauralEnabled, setBinauralEnabled] = useState(false)
  const [musicVolume, setMusicVolume] = useState(0.8)
  const [binauralVolume, setBinauralVolume] = useState(0.25)
  const [minutes, setMinutes] = useState(3)
  const [trackUrl, setTrackUrl] = useState<string | null>(null)
  const [trackName, setTrackName] = useState('')
  const [offlineTrackId, setOfflineTrackId] = useState<string>(OFFLINE_MUSIC[0].id)
  const [playing, setPlaying] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(0)
  const [error, setError] = useState('')
  const audioRef = useRef<HTMLAudioElement>(null)
  const contextRef = useRef<AudioContext | null>(null)
  const musicRef = useRef<ProceduralMusicHandle | null>(null)
  const oscillatorsRef = useRef<OscillatorNode[]>([])
  const timerRef = useRef<number | null>(null)
  const selectedBand = REFLECTION_BANDS.find(item => item.id === bandId) ?? REFLECTION_BANDS[0]
  const selectedOfflineTrack = OFFLINE_MUSIC.find(item => item.id === offlineTrackId) ?? OFFLINE_MUSIC[0]

  useEffect(() => {
    if (!trackUrl) return
    return () => URL.revokeObjectURL(trackUrl)
  }, [trackUrl])

  useEffect(() => {
    if (!playing) return
    const interval = window.setInterval(() => setRemainingSeconds(value => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(interval)
  }, [playing])

  const stopSession = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = null
    musicRef.current?.stop()
    musicRef.current = null
    for (const oscillator of oscillatorsRef.current) {
      try { oscillator.stop() } catch { /* already stopped */ }
      oscillator.disconnect()
    }
    oscillatorsRef.current = []
    const context = contextRef.current
    contextRef.current = null
    if (context && context.state !== 'closed') void context.close()
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    setPlaying(false)
    setRemainingSeconds(0)
  }

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    musicRef.current?.stop()
    for (const oscillator of oscillatorsRef.current) {
      try { oscillator.stop() } catch { /* already stopped */ }
    }
    if (contextRef.current && contextRef.current.state !== 'closed') void contextRef.current.close()
    if (audioRef.current) audioRef.current.pause()
  }, [])

  const chooseTrack = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    stopSession()
    setError('')
    setTrackUrl(URL.createObjectURL(file))
    setTrackName(file.name)
  }

  const startSession = async () => {
    if (playing) return
    setError('')
    const needsWebAudio = !trackUrl || binauralEnabled
    if (needsWebAudio && !window.AudioContext) {
      setError(trackUrl ? 'Nada binaural tidak didukung peramban ini. Matikan pilihan nada stereo atau gunakan peramban lain.' : 'Komposisi perpustakaan memerlukan Web Audio yang tidak tersedia. Pilih berkas audio sendiri atau gunakan peramban lain.')
      return
    }
    try {
      if (needsWebAudio) {
        const context = new AudioContext()
        contextRef.current = context
        await context.resume()

        if (!trackUrl) {
          const musicBus = context.createGain()
          musicBus.gain.value = musicVolume
          musicBus.connect(context.destination)
          musicRef.current = playProceduralTrack(context, musicBus, selectedOfflineTrack, minutes * 60)
        }

        if (binauralEnabled) {
          // The tone bus is independently adjustable and mixed below the music by default.
          const binauralBus = context.createGain()
          binauralBus.gain.value = binauralVolume
          binauralBus.connect(context.destination)
          for (const [frequency, panValue] of [[220, -1], [220 + selectedBand.beatHz, 1]] as const) {
            const oscillator = context.createOscillator()
            const channelGain = context.createGain()
            const pan = context.createStereoPanner()
            oscillator.type = 'sine'
            oscillator.frequency.value = frequency
            channelGain.gain.value = 0.1
            pan.pan.value = panValue
            oscillator.connect(channelGain).connect(pan).connect(binauralBus)
            oscillator.start()
            oscillatorsRef.current.push(oscillator)
          }
        }
      }

      if (trackUrl && audioRef.current) {
        audioRef.current.loop = true
        audioRef.current.volume = musicVolume
        await audioRef.current.play()
      }
      const duration = minutes * 60
      setRemainingSeconds(duration)
      setPlaying(true)
      timerRef.current = window.setTimeout(stopSession, duration * 1000)
    } catch {
      stopSession()
      setError('Sesi tidak dapat dimulai. Periksa izin suara peramban atau pilih berkas audio yang dapat diputar.')
    }
  }

  const displayedDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(new Date())
  const mm = String(Math.floor(remainingSeconds / 60)).padStart(2, '0')
  const ss = String(remainingSeconds % 60).padStart(2, '0')

  return (
    <section className="space-y-4 rounded-2xl border border-indigo-300/20 bg-indigo-950/20 p-4" aria-labelledby="reflection-audio-title">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">Ruang refleksi · audio diputar atas pilihan pengguna</p>
        <h3 id="reflection-audio-title" className="mt-1 font-serif text-xl text-goldlight">🎧 Sesi Suara Harian</h3>
        <p className="mt-1 text-xs text-ivory/70">{displayedDate} · sesi tidak dimulai otomatis.</p>
      </header>

      <label className="block text-xs text-ivory/75">Volume musik · {Math.round(musicVolume * 100)}%
        <input type="range" min="0.2" max="1" step="0.05" value={musicVolume} onChange={event => setMusicVolume(Number(event.target.value))} disabled={playing} className="mt-1 block w-full accent-amber-300 disabled:opacity-50" />
      </label>
      <label className="flex items-start gap-2 text-xs text-ivory/75">
        <input type="checkbox" checked={binauralEnabled} onChange={event => setBinauralEnabled(event.target.checked)} disabled={playing} className="mt-0.5 accent-indigo-300" />
        <span>Tambahkan nada stereo binaural (opsional). Volume musik dan nada diatur terpisah.</span>
      </label>
      {binauralEnabled && <label className="block text-xs text-ivory/75">Volume nada stereo · {Math.round(binauralVolume * 100)}%
        <input type="range" min="0.05" max="0.5" step="0.05" value={binauralVolume} onChange={event => setBinauralVolume(Number(event.target.value))} disabled={playing} className="mt-1 block w-full accent-indigo-300 disabled:opacity-50" />
      </label>}
      <div className="grid gap-3 md:grid-cols-2">
        {binauralEnabled && <label className="text-xs text-ivory/75">Pilihan selisih nada
          <select value={bandId} onChange={event => setBandId(event.target.value as ReflectionBandId)} disabled={playing} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory disabled:opacity-50">
            {REFLECTION_BANDS.map(item => <option key={item.id} value={item.id}>{item.name} · {item.range} · {item.beatHz} Hz</option>)}
          </select>
        </label>}
        <label className="text-xs text-ivory/75">Durasi sesi
          <select value={minutes} onChange={event => setMinutes(Number(event.target.value))} disabled={playing} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory disabled:opacity-50">
            {[3, 5, 10, 15].map(value => <option key={value} value={value}>{value} menit</option>)}
          </select>
        </label>
      </div>
      {binauralEnabled && <p className="text-xs text-ivory/70">Nada stereo: 220 Hz di kiri dan {220 + selectedBand.beatHz} Hz di kanan (selisih {selectedBand.beatHz} Hz). {selectedBand.use}</p>}

      <div className="rounded-xl border border-white/10 bg-black/20 p-3">
        <label className="block text-sm font-semibold text-ivory">🎼 25 komposisi instrumental sintetis · tersedia offline</label>
        <p className="mt-1 text-xs text-ivory/60">Pilih komposisi untuk mendengar melodi sintetis berlapis selama sesi. Audio dibuat di perangkat; nada binaural tambahan tidak aktif kecuali Anda memilihnya. Nama instrumen hanya menggambarkan inspirasi bunyi, bukan rekaman atau pertunjukan tradisional autentik.</p>
        <label className="mt-3 block text-xs text-ivory/75">Perpustakaan lokal · {OFFLINE_MUSIC.length} pilihan
          <select value={offlineTrackId} onChange={event => { stopSession(); setTrackUrl(null); setTrackName(''); setOfflineTrackId(event.target.value) }} disabled={playing} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory disabled:opacity-50">
            {OFFLINE_MUSIC.map(track => <option key={track.id} value={track.id}>{track.title} · {Math.floor(track.durationSeconds / 60)} menit · bunyi sintetis</option>)}
          </select>
        </label>
        {!trackUrl && <p className="mt-2 text-xs text-sky-100">{selectedOfflineTrack.description} Nuansa: {selectedOfflineTrack.mood}. Tempo: {selectedOfflineTrack.bpm} BPM.</p>}
        {trackUrl && <p className="mt-2 text-xs text-sky-100">Berkas pilihan Anda menggantikan komposisi perpustakaan selama sesi.</p>}
        <p className="mt-1 text-[10px] text-amber-100/80">Komposisi ini dibuat secara sintetis, bukan rekaman instrumen tradisional. Nuansa bunyi tidak mewakili satu tradisi tertentu dan bukan klaim bebas hak.</p>
        <label className="mt-3 block text-xs text-ivory/75">Atau pilih musik sendiri dari perangkat (opsional)
          <input type="file" accept="audio/*" onChange={chooseTrack} disabled={playing} className="mt-1 block w-full text-xs text-ivory file:mr-3 file:rounded-lg file:border-0 file:bg-white/15 file:px-3 file:py-2 file:text-ivory disabled:opacity-50" />
        </label>
        {trackUrl && <p className="mt-2 break-all text-xs text-sky-100">Musik pilihan Anda: {trackName} · diputar dari perangkat ini, tidak diunggah atau disimpan oleh aplikasi.</p>}
        {trackUrl && <audio ref={audioRef} src={trackUrl} controls preload="metadata" className="mt-2 w-full" />}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {!playing ? <button type="button" onClick={() => void startSession()} className="rounded-xl bg-gold px-4 py-2.5 text-sm font-bold text-obsidian">Mulai sesi {minutes} menit</button> : <button type="button" onClick={stopSession} className="rounded-xl bg-rose-800 px-4 py-2.5 text-sm font-bold text-white">Hentikan sesi</button>}
        <span role="status" aria-live="polite" className="text-sm text-ivory/80">{playing ? `Memutar ${trackUrl ? trackName : selectedOfflineTrack.title}${binauralEnabled ? ' + nada stereo' : ''} · ${mm}:${ss} tersisa` : 'Sesi berhenti'}</span>
      </div>
      {error && <p role="alert" className="rounded-lg border border-rose-300/30 bg-rose-950/40 p-2 text-xs text-rose-100">{error}</p>}

      <div className="space-y-2 rounded-xl border border-amber-300/20 bg-amber-950/20 p-3 text-xs text-amber-100/90">
        <p>Alpha/theta/delta pada kontrol ini merujuk pada laju selisih nada audio pilihan, bukan gelombang otak yang diukur. Efek pada suasana hati atau aktivitas otak tidak dijanjikan dan pengalaman tiap orang berbeda.</p>
        <p>Sesi ini adalah pilihan refleksi pribadi—bukan terapi, bukan bukti penyelarasan frekuensi antar-manusia atau dengan semesta, dan bukan pengganti saran tenaga kesehatan. Gunakan volume nyaman, sebaiknya headphone untuk efek stereo, hentikan bila terasa tidak nyaman, dan jangan gunakan saat berkendara.</p>
      </div>
    </section>
  )
}
