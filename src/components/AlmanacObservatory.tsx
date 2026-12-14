import { FormEvent, useMemo, useState } from 'react'
import { formatID, getDayInfo } from '../lib/calendarEngine'
import { ALMANAC_THREADS, type AlmanacThreadId } from '../data/almanacThreads'
import { CUACA_SIMULASI } from '../data/content'
import { buildAlmanacCapsule, createLocalObservation, validateObservationDraft, type LocalObservation, type ObservationDraft } from '../domain/almanac'

interface AlmanacObservatoryProps {
  threadId: AlmanacThreadId | null
  observations: LocalObservation[]
  onSelectThread: (threadId: AlmanacThreadId | null) => void
  onAddObservation: (observation: LocalObservation) => void
  onDeleteObservation: (id: string) => void
}

const localDateISO = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const calendarForISODate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day, 12)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null
  return getDayInfo(date)
}

const emptyDraft = (threadId: AlmanacThreadId | null): ObservationDraft => ({
  threadId: threadId ?? '',
  observedOn: localDateISO(new Date()),
  region: '',
  indicator: '',
  value: '',
  sourceReference: '',
  methodNote: '',
})

function exportObservations(observations: LocalObservation[]) {
  const payload = buildAlmanacCapsule(observations)
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `kala-nusa-catatan-almanak-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function AlmanacObservatory({ threadId, observations, onSelectThread, onAddObservation, onDeleteObservation }: AlmanacObservatoryProps) {
  const [city, setCity] = useState('Surabaya')
  const [draft, setDraft] = useState<ObservationDraft>(() => emptyDraft(threadId))
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [historicalDate, setHistoricalDate] = useState('')
  const [currentCompareDate, setCurrentCompareDate] = useState(localDateISO(new Date()))
  const [localMangsaLabel, setLocalMangsaLabel] = useState('')
  const [localMangsaSource, setLocalMangsaSource] = useState('')
  const weather = CUACA_SIMULASI.find(item => item.kota === city) ?? CUACA_SIMULASI[0]
  const selectedThread = ALMANAC_THREADS.find(thread => thread.id === threadId) ?? null
  const linkedObservations = useMemo(
    () => threadId ? observations.filter(item => item.threadId === threadId) : observations,
    [observations, threadId],
  )
  const historicalCalendarInfo = calendarForISODate(historicalDate)
  const currentCalendarInfo = calendarForISODate(currentCompareDate)
  const literacyGuide = selectedThread?.literacyGuide

  const chooseThread = (value: string) => {
    const selected = ALMANAC_THREADS.find(thread => thread.id === value) ?? null
    onSelectThread(selected?.id ?? null)
    setDraft(current => ({ ...current, threadId: selected?.id ?? '' }))
  }

  const saveObservation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const issues = validateObservationDraft(draft)
    if (issues.length) {
      setFormError(issues.join(' '))
      setNotice('')
      return
    }
    try {
      onAddObservation(createLocalObservation(draft))
      setFormError('')
      setNotice('Catatan disimpan di perangkat ini dengan status belum diverifikasi.')
      setDraft(emptyDraft(threadId))
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Catatan tidak dapat disimpan.')
      setNotice('')
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4">
      <header className="rounded-2xl border border-gold/30 bg-emerald2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-goldlight">Catatan pengamatan dan rujukan</p>
        <h2 className="mt-1 font-serif text-2xl text-goldlight">🔭 Observatorium Almanak</h2>
        <p className="mt-2 max-w-3xl text-sm text-ivory/80">
          Catat apa yang diamati, kapan, di mana, dengan metode dan rujukan apa. Hubungan dengan kisah atau kalender lama
          tetap menjadi pertanyaan sampai tersedia bukti yang sesuai.
        </p>
      </header>

      <section className="grid gap-3 lg:grid-cols-[1.2fr_1fr]">
        <article className="rounded-2xl border border-rose-300/30 bg-rose-950/25 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-serif text-lg text-rose-100">Cuaca contoh · {weather.kota}</h3>
            <span className="rounded-full bg-rose-900 px-2 py-1 text-[10px] font-bold text-rose-100">SIMULASI</span>
          </div>
          <label className="mt-3 block text-xs text-ivory/70">
            Wilayah contoh
            <select value={city} onChange={event => setCity(event.target.value)} className="mt-1 block rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory">
              {CUACA_SIMULASI.map(item => <option key={item.kota} value={item.kota}>{item.kota}</option>)}
            </select>
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
            <div className="rounded-xl bg-black/30 p-3">Suhu<div className="font-bold text-goldlight">{weather.suhu}</div></div>
            <div className="rounded-xl bg-black/30 p-3">Kondisi<div className="font-bold text-goldlight">{weather.kondisi}</div></div>
            <div className="rounded-xl bg-black/30 p-3">Kelembapan<div className="font-bold text-goldlight">{weather.kelembapan}</div></div>
            <div className="rounded-xl bg-black/30 p-3">Angin<div className="font-bold text-goldlight">{weather.angin}</div></div>
          </div>
          <p className="mt-3 text-xs text-rose-100/80">Bukan data real-time atau peringatan resmi. Tidak digunakan untuk menyimpulkan kondisi keselamatan.</p>
        </article>

        <article className="rounded-2xl border border-sky-300/20 bg-sky-950/30 p-4">
          <h3 className="font-serif text-lg text-sky-100">Pilih benang kajian</h3>
          <label className="mt-2 block text-xs text-ivory/70">
            Pertanyaan yang ingin dihubungkan
            <select value={threadId ?? ''} onChange={event => chooseThread(event.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory">
              <option value="">Tidak ditautkan ke pertanyaan tertentu</option>
              {ALMANAC_THREADS.map(thread => <option key={thread.id} value={thread.id}>{thread.title}</option>)}
            </select>
          </label>
          {selectedThread ? (
            <div className="mt-3 space-y-2">
              <p className="text-sm text-ivory/85">{selectedThread.question}</p>
              <p className="text-xs text-amber-100">{selectedThread.guardrail}</p>
              <details className="text-xs text-ivory/70">
                <summary className="cursor-pointer text-sky-100">Bahan dan pengujian yang diperlukan</summary>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {[...selectedThread.materialNeeded, ...selectedThread.testPlan].map(item => <li key={item}>{item}</li>)}
                </ul>
              </details>
            </div>
          ) : <p className="mt-3 text-xs text-ivory/60">Pilih satu pertanyaan di Perpustakaan untuk melihat konteks dan kebutuhan buktinya.</p>}
        </article>
      </section>

      {selectedThread && (
        <section className="space-y-3 rounded-2xl border border-gold/30 bg-gradient-to-br from-emerald-950/60 to-indigo-950/30 p-4" aria-labelledby="literacy-guide-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-goldlight">Literasi terpilih · {selectedThread.category ?? 'Pertanyaan dasar'}</p>
              <h3 id="literacy-guide-title" className="mt-1 font-serif text-xl text-ivory">{selectedThread.title}</h3>
              <p className="mt-2 max-w-4xl text-sm text-ivory/80">{selectedThread.question}</p>
            </div>
            <span className="rounded-full border border-amber-300/30 bg-amber-950/40 px-3 py-1.5 text-[10px] font-semibold text-amber-100">{selectedThread.sourceNotes?.length ? 'Bacaan kurasi · konteks awal' : 'Belum cukup bukti untuk menyimpulkan'}</span>
          </div>

          {selectedThread.sourceNotes && selectedThread.sourceNotes.length > 0 && (
            <section aria-labelledby="source-notes-title" className="space-y-2">
              <div>
                <h4 id="source-notes-title" className="text-sm font-bold text-goldlight">Sumber dan konteks yang ditelaah</h4>
                <p className="mt-1 text-[11px] text-ivory/60">Jenis bukti, tanggal, dan batas tiap sumber dicantumkan. Kutipan dipisahkan dari parafrase; catatan ini bukan kesimpulan final.</p>
              </div>
              <div className="grid gap-2 lg:grid-cols-2">
                {selectedThread.sourceNotes.map((source, index) => (
                  <article key={`${source.url}-${index}`} className="rounded-xl border border-white/10 bg-black/25 p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h5 className="text-sm font-semibold text-sky-100"><a href={source.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="underline decoration-sky-100/40 underline-offset-2 hover:text-white focus:outline-none focus:ring-2 focus:ring-gold">{source.title} <span aria-hidden="true">↗</span><span className="sr-only"> — buka di tab baru</span></a></h5>
                      <span className="rounded-full bg-indigo-950/70 px-2 py-1 text-[10px] text-indigo-100">{source.type}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-ivory/65">{source.author} · {source.date}{source.tradition ? ` · ${source.tradition}` : ''}</p>
                    {source.family && <p className="mt-1 text-[10px] text-indigo-100/75">Ragam: {source.family}</p>}
                    <p className="mt-1 text-[11px] text-ivory/60">Lokator: {source.locator}</p>
                    <p className="mt-2 text-xs leading-relaxed text-ivory/80">{source.note}</p>
                    {source.quotation && <blockquote className="mt-2 border-l-2 border-gold/50 pl-2 text-xs italic leading-relaxed text-goldlight">“{source.quotation}”<span className="mt-1 block text-[10px] not-italic text-ivory/55">{source.quoteContext}</span></blockquote>}
                    <a href={source.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="mt-2 inline-block break-all text-[11px] text-sky-200 underline focus:outline-none focus:ring-2 focus:ring-gold">Buka sumber ↗ <span className="sr-only">{source.title}; dibuka di tab baru</span></a>
                  </article>
                ))}
              </div>
            </section>
          )}

          {!selectedThread.sourceNotes?.length && <div className="grid gap-3 lg:grid-cols-2">
            <article className="rounded-xl border border-white/10 bg-black/20 p-3">
              <h4 className="text-sm font-bold text-sky-100">1 · Mulai dari sejarah yang dapat dibuktikan</h4>
              <p className="mt-2 text-xs leading-relaxed text-ivory/80">{literacyGuide?.historicalContext ?? 'Cari sumber primer, versi/edisi, halaman atau locator, tanggal, wilayah, dan konteks penutur. Bedakan sumber sezaman, tradisi lisan, kajian akademik, dan tafsir.'}</p>
              <p className="mt-2 text-[11px] text-amber-100">{selectedThread.sourceNotes?.length ? 'Rujukan di bawah memberi konteks awal; hubungan antar-sumber tetap perlu dicermati.' : 'Belum ada peristiwa atau sumber khusus yang ditautkan ke pertanyaan ini.'}</p>
            </article>
            <article className="rounded-xl border border-white/10 bg-black/20 p-3">
              <h4 className="text-sm font-bold text-sky-100">2 · Gejala dan tanda yang perlu dicari dalam catatan</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ivory/80">{(literacyGuide?.historicalSignals ?? ['Tanda hanya dicatat jika sumber menyebut waktu, lokasi, pengamat, dan metode.', 'Pisahkan gejala yang tercatat saat kejadian dari tafsir yang muncul kemudian.', 'Catat juga data yang bertentangan dan tanda yang tidak muncul.']).map(item => <li key={item}>{item}</li>)}</ul>
            </article>
            <article className="rounded-xl border border-white/10 bg-black/20 p-3">
              <h4 className="text-sm font-bold text-sky-100">3 · Tarik ke masa kini tanpa menyamakan begitu saja</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ivory/80">{(literacyGuide?.currentComparison ?? ['Gunakan indikator yang diukur dengan metode dan wilayah yang sesuai.', 'Cari sumber resmi/terpercaya dan catat waktu pengambilan data.', 'Kemiripan tanda bukan bukti peristiwa akan berulang atau hubungan sebab-akibat.']).map(item => <li key={item}>{item}</li>)}</ul>
            </article>
            <article className="rounded-xl border border-white/10 bg-black/20 p-3">
              <h4 className="text-sm font-bold text-emerald-100">4 · Cara meminimalkan risiko dan mewariskan kesiapan</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ivory/80">{(literacyGuide?.preventionActions ?? ['Mulai dari tindakan pribadi/keluarga yang aman dan berbasis panduan resmi.', 'Sepakati komunikasi, kontak, kebutuhan khusus, dan titik temu keluarga.', 'Mitigasi bersama komunitas dan ikuti instansi berwenang; jangan menunggu ramalan.']).map(item => <li key={item}>{item}</li>)}</ul>
            </article>
          </div>}

          <article className="rounded-xl border border-violet-300/20 bg-violet-950/20 p-3">
            <h4 className="text-sm font-bold text-violet-100">5 · Catat tanggal dan perhitungan kalender sebagai konteks</h4>
            <p className="mt-1 text-xs text-ivory/70">Hitung hari dan pasaran dari tanggal yang Anda masukkan; gunakan hasil sebagai konteks kronologi, bukan tanda prediktif. Untuk kolomongso/pranata mangsa, masukkan hanya menurut sumber lokal yang menyebut wilayah, istilah, edisi, dan penafsir—aplikasi belum memiliki kalkulator mangsa lintas wilayah.</p>
            <p className="mt-1 text-xs text-violet-100/80">{literacyGuide?.calendarContext ?? 'Tanggal perlu dicocokkan dengan kalender sumber dan zona waktu. Weton adalah kerangka budaya, bukan penyebab atau prediksi peristiwa.'}</p>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <label className="text-xs text-ivory/75">Tanggal historis (jika didukung sumber)
                <input type="date" value={historicalDate} onChange={event => setHistoricalDate(event.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory" />
              </label>
              <label className="text-xs text-ivory/75">Tanggal pembanding masa kini
                <input type="date" max={localDateISO(new Date())} value={currentCompareDate} onChange={event => setCurrentCompareDate(event.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory" />
              </label>
            </div>
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              <label className="text-xs text-ivory/75">Nama mangsa/dino kolomongso dari sumber lokal (opsional, manual)
                <input value={localMangsaLabel} onChange={event => setLocalMangsaLabel(event.target.value)} maxLength={120} placeholder="Salin istilah sesuai sumber dan wilayah" className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory" />
              </label>
              <label className="text-xs text-ivory/75">Rujukan/penutur/halaman (opsional)
                <input value={localMangsaSource} onChange={event => setLocalMangsaSource(event.target.value)} maxLength={240} placeholder="Judul, versi, halaman, wilayah, atribusi" className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory" />
              </label>
            </div>
            <p className="text-[10px] text-amber-100/75">Label mangsa tidak dihitung atau divalidasi aplikasi. Untuk menyimpan, salin label dan rujukan ke catatan metode.</p>
            {localMangsaLabel.trim() && <p className="rounded-lg bg-black/25 p-2 text-xs text-violet-100">Label sesi: {localMangsaLabel.trim()} · rujukan: {localMangsaSource.trim() || 'belum dicantumkan'} · belum diverifikasi</p>}
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              {[
                { info: historicalCalendarInfo, label: 'Tanggal historis' },
                { info: currentCalendarInfo, label: 'Tanggal pembanding' },
              ].map(({ info, label }) => (
                <div key={label} className="rounded-lg bg-black/30 p-3 text-xs text-ivory/80">
                  <b className="text-violet-100">{label}</b>
                  {info ? <><p className="mt-1">{formatID(info.date)} · {info.weton} · neptu {info.neptuHari}+{info.neptuPasaran}={info.neptuTotal}</p><p>Hijriah: {info.hijri} · Jawa: {info.jawaCalendar ?? 'tidak tersedia dari dokumen untuk tanggal ini'}</p><p className="mt-1 text-[10px] text-ivory/55">{info.provenance}</p></> : <p className="mt-1">Pilih tanggal untuk melihat hasil dan sumber acuannya.</p>}
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-xl border border-fuchsia-300/20 bg-fuchsia-950/20 p-3">
            <h4 className="text-sm font-bold text-fuchsia-100">6 · Refleksi pribadi dan musik</h4>
            <p className="mt-1 text-xs leading-relaxed text-ivory/80">{literacyGuide?.audioReflection ?? 'Musik boleh menjadi pilihan refleksi personal, bukan bukti ilmiah untuk mengubah risiko atau mencegah kejadian.'}</p>
            <p className="mt-2 text-[10px] text-amber-100/80">Frekuensi audio tidak dinyatakan menyeimbangkan energi negatif/positif atau menyelaraskan manusia dengan semesta. Untuk tindakan keselamatan, utamakan data terverifikasi, kesiapsiagaan, dan panduan resmi.</p>
          </article>

          <article className="rounded-xl border border-gold/30 bg-gradient-to-br from-amber-950/45 to-emerald-950/35 p-4" aria-labelledby="observatory-reflection-title">
            <p className="text-[10px] font-bold uppercase tracking-wider text-goldlight">Penutup · refleksi editorial</p>
            <h4 id="observatory-reflection-title" className="mt-1 font-serif text-lg text-goldlight">7 · Kesadaran dan langkah kecil</h4>
            <blockquote className="mt-2 border-l-2 border-gold/60 pl-3 font-serif text-base leading-relaxed text-ivory">“{literacyGuide?.closingReflection ?? 'Kemiripan masa lalu dan masa kini adalah undangan untuk bertanya, bukan alasan untuk memastikan. Periksa sumber, dengarkan pengalaman yang berbeda, dan pilih langkah yang menjaga kehidupan bersama.'}”</blockquote>
            <p className="mt-2 text-xs text-ivory/80">{literacyGuide?.reflectionAction ?? 'Catat satu klaim yang ingin diperiksa, sumber yang dapat membantu memeriksanya, dan tindakan kecil yang aman serta bermanfaat bagi sesama.'}</p>
            <p className="mt-2 rounded-lg border border-white/10 bg-black/20 p-2 text-[10px] text-amber-100/80">Refleksi ini disusun sebagai ajakan merenung, bukan kutipan tokoh/naskah, hasil verifikasi, atau ramalan. Kemiripan peristiwa tidak membuktikan hubungan sebab-akibat; sumber, bukti yang berlawanan, dan konteks tetap perlu ditelaah.</p>
          </article>
        </section>
      )}

      <section className="grid gap-3 lg:grid-cols-[1fr_0.9fr]">
        <form onSubmit={saveObservation} className="space-y-3 rounded-2xl border border-gold/25 bg-white/5 p-4">
          <div>
            <h3 className="font-serif text-lg text-goldlight">Tambah catatan pengamatan</h3>
            <p className="mt-1 text-xs text-ivory/60">Catatan harus menyebut sumber/metode. Sistem tidak menganggapnya terverifikasi dan tidak mengubahnya menjadi prediksi.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-ivory/75">Tanggal pengamatan
              <input required type="date" max={localDateISO(new Date())} value={draft.observedOn} onChange={event => setDraft({ ...draft, observedOn: event.target.value })} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm" />
            </label>
            <label className="text-xs text-ivory/75">Wilayah
              <input required maxLength={120} value={draft.region} onChange={event => setDraft({ ...draft, region: event.target.value })} placeholder="Contoh: nama wilayah pengamatan" className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm" />
            </label>
            <label className="text-xs text-ivory/75">Indikator
              <input required maxLength={120} value={draft.indicator} onChange={event => setDraft({ ...draft, indicator: event.target.value })} placeholder="Contoh: curah hujan / fase tanam" className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm" />
            </label>
            <label className="text-xs text-ivory/75">Nilai atau deskripsi
              <input required maxLength={200} value={draft.value} onChange={event => setDraft({ ...draft, value: event.target.value })} placeholder="Sertakan satuan bila ada" className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm" />
            </label>
          </div>
          <label className="block text-xs text-ivory/75">Rujukan sumber atau metode pengamatan
            <input required maxLength={400} value={draft.sourceReference} onChange={event => setDraft({ ...draft, sourceReference: event.target.value })} placeholder="Judul, halaman, URL, dataset, atau metode pengamatan" className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm" />
          </label>
          <label className="block text-xs text-ivory/75">Catatan metode dan keterbatasan (opsional)
            <textarea maxLength={1000} value={draft.methodNote} onChange={event => setDraft({ ...draft, methodNote: event.target.value })} placeholder="Cara mencatat, cakupan, atau hal yang belum diketahui" className="mt-1 block min-h-20 w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm" />
          </label>
          {formError && <p role="alert" className="rounded-lg border border-rose-300/30 bg-rose-950/40 p-2 text-xs text-rose-100">{formError}</p>}
          {notice && <p role="status" className="rounded-lg border border-emerald-300/30 bg-emerald-950/40 p-2 text-xs text-emerald-100">{notice}</p>}
          <button type="submit" className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-obsidian hover:bg-goldlight">Simpan catatan lokal</button>
        </form>

        <section className="space-y-3 rounded-2xl border border-white/10 bg-black/20 p-4" aria-labelledby="observation-list-title">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 id="observation-list-title" className="font-serif text-lg text-goldlight">Jejak pengamatan lokal</h3>
              <p className="text-xs text-ivory/60">{threadId ? `Terfilter: ${selectedThread?.title ?? 'kajian terpilih'}` : 'Semua catatan pada perangkat ini'}</p>
            </div>
            <button type="button" disabled={observations.length === 0} onClick={() => exportObservations(observations)} className="rounded-lg border border-gold/40 px-3 py-2 text-xs text-goldlight disabled:opacity-40">Ekspor JSON</button>
          </div>
          <p className="rounded-lg border border-amber-300/20 bg-amber-950/25 p-2 text-[11px] text-amber-100/80">Tersimpan di browser pada perangkat ini; bukan penyimpanan aman, cadangan, atau sinkronisasi. Jangan masukkan data pribadi sensitif. Ekspor berkala jika catatan ingin dipertahankan.</p>
          {linkedObservations.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/15 p-4 text-sm text-ivory/60">Belum ada catatan. Catatan yang Anda tambahkan belum diperiksa secara independen.</p>
          ) : (
            <ul className="max-h-[560px] space-y-2 overflow-y-auto">
              {linkedObservations.map(item => (
                <li key={item.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-ivory">{item.indicator}: {item.value}</p>
                      <p className="mt-1 text-xs text-ivory/70">{item.region} · diamati {item.observedOn}</p>
                    </div>
                    <button type="button" onClick={() => onDeleteObservation(item.id)} aria-label={`Hapus catatan ${item.indicator} tanggal ${item.observedOn}`} className="rounded px-2 py-1 text-xs text-rose-200 hover:bg-rose-950/50">Hapus</button>
                  </div>
                  <p className="mt-2 break-words text-xs text-sky-100">Rujukan/metode: {item.sourceReference}</p>
                  {item.methodNote && <p className="mt-1 text-xs text-ivory/60">Catatan: {item.methodNote}</p>}
                  <p className="mt-2 text-[10px] text-amber-100">Catatan pengguna · belum diverifikasi · dicatat {new Date(item.recordedAt).toLocaleString('id-ID')}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>

      <p className="rounded-xl border border-rose-300/20 bg-rose-950/20 p-3 text-xs text-rose-100/85">
        Observatorium ini belum terhubung ke BMKG/BPBD/PVMBG atau sumber live. Gunakan kanal resmi untuk keselamatan.
        Riwayat dan tradisi dapat memberi konteks, tetapi tidak digunakan untuk meramal tanggal atau jam bencana.
      </p>
    </div>
  )
}
