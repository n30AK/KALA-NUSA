import { Component, ErrorInfo, ReactNode, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import SceneRenderer, { SceneMode } from './components/SceneRenderer'
import CalendarPdfView from './components/CalendarPdfView'
import AlmanacLibrary from './components/AlmanacLibrary'
import AlmanacObservatory from './components/AlmanacObservatory'
import ReflectionAudioSession from './components/ReflectionAudioSession'
import type { AlmanacThreadId } from './data/almanacThreads'
import type { LocalObservation } from './domain/almanac'
import type { ZoneId } from './components/Scene3D'
import { getDayInfo, formatID } from './lib/calendarEngine'
import { routeAgent, QUICK_PROMPTS, AgentReply } from './lib/agents'
import { respondToEverydayConversation } from './lib/everydayConversation'
import { clearConversationMemory, loadConversationMemory, persistConversationMemory } from './lib/chatMemory'
import { speakID, startListening, speechSupported, recognitionSupported } from './lib/speech'
import { WISDOM, DOA_REFLEKSI } from './data/content'
import NewsFeed from './components/NewsFeed'
import { AGENT_SPECIFICATIONS } from './data/agentRegistry'
import { answerWithLocalAgents, clearLocalLanguageModelCache, isLocalLanguageModelCached, loadLocalLanguageModel, LOCAL_MODEL, type LocalEngine } from './lib/localModel'
import { buildExtractiveResearchReply, formatResearchEvidence, researchOnline, shouldResearchOnline, type OnlineResearchResult } from './lib/onlineResearch'
import { publicUrl } from './lib/publicUrl'
import RegionalCompanionSetup from './components/RegionalCompanionSetup'
import CommunityRooms from './components/CommunityRooms'
import DeveloperSuggestions from './components/DeveloperSuggestions'
import DevelopmentSupport from './components/DevelopmentSupport'
import { DEFAULT_TRADITION_PREFERENCES, normalizeTraditionPreferences, type TraditionPreferences } from './domain/traditionPreferences'

type View = ZoneId
const NAV: { id: View; label: string; ikon: string }[] = [
  { id: 'gerbang', label: 'Gerbang', ikon: '🏛️' },
  { id: 'kalender', label: 'Kalender 2027', ikon: '📅' },
  { id: 'perpustakaan', label: 'Perpustakaan', ikon: '📜' },
  { id: 'observatorium', label: 'Observatorium', ikon: '🔭' },
  { id: 'ai', label: 'AI Companion', ikon: '✨' },
  { id: 'pusat', label: 'Pusat Kendali', ikon: '🧭' },
]

function preferredSceneMode(): SceneMode {
  if (typeof window === 'undefined') return '3d'
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  return window.innerWidth < 700 || memory <= 4 ? '2d' : '3d'
}
function localISO(d: Date) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

function Badge({ jenis }: { jenis: string }) {
  const warna: Record<string, string> = { Tradisi: 'bg-amber-900 text-amber-200', Sejarah: 'bg-stone-700 text-stone-100', 'Riset Akademik': 'bg-sky-900 text-sky-200', 'Bukti Empiris': 'bg-emerald-900 text-emerald-200', 'Data Real-time': 'bg-teal-900 text-teal-200', Simulasi: 'bg-rose-900 text-rose-200' }
  return <span className={`text-[10px] px-2 py-0.5 rounded-full ${warna[jenis] ?? 'bg-stone-700 text-stone-100'}`}>{jenis}</span>
}

function useLocal<T>(key: string, init: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [v, setV] = useState<T>(() => { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) as T : init } catch { return init } })
  const set = (nv: T | ((prev: T) => T)) => { setV(prev => { const next = typeof nv === 'function' ? (nv as (p: T) => T)(prev) : nv; try { localStorage.setItem(key, JSON.stringify(next)) } catch {} return next }) }
  return [v, set]
}

function loadTraditionPreferences(): TraditionPreferences {
  const key = 'kn-tradition-preferences-v1'
  try {
    const saved = localStorage.getItem(key)
    const preferences = saved
      ? normalizeTraditionPreferences(JSON.parse(saved))
      : { ...DEFAULT_TRADITION_PREFERENCES }

    const legacyProfileText = localStorage.getItem('kn-profile')
    if (legacyProfileText) {
      const legacyProfile = JSON.parse(legacyProfileText) as Record<string, unknown>
      const oldBirthDate = legacyProfile.tanggalLahir
      if (!saved && typeof oldBirthDate === 'string' && oldBirthDate !== '1995-05-10') {
        preferences.birthDate = oldBirthDate
      }
      if ('tanggalLahir' in legacyProfile) {
        delete legacyProfile.tanggalLahir
        localStorage.setItem('kn-profile', JSON.stringify(legacyProfile))
      }
    }
    if (!saved) localStorage.setItem(key, JSON.stringify(preferences))
    return preferences
  } catch {
    return { ...DEFAULT_TRADITION_PREFERENCES }
  }
}

function AppContent() {
  const [view, setView] = useLocal<View>('kn-view', 'gerbang')
  const [loading, setLoading] = useState(true)
  const [onboard, setOnboard] = useLocal('kn-onboard', false)
  const [night, setNight] = useState(false)
  const [autoRotate, setAutoRotate] = useState(true)
  const [sceneMode, setSceneMode] = useLocal<SceneMode>('kn-scene-mode', preferredSceneMode())
  const [sound, setSound] = useState(false)
  const [voiceOut, setVoiceOut] = useLocal('kn-voice', true)
  const [traditionPreferences, setTraditionPreferences] = useLocal<TraditionPreferences>('kn-tradition-preferences-v1', loadTraditionPreferences())
  const [profile, setProfile] = useLocal('kn-profile', { nama: '', kota: '' })
  const [selectedAlmanacThread, setSelectedAlmanacThread] = useState<AlmanacThreadId | null>(null)
  const [almanacObservations, setAlmanacObservations] = useLocal<LocalObservation[]>('kn-almanac-observations', [])
  const [selectedISO, setSelectedISO] = useLocal('kn-selected-date', '2027-01-01')
  const selected = useMemo(() => { const [y, m, d] = selectedISO.split('-').map(Number); return new Date(y, m - 1, d) }, [selectedISO])
  const setSelected = (d: Date) => setSelectedISO(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)
  const audioRef = useRef<AudioContext | null>(null)

  useEffect(() => { const t = setTimeout(() => setLoading(false), 1400); return () => clearTimeout(t) }, [])

  useEffect(() => {
    if (sound) {
      const ctx = new AudioContext()
      audioRef.current = ctx
      const o = ctx.createOscillator(); const g = ctx.createGain()
      o.type = 'sine'; o.frequency.value = 110; g.gain.value = 0.03
      o.connect(g); g.connect(ctx.destination); o.start()
      return () => { o.stop(); ctx.close() }
    }
  }, [sound])

  const onZone = (z: ZoneId) => { setView(z as View); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const todayInfo = useMemo(() => getDayInfo(new Date()), [])

  if (loading) return (
    <div role="status" aria-live="polite" className="min-h-screen bg-obsidian text-ivory flex flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="text-5xl animate-pulse">🛕</div>
      <h1 className="font-serif text-3xl text-goldlight">KALA NUSA</h1>
      <p className="text-sm text-ivory/70">Membaca Waktu, Memahami Kehidupan</p>
      <div className="w-56 h-2 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-gold animate-pulse" style={{ width: '70%' }} /></div>
      <p className="text-xs text-ivory/50">Memuat dunia Nusantara…</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-obsidian/90 backdrop-blur border-b border-gold/30 px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🛕</span>
          <div>
            <div className="flex items-center gap-2"><div className="font-serif text-goldlight leading-none">KALA NUSA</div><span aria-label="Status produk: prototipe, belum dinyatakan siap komersial" className="rounded-full border border-amber-300/30 px-1.5 py-0.5 text-[8px] font-bold tracking-wide text-amber-100">PROTOTIPE</span></div>
            <div className="text-[10px] text-ivory/60">Membaca Waktu, Memahami Kehidupan</div>
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs">
          <button aria-label="Siang malam" onClick={() => setNight(!night)} className="px-2 py-1.5 rounded-lg bg-white/10">{night ? '☀️' : '🌙'}</button>
          <button aria-label="Suara latar" onClick={() => setSound(!sound)} className="px-2 py-1.5 rounded-lg bg-white/10">{sound ? '🔊' : '🔇'}</button>
          <button aria-label="Putar otomatis" onClick={() => setAutoRotate(!autoRotate)} className="px-2 py-1.5 rounded-lg bg-white/10">{autoRotate ? '⏸️' : '▶️'}</button>
          <button aria-label="Ganti mode tampilan 2D atau 3D" onClick={() => setSceneMode(sceneMode === '3d' ? '2d' : '3d')} className="px-2 py-1.5 rounded-lg bg-white/10">{sceneMode === '3d' ? '3D' : '2D'}</button>
          <span className="hidden sm:inline text-ivory/60 ml-1">{todayInfo.weton}</span>
        </div>
      </header>

      {/* Onboarding */}
      {!onboard && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-emerald2 border border-gold/40 rounded-2xl max-w-md w-full p-6">
            <h2 className="font-serif text-2xl text-goldlight mb-2">Selamat Datang di KALA NUSA</h2>
            <p className="text-sm text-ivory/80 mb-3">Jelajahi dunia 3D Nusantara: kalender 2027 lengkap (Masehi, Hijriah, pasaran, weton), naskah leluhur, observatorium, dan AI Companion berbahasa Indonesia.</p>
            <ul className="text-sm space-y-1 mb-4 text-ivory/80">
              <li>• Seret untuk memutar kamera 3D; ketuk candi untuk berpindah zona.</li>
              <li>• Semua keyakinan dilabeli: Tradisi / Sejarah / Riset / Bukti / Simulasi.</li>
              <li>• Data inti tetap lokal; simpan riwayat chat hanya jika Anda mengaktifkan memori.</li>
            </ul>
            <label className="text-xs block mb-1">Nama Anda</label>
            <input value={profile.nama} onChange={e => setProfile({ ...profile, nama: e.target.value })} className="w-full mb-3 px-3 py-2 rounded-lg bg-black/40 border border-gold/30" />
            <button onClick={() => setOnboard(true)} className="w-full py-2.5 rounded-xl bg-gold text-obsidian font-bold">Mulai Menjelajah →</button>
          </div>
        </div>
      )}

      {/* Nav desktop */}
      <nav className="hidden md:flex gap-2 px-4 py-2 border-b border-white/10 overflow-x-auto">
        {NAV.map(n => <button key={n.id} aria-current={view === n.id ? 'page' : undefined} onClick={() => setView(n.id)} className={`px-3 py-2 rounded-xl text-sm whitespace-nowrap ${view === n.id ? 'bg-gold text-obsidian font-bold' : 'bg-white/10'}`}>{n.ikon} {n.label}</button>)}
      </nav>

      <main className="pb-24 md:pb-8">
        {view === 'gerbang' && <Gerbang onZone={onZone} night={night} autoRotate={autoRotate} sceneMode={sceneMode} selected={selected} setSelected={setSelected} />}
        {view === 'kalender' && <CalendarPdfView />}
        {view === 'perpustakaan' && (
          <AlmanacLibrary
            selectedThreadId={selectedAlmanacThread}
            onOpenObservatory={threadId => { setSelectedAlmanacThread(threadId); setView('observatorium'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
          />
        )}
        {view === 'observatorium' && (
          <AlmanacObservatory
            threadId={selectedAlmanacThread}
            observations={almanacObservations}
            onSelectThread={setSelectedAlmanacThread}
            onAddObservation={observation => setAlmanacObservations(previous => [observation, ...previous])}
            onDeleteObservation={id => setAlmanacObservations(previous => previous.filter(item => item.id !== id))}
          />
        )}
        {view === 'ai' && <AICompanion voiceOut={voiceOut} setVoiceOut={setVoiceOut} />}
        {view === 'pusat' && <Pusat profile={profile} setProfile={setProfile} traditionPreferences={traditionPreferences} setTraditionPreferences={setTraditionPreferences} />}
      </main>

      {/* Nav mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-obsidian/95 border-t border-gold/30 flex justify-around py-2" style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}>
        {NAV.map(n => <button key={n.id} onClick={() => setView(n.id)} className={`flex flex-col items-center text-[10px] px-1 ${view === n.id ? 'text-goldlight' : 'text-ivory/60'}`}><span className="text-lg">{n.ikon}</span>{n.label.split(' ')[0]}</button>)}
      </nav>
    </div>
  )
}

function Gerbang({ onZone, night, autoRotate, sceneMode, selected, setSelected }: { onZone: (z: ZoneId) => void; night: boolean; autoRotate: boolean; sceneMode: SceneMode; selected: Date; setSelected: (d: Date) => void }) {
  const info = getDayInfo(selected)
  const wisdom = WISDOM[new Date().getDate() % WISDOM.length]
  return (
    <div>
      <section className="relative">
        <div className="h-[52vh] min-h-[340px]">
          <SceneRenderer onZone={onZone} night={night} autoRotate={autoRotate} mode={sceneMode} />
        </div>
        <div className="absolute top-3 left-3 bg-black/60 rounded-xl px-3 py-2 text-xs max-w-[240px]">
          <div className="text-goldlight font-bold">Dunia {sceneMode.toUpperCase()} Nusantara</div>
          <div className="text-ivory/80">{sceneMode === '3d' ? 'Seret untuk memutar • Ketuk candi atau label ruang' : 'Pilih kartu ruang di bawah untuk menjelajah'}</div>
        </div>
      </section>
      <div className="p-4 max-w-6xl mx-auto space-y-4">
        <div className="grid md:grid-cols-3 gap-3">
          {(['gerbang', 'kalender', 'perpustakaan', 'observatorium', 'ai', 'pusat'] as ZoneId[]).map(z => (
            <button key={z} onClick={() => onZone(z)} className="text-left bg-emerald2 border border-gold/30 rounded-2xl p-4 hover:border-gold">
              <div className="font-serif text-goldlight">{z === 'gerbang' ? '🏛️ Gerbang Peradaban' : z === 'kalender' ? '📅 Kalender 2027' : z === 'perpustakaan' ? '📜 Perpustakaan Leluhur' : z === 'observatorium' ? '🔭 Observatorium Sangkala' : z === 'ai' ? '✨ Ruang AI Companion' : '🧭 Pusat Kendali Kehidupan'}</div>
              <div className="text-xs text-ivory/70 mt-1">Ketuk untuk masuk →</div>
            </button>
          ))}
        </div>
        <div className="bg-emerald2 border border-gold/30 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-1"><h3 className="font-serif text-goldlight">Hikmah Hari Ini</h3><Badge jenis={wisdom.jenis} /></div>
          <p className="text-lg font-serif">“{wisdom.teks}”</p>
          <p className="text-xs text-ivory/60 mt-1">{wisdom.sumber} — {wisdom.konteks}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2" aria-label="Feed hikmah dan refleksi">{WISDOM.map((item, i) => <article key={`${item.sumber}-${i}`} className="rounded-xl border border-white/10 bg-black/20 p-3"><div className="mb-1 flex items-center justify-between gap-2"><span className="text-xs font-semibold text-goldlight">Refleksi {i + 1}</span><Badge jenis={item.jenis} /></div><p className="text-sm">{item.teks}</p><p className="mt-1 text-xs text-white/50">{item.sumber} · {item.konteks}</p></article>)}</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h3 className="font-serif text-goldlight mb-2">Hari Ini — {formatID(new Date())}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
            <div className="bg-black/30 rounded-xl p-3">Weton<div className="font-bold text-goldlight">{getDayInfo(new Date()).weton}</div></div>
            <div className="bg-black/30 rounded-xl p-3">Neptu<div className="font-bold text-goldlight">{getDayInfo(new Date()).neptuTotal}</div></div>
            <div className="bg-black/30 rounded-xl p-3">Hijriah<div className="font-bold text-goldlight text-xs">{getDayInfo(new Date()).hijri}</div></div>
            <div className="bg-black/30 rounded-xl p-3">Pasaran<div className="font-bold text-goldlight">{getDayInfo(new Date()).pasaran}</div></div>
          </div>
          <label className="mt-3 block text-xs text-ivory/70">Pilih tanggal kalender 2027<input type="date" min="2027-01-01" max="2027-12-31" value={localISO(selected)} onChange={e => e.target.value && setSelected(new Date(e.target.value + 'T00:00:00'))} className="mt-1 block px-3 py-2 rounded-lg bg-black/40 border border-gold/30 text-sm" /></label>
          <p className="text-xs text-ivory/60 mt-1">Dipilih: {info.weton} — neptu {info.neptuTotal}. {info.provenance}</p>
        </div>
        <ThreeEra />
      </div>
    </div>
  )
}

function ThreeEra() {
  const [topik, setTopik] = useState('kalender')
  const data: Record<string, { lalu: string; kini: string; nanti: string }> = {
    kalender: { lalu: 'Kalender Jawa menggabungkan siklus 5 pasaran dan 7 hari (siklus 35 hari).', kini: 'Kalender Masehi + Hijriah dipakai resmi; pasaran hidup dalam budaya.', nanti: 'KALA NUSA menggabungkan ketiganya secara transparan dalam satu layar.' },
    naskah: { lalu: 'Naskah ditulis di lontar, kulit kayu, dan kertas daluang.', kini: 'Digitalisasi arsip menyelamatkan naskah dari kerusakan.', nanti: 'Eksplorasi digital berlisensi dengan sitasi arsip.' },
    sungai: { lalu: 'Sungai adalah urat nadi peradaban Majapahit.', kini: 'Sungai menghadapi polusi dan perubahan iklim.', nanti: 'Perencanaan berbasis data BMKG dan komunitas.' },
  }
  const d = data[topik]
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
      <h3 className="font-serif text-goldlight mb-2">Mesin Tiga Era</h3>
      <div className="flex gap-2 mb-3 flex-wrap">{Object.keys(data).map(k => <button key={k} onClick={() => setTopik(k)} className={`px-3 py-1.5 rounded-full text-xs ${topik === k ? 'bg-gold text-obsidian font-bold' : 'bg-white/10'}`}>{k}</button>)}</div>
      <div className="grid md:grid-cols-3 gap-2 text-sm">
        <div className="bg-black/30 rounded-xl p-3"><Badge jenis="Sejarah" /><div className="font-bold mt-1">Masa Lalu</div><p className="text-ivory/80 text-xs mt-1">{d.lalu}</p></div>
        <div className="bg-black/30 rounded-xl p-3"><Badge jenis="Bukti Empiris" /><div className="font-bold mt-1">Bukti Kini</div><p className="text-ivory/80 text-xs mt-1">{d.kini}</p></div>
        <div className="bg-black/30 rounded-xl p-3"><Badge jenis="Riset Akademik" /><div className="font-bold mt-1">Rencana</div><p className="text-ivory/80 text-xs mt-1">{d.nanti}</p></div>
      </div>
    </div>
  )
}

const INITIAL_CHAT: any[] = [{ role: 'ai', teks: 'Halo! Aku Kala, pendamping KALA NUSA. Kita bisa ngobrol santai, membahas sapaan harian, dan mencoba beberapa topik pengetahuan umum dasar. Jika aku belum tahu jawabannya, aku akan mengatakannya terus terang. Selamat datang—apa yang ingin kamu ceritakan atau tanyakan?', agenNama: 'Pendamping Kala', jenis: 'Percakapan Umum', waktu: '—' }]

function AICompanion({ voiceOut, setVoiceOut }: any) {
  const [memoryEnabled, setMemoryEnabled] = useLocal<boolean>('kn-chat-memory-enabled', false)
  const [msgs, setMsgs] = useState<any[]>(() => loadConversationMemory() ?? INITIAL_CHAT)
  const [voiceURI, setVoiceURI] = useLocal('kn-speech-voice-uri', '')
  const [voiceRate, setVoiceRate] = useLocal('kn-speech-rate', .92)
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([])
  const [humanIntroUrl, setHumanIntroUrl] = useState<string | null>(null)
  const [humanIntroName, setHumanIntroName] = useState('')
  const humanIntroRef = useRef<HTMLAudioElement>(null)
  const engineRef = useRef<LocalEngine | null>(null)
  const [modelReady, setModelReady] = useState(false)
  const [modelBusy, setModelBusy] = useState(false)
  const [modelProgress, setModelProgress] = useState('Model belum dimuat.')
  const [modelError, setModelError] = useState('')
  const [modelLicenseAcknowledged, setModelLicenseAcknowledged] = useState(false)
  const [modelCacheStatus, setModelCacheStatus] = useState<'unknown' | 'cached' | 'missing'>('unknown')
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [listenErr, setListenErr] = useState('')
  const [agenAktif, setAgenAktif] = useState('orchestrator')

  useEffect(() => {
    if (!humanIntroUrl) return
    return () => URL.revokeObjectURL(humanIntroUrl)
  }, [humanIntroUrl])

  useEffect(() => {
    persistConversationMemory(msgs, memoryEnabled)
  }, [memoryEnabled, msgs])

  useEffect(() => {
    if (!speechSupported()) return
    const refreshVoices = () => setAvailableVoices(window.speechSynthesis.getVoices().filter(voice => voice.lang.toLowerCase().startsWith('id')))
    refreshVoices()
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoices)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', refreshVoices)
  }, [])

  const chooseHumanIntro = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setHumanIntroUrl(URL.createObjectURL(file))
    setHumanIntroName(file.name)
  }

  useEffect(() => () => {
    const engine = engineRef.current
    engineRef.current = null
    if (engine) void engine.unload()
  }, [])

  const checkModelCache = async () => {
    setModelBusy(true)
    setModelError('')
    try {
      const cached = await isLocalLanguageModelCached()
      setModelCacheStatus(cached ? 'cached' : 'missing')
      setModelProgress(cached ? 'Paket model ditemukan di cache browser.' : 'Paket model belum ada di cache browser.')
    } catch (error) {
      setModelError(error instanceof Error ? error.message : 'Status cache belum dapat diperiksa.')
    } finally { setModelBusy(false) }
  }

  const activateLocalModel = async () => {
    if (!modelLicenseAcknowledged) {
      setModelError('Tinjau halaman model dan konfirmasi lisensi/ketentuannya terlebih dahulu.')
      return
    }
    setModelBusy(true)
    setModelError('')
    setModelProgress('Menyiapkan WebGPU…')
    try {
      const engine = await loadLocalLanguageModel(setModelProgress)
      engineRef.current = engine
      setModelReady(true)
      setModelCacheStatus('cached')
      setModelProgress('Model siap; inferensi berikutnya berjalan di perangkat ini.')
    } catch (error) {
      setModelReady(false)
      setModelError(error instanceof Error ? error.message : 'Model lokal gagal dimuat. Periksa dukungan WebGPU, ruang penyimpanan, dan jaringan untuk unduhan pertama.')
    } finally { setModelBusy(false) }
  }

  const forgetLocalModel = async () => {
    setModelBusy(true)
    setModelError('')
    try {
      const engine = engineRef.current
      engineRef.current = null
      if (engine) await engine.unload()
      await clearLocalLanguageModelCache()
      setModelReady(false)
      setModelCacheStatus('missing')
      setModelProgress('Cache model lokal telah dihapus.')
    } catch (error) {
      setModelError(error instanceof Error ? error.message : 'Cache model belum dapat dihapus.')
    } finally { setModelBusy(false) }
  }

  const setConversationMemory = (enabled: boolean) => {
    setMemoryEnabled(enabled)
    if (!enabled) clearConversationMemory()
  }

  const send = (text: string) => {
    if (!text.trim()) return
    const previousUserText = [...msgs].reverse().find(message => message.role === 'user')?.teks as string | undefined
    const isFollowUp = /^(itu|yang tadi|lanjut|lebih detail|jelaskan lagi|bagaimana dengan itu|kenapa begitu|dan kalau)/i.test(text.trim())
    const routedText = isFollowUp && previousUserText ? `${previousUserText}. Pertanyaan lanjutan: ${text}` : text
    const userMsg = { role: 'user', teks: text }
    setMsgs(prev => [...prev, userMsg]); setInput(''); setTyping(true)
    setTimeout(async () => {
      try {
        let r: AgentReply
        let onlineResearch: OnlineResearchResult | undefined
        const everydayReply = respondToEverydayConversation(routedText, previousUserText)
        const researchAttempted = !everydayReply && !isFollowUp && shouldResearchOnline(text)
        setModelProgress(researchAttempted ? 'Mencari konteks dan ringkasan sumber secara otomatis…' : 'Menyiapkan jawaban…')
        if (researchAttempted) {
          try {
            // Only extracted subject terms from this submitted question are sent; never include chat history/profile/audio.
            onlineResearch = await researchOnline(text)
          } catch {
            onlineResearch = undefined
          }
        }

        if (everydayReply) {
          r = everydayReply
          setAgenAktif('orchestrator')
        } else if (engineRef.current) {
          const localFact = routeAgent(routedText)
          const localEvidence = [
            localFact.agen === 'orchestrator' ? '' : `${localFact.teks}\nProvenance tool lokal: ${localFact.sumber}`,
            onlineResearch ? `HASIL PENELUSURAN ONLINE (sekunder, perlu verifikasi):\n${formatResearchEvidence(onlineResearch)}` : '',
          ].filter(Boolean).join('\n\n')
          const history = msgs.slice(-14).flatMap(message => {
            if (message.role !== 'user' && message.role !== 'ai') return []
            return [{ role: message.role === 'ai' ? 'assistant' as const : 'user' as const, content: String(message.teks ?? '').slice(0, 500) }]
          })
          const result = await answerWithLocalAgents(engineRef.current, routedText, history, {
            forcedAgentId: agenAktif,
            localEvidence,
            hasOnlineResearch: Boolean(onlineResearch),
            onStage: setModelProgress,
          })
          r = {
            agen: result.agentIds[0] ?? 'orchestrator',
            agenNama: result.agentNames.join(' + '),
            jenis: onlineResearch ? 'Riset Akademik' : 'Model Lokal',
            kepercayaan: result.sourceStatus,
            teks: result.text,
            sumber: onlineResearch ? `${result.modelName} · ${result.stageSummary} · ringkasan ensiklopedia dan metadata bibliografis; belum verifikasi full-text` : `${result.modelName} · ${result.stageSummary}; jawaban model belum diverifikasi`,
            waktu: new Date().toLocaleTimeString('id-ID'),
            references: onlineResearch?.references,
            researchTimestamp: onlineResearch?.searchedAt,
          }
          setAgenAktif(result.agentIds[0] ?? 'orchestrator')
        } else if (onlineResearch) {
          r = {
            agen: 'online-research',
            agenNama: 'Riset Online · ORCHESTRATOR',
            jenis: 'Riset Akademik',
            kepercayaan: 'Ringkasan ensiklopedia sekunder · orientasi awal, belum diverifikasi',
            teks: buildExtractiveResearchReply(onlineResearch),
            sumber: 'Pencarian otomatis Wikipedia Indonesia/Inggris dan metadata Crossref; hanya istilah topik dari pertanyaan ini yang dikirim, bukan riwayat/profil.',
            waktu: new Date().toLocaleTimeString('id-ID'),
            references: onlineResearch.references,
            researchTimestamp: onlineResearch.searchedAt,
          }
          setAgenAktif('orchestrator')
        } else {
          const trigger: Record<string, string> = { weton: 'weton', primbon: 'primbon', naskah: 'naskah', jodoh: 'jodoh', bisnis: 'bisnis', spiritual: 'doa', astronomi: 'astronomi', bmkg: 'cuaca', berita: 'berita', riset: 'riset', empiris: 'empiris' }
          r = routeAgent(agenAktif === 'orchestrator' ? routedText : `${trigger[agenAktif] ?? ''} ${routedText}`)
          if (researchAttempted && r.agen === 'orchestrator') {
            r = { ...r, teks: 'Aku belum menemukan jawaban yang cukup tepercaya dalam katalog lokal, dan pencarian sumber tidak berhasil kali ini. Coba lagi atau persempit pertanyaan; aku tidak akan mengisi kekosongan dengan klaim tanpa rujukan.', sumber: 'Katalog offline KALA NUSA · pencarian otomatis tidak menghasilkan sumber' }
          }
          setAgenAktif(r.agen)
        }
        const contextNote = isFollowUp && previousUserText ? `Konteks lanjutan dari percakapan di perangkat ini: “${previousUserText}”` : undefined
        setMsgs(prev => [...prev, { role: 'ai', ...r, contextNote }])
        if (voiceOut) speakID(r.teks, true, voiceURI, voiceRate)
      } catch (error) {
        const detail = error instanceof Error ? error.message : 'kesalahan runtime'
        setMsgs(prev => [...prev, { role: 'ai', agenNama: 'Status model lokal', jenis: 'Simulasi', waktu: 'Sekarang', kepercayaan: 'Tidak ada jawaban model', sumber: 'Periksa cache, memori perangkat, dan dukungan WebGPU', teks: `Model lokal gagal menjawab (${detail}). Muat ulang paket atau pilih model nonaktif untuk memakai aturan lokal.` }])
      } finally {
        setTyping(false)
        setModelProgress(engineRef.current ? 'Model siap; inferensi berjalan pada perangkat.' : 'Tanpa model lokal; rujukan umum ditelusuri otomatis bila pertanyaan sesuai.')
      }
    }, 100)
  }

  return (
    <div className="p-4 max-w-6xl mx-auto space-y-4">
      <h2 className="font-serif text-2xl text-goldlight">✨ Ruang AI Companion</h2>
      <p className="rounded-xl border border-amber-300/30 bg-amber-950/40 p-3 text-sm text-amber-100">{modelReady ? 'Model bahasa lokal aktif: penalaran dan sintesis berjalan di perangkat; pertanyaan faktual baru ditelusuri otomatis ke ringkasan ensiklopedia dan metadata bibliografis publik saat tersedia. Cuaca dan peringatan resmi belum terhubung; headline indeks berita tersedia di Pusat Kendali → Berita dan bukan verifikasi resmi.' : 'Tanpa model, companion tetap mencari otomatis ringkasan ensiklopedia dan metadata publikasi untuk pertanyaan pengetahuan yang sesuai, lalu menampilkan sumbernya. Hanya istilah topik yang diekstrak dari pertanyaan yang dikirim—bukan riwayat chat, profil, atau audio. Hasil adalah titik awal sekunder, bukan verifikasi final.'}</p>
      <p className="rounded-xl border border-rose-300/20 bg-rose-950/25 p-3 text-xs text-rose-100">AI ini bukan layanan medis, hukum, keuangan, psikologi, keamanan atau darurat. Jangan gunakan jawaban untuk diagnosis, keputusan profesional, atau tindakan keselamatan; verifikasi ke tenaga ahli dan lembaga resmi yang relevan. Dalam keadaan darurat, hubungi layanan darurat setempat.</p>
      <section className="rounded-xl border border-sky-300/20 bg-sky-950/25 p-3">
        <h3 className="text-sm font-semibold text-sky-100">Memori percakapan berkelanjutan · perangkat ini saja</h3>
        <label className="mt-2 flex cursor-pointer items-start gap-2 text-xs text-ivory/80"><input type="checkbox" checked={memoryEnabled} onChange={event => setConversationMemory(event.target.checked)} className="mt-0.5 accent-amber-400" /><span><b>Izinkan memori percakapan berkelanjutan</b> (opsional). Jika aktif, hingga 100 pesan terakhir disimpan di perangkat dan dimuat lagi saat AI Companion dibuka pada sesi berikutnya. Konteks percakapan terbaru dapat membantu jawaban lanjutan; model lokal memakai paling banyak 14 pesan ringkas terakhir. Riwayat dan profil tidak dikirim ke pencarian; saat riset otomatis, hanya istilah topik yang diekstrak dari pertanyaan faktual dikirim ke Wikipedia/Crossref. Tab Berita meminta indeks GDELT dengan kata kunci topik tetap, bukan data chat/profil/lokasi/audio. Matikan untuk menghapus salinan tersimpan.</span></label>
        <p className="mt-2 text-[10px] text-amber-100/75">Status: {memoryEnabled ? `aktif · ${Math.min(msgs.length, 100)} dari maksimum 100 pesan disimpan lokal` : 'nonaktif · percakapan sesi ini hanya berada di memori sementara browser'}. Audio mentah tidak direkam. Ini penyimpanan lokal biasa, bukan brankas terenkripsi; jangan simpan rahasia/data sensitif.</p>
        <button type="button" onClick={() => { setConversationMemory(false); setMsgs(INITIAL_CHAT) }} className="mt-2 rounded-lg border border-rose-300/30 px-3 py-1.5 text-xs text-rose-100">Hapus memori & riwayat tersimpan</button>
      </section>
      <img src={publicUrl('assets/ai-companion.jpg')} alt="Ruang AI Companion" className="w-full h-48 object-cover rounded-2xl border border-gold/30" />
      <section className="space-y-3 rounded-xl border border-violet-300/25 bg-violet-950/20 p-4" aria-labelledby="local-model-title">
        <div>
          <h3 id="local-model-title" className="text-sm font-bold text-violet-100">🧠 Paket model bahasa lokal · unduhan per perangkat</h3>
          <p className="mt-1 text-xs text-ivory/75">{LOCAL_MODEL.name}. Inferensi berjalan di browser menggunakan WebGPU; setelah paket tersimpan di cache perangkat, pertanyaan dapat diproses offline. Unduhan hanya dimulai setelah tombol ditekan dan konfirmasi lisensi dicentang.</p>
          <p className="mt-1 text-[10px] text-amber-100/85">Ukuran storage sasaran: {LOCAL_MODEL.storageEstimate}. {LOCAL_MODEL.gpuEstimate}. Perlu jaringan pada pemasangan pertama untuk mengambil weights/model runtime dari sumber upstream. Cache model berlaku per browser/perangkat dan tidak disinkronkan. Ketersediaan WebGPU dan kinerja Android/PC berbeda-beda; dukungan lintas perangkat belum disertifikasi.</p>
          <a href={LOCAL_MODEL.modelCard} target="_self" rel="noopener noreferrer" referrerPolicy="no-referrer" className="mt-2 inline-block text-xs text-sky-200 underline focus:outline-none focus:ring-2 focus:ring-gold">Buka halaman model dan ketentuan/lisensi ↗</a>
          <p className="mt-1 text-[10px] text-ivory/60">Runtime WebLLM npm berlisensi Apache-2.0; lisensi dan syarat model/weights harus diperiksa terpisah pada model card. Model tidak disalin ke repo/installer web, tidak dikirim ke server KALA NUSA, dan dapat dihapus dari cache perangkat.</p>
        </div>
        <label className="flex items-start gap-2 text-xs text-ivory/80"><input type="checkbox" checked={modelLicenseAcknowledged} onChange={event => setModelLicenseAcknowledged(event.target.checked)} className="mt-0.5 accent-violet-300" /><span>Saya sudah meninjau model card, syarat penggunaan, dan menyetujui unduhan opsional ke cache perangkat ini.</span></label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void checkModelCache()} disabled={modelBusy} className="rounded-lg border border-white/20 px-3 py-2 text-xs disabled:opacity-50">Periksa cache lokal</button>
          <button type="button" onClick={() => void activateLocalModel()} disabled={modelBusy || !modelLicenseAcknowledged || modelReady} className="rounded-lg bg-violet-200 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">{modelBusy ? 'Menyiapkan…' : modelCacheStatus === 'cached' ? 'Muat model dari cache' : 'Unduh & muat paket model'}</button>
          <button type="button" onClick={() => void forgetLocalModel()} disabled={modelBusy || modelCacheStatus !== 'cached'} className="rounded-lg border border-rose-300/30 px-3 py-2 text-xs text-rose-100 disabled:opacity-50">Hapus paket/cache lokal</button>
        </div>
        <p role="status" aria-live="polite" className="text-xs text-violet-100">Status: {modelReady ? 'model aktif untuk sesi ini' : modelCacheStatus === 'cached' ? 'cache model ditemukan; muat untuk mengaktifkan' : modelCacheStatus === 'missing' ? 'belum diunduh pada perangkat ini' : 'belum diperiksa'} · {modelProgress}</p>
        {modelError && <p role="alert" className="rounded-lg border border-rose-300/30 bg-rose-950/30 p-2 text-xs text-rose-100">{modelError}</p>}
        <p className="text-[10px] text-amber-100/75">Model general-purpose dapat berhalusinasi dan tidak mencari web sendiri; aplikasi mencoba retrieval Wikipedia terbatas untuk pertanyaan faktual umum. Sintesis model tetap draf, dan retrieval ini bukan sumber resmi untuk keputusan medis, hukum, finansial, cuaca, atau darurat.</p>
      </section>
      <details className="rounded-xl border border-sky-300/20 bg-sky-950/25 p-3">
        <summary className="cursor-pointer font-semibold text-sky-100">21 spesialis + ORCHESTRATOR · satu model lokal, peran sesuai prompt</summary>
        <p className="mt-2 text-xs text-amber-100">{modelReady ? 'Peran spesialis dapat dipanggil bergiliran oleh model WebGPU lokal sesuai routing. Ini bukan 21 model berbeda; semuanya berbagi weights yang sama dan sumber lokal yang tersedia.' : 'Daftar ini adalah kontrak spesialis; runtime multi-agen model baru aktif setelah paket lokal dimuat. Mode tanpa paket tetap hanya routing deterministik.'} Retrieval online terbatas pada ringkasan artikel Wikipedia dan metadata Crossref bertaut, bukan scraping web luas atau data resmi real-time.</p>
        <div className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {AGENT_SPECIFICATIONS.map(agent => (
            <article key={agent.id} className="rounded-xl border border-white/10 bg-black/20 p-3">
              <div className="flex items-center justify-between gap-2"><div><h3 className="text-xs font-bold text-goldlight">{agent.name}</h3><code className="text-[9px] text-white/45">{agent.id}</code></div><span className={`rounded-full px-2 py-1 text-[9px] ${modelReady ? 'bg-emerald-900 text-emerald-100' : 'bg-slate-700 text-slate-100'}`}>{modelReady ? 'Peran lokal' : 'Spesifikasi'}</span></div>
              <p className="mt-1 text-[11px] text-ivory/80">{agent.scope}</p>
              <p className="mt-2 text-[10px] text-sky-100/80"><b>Sumber diizinkan:</b> {agent.allowedSources.join('; ')}</p>
              <p className="mt-1 text-[10px] text-ivory/60"><b>Metode:</b> {agent.method}</p>
              <p className="mt-1 text-[10px] text-amber-100/80"><b>Batas:</b> {agent.limitations.join(' ')}</p>
              <details className="mt-2 text-[10px] text-ivory/70">
                <summary className="cursor-pointer">Input/output dan evaluasi</summary>
                <p className="mt-1"><b>Input:</b> {agent.inputs.join('; ')}</p>
                <p className="mt-1"><b>Output:</b> {agent.outputs.join('; ')}</p>
                <p className="mt-1"><b>Rencana uji:</b> {agent.evaluationPlan.join('; ')}</p>
              </details>
              <p className="mt-1 text-[9px] text-white/45">Prompt {agent.promptVersion} · model: {modelReady ? LOCAL_MODEL.id : agent.modelVersion}</p>
            </article>
          ))}
        </div>
      </details>
      <div className="rounded-xl border border-white/10 bg-white/5 p-3"><div className="mb-2 text-sm font-semibold text-goldlight">Pilih peran spesialis {modelReady ? '· runtime lokal aktif' : '· tersedia setelah paket model dimuat'}</div><div className="flex gap-2 flex-wrap">{AGENT_SPECIFICATIONS.map(agent => <button key={agent.id} onClick={() => setAgenAktif(agent.id)} className={`px-2.5 py-1.5 rounded-full text-[11px] ${agenAktif === agent.id ? 'bg-gold text-obsidian font-bold' : 'bg-white/10'}`} title={agent.scope}>{agent.name}</button>)}</div></div>
      <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-3 max-h-[420px] overflow-y-auto">
        {msgs.map((m: any, i: number) => (
          <div key={i} className={`rounded-2xl p-3 ${m.role === 'user' ? 'bg-gold text-obsidian ml-8' : 'bg-emerald2 border border-gold/20 mr-8'}`}>
            {m.role === 'ai' && <div className="flex items-center gap-2 flex-wrap mb-1"><span className="text-xs font-bold text-goldlight">{m.agenNama}</span><Badge jenis={m.jenis} /><span className="text-[10px] text-ivory/50">{m.waktu} • {m.kepercayaan}</span></div>}
            <p className="text-sm">{m.teks}</p>
            {m.contextNote && <p className="mt-1 text-[10px] text-sky-100/75">{m.contextNote} · konteks percakapan tetap di perangkat; riwayat tidak ikut dikirim saat pencarian sumber.</p>}
            {m.role === 'ai' && <p className="text-[10px] text-ivory/50 mt-1">Sumber: {m.sumber}{m.rumus ? ` • Rumus: ${m.rumus}` : ''}{m.researchTimestamp ? ` · dicari ${new Date(m.researchTimestamp).toLocaleString('id-ID')}` : ''}</p>}
            {m.role === 'ai' && m.references?.length > 0 && <ol className="mt-2 space-y-1 border-t border-white/10 pt-2 text-[11px]">{m.references.map((reference: OnlineResearchResult['references'][number], index: number) => <li key={reference.url} className="break-words"><span className="mr-1 rounded bg-sky-950 px-1 text-sky-100">R{index + 1}</span><a href={reference.url} target="_self" rel="noopener noreferrer" referrerPolicy="no-referrer" className="text-sky-200 underline focus:outline-none focus:ring-2 focus:ring-gold">{reference.title}</a><span className="ml-1 text-ivory/45">· {reference.language.toUpperCase()} · {reference.sourceType}</span><p className="mt-0.5 text-[10px] text-ivory/55">{reference.excerpt}</p></li>)}</ol>}
          </div>
        ))}
        {typing && <div className="text-sm text-ivory/60 animate-pulse">{modelProgress}</div>}
      </div>
      <div className="flex gap-2 flex-wrap">{QUICK_PROMPTS.map(p => <button key={p} onClick={() => send(p)} className="px-3 py-1.5 rounded-full bg-white/10 text-xs">{p}</button>)}</div>
      <div className="flex gap-2">
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send(input)} placeholder="Tulis pertanyaan…" className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-gold/30" />
        <button onClick={() => send(input)} className="px-4 py-3 rounded-xl bg-gold text-obsidian font-bold">Kirim</button>
        <button aria-label="Suara" disabled={!recognitionSupported()} onClick={() => startListening(t => send(t), e => setListenErr(e))} className="px-4 py-3 rounded-xl bg-white/10 disabled:opacity-40">🎤</button>
        <button aria-label="Bacakan" onClick={() => setVoiceOut(!voiceOut)} className={`px-4 py-3 rounded-xl ${voiceOut ? 'bg-gold text-obsidian' : 'bg-white/10'}`}>{voiceOut ? '🔊' : '🔇'}</button>
      </div>
      <p className="text-xs text-ivory/60">Suara sistem: {speechSupported() ? 'tersedia' : 'tidak didukung'} • {recognitionSupported() ? 'STT tersedia' : 'STT tidak didukung — gunakan ketik'}. {listenErr}</p>
      <section className="rounded-xl border border-white/10 bg-white/5 p-3">
        <h3 className="text-sm font-semibold text-goldlight">Pilihan suara Bahasa Indonesia</h3>
        <div className="mt-2 grid gap-3 md:grid-cols-[1fr_auto]">
          <label className="text-xs text-ivory/75">Suara yang tersedia di browser/sistem
            <select value={voiceURI} onChange={event => setVoiceURI(event.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory">
              <option value="">Pilih otomatis</option>
              {availableVoices.map(voice => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} · {voice.lang}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => speakID('Halo, saya Kala. Saya akan membacakan jawaban dengan suara Bahasa Indonesia yang tersedia pada perangkat Anda.', true, voiceURI, voiceRate)} className="self-end rounded-lg bg-white/10 px-3 py-2 text-xs">▶ Uji suara</button>
        </div>
        <label className="mt-3 block text-xs text-ivory/75">Kecepatan bicara · {voiceRate.toFixed(2)}
          <input type="range" min="0.78" max="1.08" step="0.02" value={voiceRate} onChange={event => setVoiceRate(Number(event.target.value))} className="mt-1 block w-full accent-amber-300" />
        </label>
        <details className="mt-3 rounded-lg border border-white/10 bg-black/20 p-3">
          <summary className="cursor-pointer text-xs font-semibold text-ivory">Sapaan manusia (klip milik Anda, opsional)</summary>
          <p className="mt-1 text-[10px] text-ivory/65">Pilih rekaman dengan izin eksplisit narator. Klip diputar lokal sementara dan tidak diunggah/disimpan; belum dapat mengisi jawaban dinamis.</p>
          <input type="file" accept="audio/*" onChange={chooseHumanIntro} className="mt-2 block w-full text-xs text-ivory file:mr-3 file:rounded-lg file:border-0 file:bg-white/15 file:px-3 file:py-2 file:text-ivory" />
          {humanIntroUrl && <div className="mt-2"><p className="break-all text-[10px] text-sky-100">{humanIntroName}</p><audio ref={humanIntroRef} src={humanIntroUrl} controls preload="metadata" className="mt-1 w-full" /></div>}
          <p className="mt-2 text-[10px] text-amber-100/75">Jawaban teks tetap memakai TTS sistem yang dipilih. Suara manusia dinamis memerlukan rekaman narator yang cukup untuk cakupan kalimat atau model khusus beserta lisensi/consent; fitur tersebut belum tersedia.</p>
        </details>
        <p className="mt-2 text-[10px] text-amber-100/75">Suara jawaban berasal dari mesin TTS browser/sistem operasi; pemilihan suara dan kealamian bergantung perangkat. Ini bukan suara manusia rekaman.</p>
      </section>
      <button onClick={() => { setMsgs(INITIAL_CHAT); if (memoryEnabled) localStorage.setItem('kn-chat', JSON.stringify(INITIAL_CHAT)) }} className="text-xs text-rose-300 underline">Kosongkan percakapan saat ini</button>
    </div>
  )
}

function Pusat({ profile, setProfile, traditionPreferences, setTraditionPreferences }: any) {
  const [journal, setJournal] = useLocal<any[]>('kn-journal', [])
  const [reminders, setReminders] = useLocal<any[]>('kn-reminders', [])
  const [jText, setJText] = useState('')
  const [rText, setRText] = useState('')
  const [rDate, setRDate] = useState('2027-01-01')
  const [doa, setDoa] = useState(DOA_REFLEKSI[0])
  const [tab, setTab] = useState('jurnal')
  const info = getDayInfo(new Date())
  return (
    <div className="p-4 max-w-6xl mx-auto space-y-4">
      <h2 className="font-serif text-2xl text-goldlight">🧭 Pusat Kendali Kehidupan</h2>
      <img src={publicUrl('assets/pusat-kendali.jpg')} alt="Pusat Kendali Kehidupan" className="w-full h-48 object-cover rounded-2xl border border-gold/30" />
      <div className="bg-emerald2 border border-gold/30 rounded-2xl p-4">
        <h3 className="font-serif text-goldlight">Profil perangkat · opsional</h3>
        <div className="grid gap-2 mt-2 md:grid-cols-2">
          <input value={profile.nama ?? ''} onChange={e => setProfile({ ...profile, nama: e.target.value })} placeholder="Nama panggilan (opsional)" className="px-3 py-2 rounded-lg bg-black/40 border border-gold/30 text-sm" />
          <input value={profile.kota ?? ''} onChange={e => setProfile({ ...profile, kota: e.target.value })} placeholder="Kota (opsional; tidak menentukan tradisi)" className="px-3 py-2 rounded-lg bg-black/40 border border-white/20 text-sm" />
        </div>
        <p className="text-xs text-ivory/60 mt-1">Pilihan tradisi dibuat sendiri pada tab Pemomong; aplikasi tidak menyimpulkannya dari nama atau kota.</p>
      </div>
      <div className="flex gap-2 flex-wrap">{['jurnal', 'pengingat', 'doa', 'sesi', 'berita', 'pemomong', 'ruang', 'saran', 'donasi', 'privasi'].map(t => <button key={t} onClick={() => setTab(t)} className={`px-3 py-2 rounded-xl text-sm capitalize ${tab === t ? 'bg-gold text-obsidian font-bold' : 'bg-white/10'}`}>{t === 'sesi' ? 'Sesi Suara' : t === 'pemomong' ? 'Pemomong' : t === 'ruang' ? 'Ruang Rukun' : t === 'saran' ? 'Saran' : t}</button>)}</div>
      {tab === 'jurnal' && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h3 className="font-serif text-goldlight">📓 Jurnal Pribadi ({info.weton})</h3>
          <textarea value={jText} onChange={e => setJText(e.target.value)} placeholder="Tulis refleksi hari ini…" className="w-full mt-2 px-3 py-2 rounded-lg bg-black/40 border border-white/20 min-h-[90px]" />
          <button onClick={() => { if (jText.trim()) { setJournal([{ teks: jText, waktu: new Date().toISOString() }, ...journal]); setJText('') } }} className="mt-2 px-4 py-2 rounded-xl bg-gold text-obsidian font-bold text-sm">Simpan Jurnal</button>
          <div className="mt-3 space-y-2">{journal.map((j: any, i: number) => <div key={i} className="bg-black/30 rounded-xl p-3 text-sm"><div className="text-xs text-ivory/50">{new Date(j.waktu).toLocaleString('id-ID')}</div>{j.teks}</div>)}</div>
        </div>
      )}
      {tab === 'pengingat' && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h3 className="font-serif text-goldlight">⏰ Pengingat</h3>
          <div className="flex gap-2 mt-2 flex-wrap"><input value={rText} onChange={e => setRText(e.target.value)} placeholder="Isi pengingat" className="flex-1 px-3 py-2 rounded-lg bg-black/40 border border-white/20 text-sm" /><input type="date" value={rDate} onChange={e => setRDate(e.target.value)} className="px-3 py-2 rounded-lg bg-black/40 border border-white/20 text-sm" /><button onClick={() => { if (rText.trim()) { setReminders([{ teks: rText, tanggal: rDate }, ...reminders]); setRText('') } }} className="px-4 py-2 rounded-xl bg-gold text-obsidian font-bold text-sm">Tambah</button></div>
          <div className="mt-3 space-y-2">{reminders.map((r: any, i: number) => <div key={i} className="bg-black/30 rounded-xl p-3 text-sm flex justify-between"><span>{r.teks} — {r.tanggal} ({getDayInfo(new Date(r.tanggal + 'T00:00:00')).weton})</span><button onClick={() => setReminders(reminders.filter((_: any, x: number) => x !== i))} className="text-rose-300">Hapus</button></div>)}</div>
        </div>
      )}
      {tab === 'doa' && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h3 className="font-serif text-goldlight">🙏 Doa & Afirmasi</h3>
          <div className="flex gap-2 mt-2 flex-wrap">{DOA_REFLEKSI.map(d => <button key={d.judul} onClick={() => setDoa(d)} className="px-3 py-1.5 rounded-full bg-white/10 text-xs">{d.judul}</button>)}</div>
          <p className="mt-3 bg-black/30 rounded-xl p-4 font-serif">“{doa.teks}”</p>
          <p className="text-xs text-ivory/60 mt-1">Refleksi umum — bukan fatwa, bukan kutipan kitab suci.</p>
        </div>
      )}
      {tab === 'sesi' && <ReflectionAudioSession />}
      {tab === 'berita' && <NewsFeed />}
      {tab === 'pemomong' && <RegionalCompanionSetup preferences={traditionPreferences} onChange={setTraditionPreferences} />}
      {tab === 'ruang' && <CommunityRooms />}
      {tab === 'saran' && <DeveloperSuggestions />}
      {tab === 'donasi' && <DevelopmentSupport />}
      {tab === 'privasi' && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h3 className="font-serif text-goldlight">🔒 Privasi & Kontrol</h3>
          <p className="text-sm mt-1">Jurnal, pengingat, profil opsional, preferensi tradisi, tanggal lahir, dan draf saran tersimpan di <b>localStorage perangkat ini</b>. Persetujuan penggunaan tanggal lahir untuk hitung weton nonaktif secara default; perhitungan berlangsung lokal setelah opt-in. Chat hanya disimpan lintas sesi jika memori lokal di Ruang AI diaktifkan; tanpa itu chat hanya berada di memori browser. Tidak ada jurnal, profil, tanggal lahir, audio, atau riwayat chat yang dikirim. Saat tab Berita dibuka, aplikasi meminta indeks GDELT publik memakai kata kunci topik tetap; saat riset AI, hanya istilah topik dari pertanyaan faktual dikirim ke Wikipedia/Crossref. Layanan publik tetap menerima koneksi jaringan standar seperti alamat IP.</p>
          <button onClick={() => { Object.keys(localStorage).filter(k => k.startsWith('kn-')).forEach(k => localStorage.removeItem(k)); location.reload() }} className="mt-3 px-4 py-2 rounded-xl bg-rose-900 text-rose-100 text-sm">Hapus Semua Data Lokal</button>
          <p className="text-xs text-ivory/60 mt-2">Produksi: enkripsi, autentikasi, dan basis data aman (lihat README).</p>
        </div>
      )}
    </div>
  )
}


class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('KALA NUSA UI error', error, info) }
  render() {
    if (this.state.failed) return <main role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-obsidian p-6 text-center text-ivory"><h1 className="font-serif text-3xl text-goldlight">Ruang ini mengalami kendala</h1><p className="max-w-lg text-sm text-white/70">Data lokal Anda tidak dihapus. Muat ulang aplikasi atau kembali ke gerbang. Jika kendala 3D berlanjut, gunakan mode 2D.</p><button className="rounded-xl bg-gold px-5 py-3 font-bold text-obsidian" onClick={() => window.location.reload()}>Muat ulang aplikasi</button></main>
    return this.props.children
  }
}
export default function App() { return <AppErrorBoundary><AppContent /></AppErrorBoundary> }
