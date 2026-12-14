import { useMemo, useState } from 'react'
import { ALMANAC_THREADS, type AlmanacThreadId } from '../data/almanacThreads'
import { CROSS_GENERATION_LITERACY_COUNT } from '../data/literacyQuestions'
import { PDF_KALENDER_PROVENANCE } from '../data/calendar2027'

interface AlmanacLibraryProps {
  selectedThreadId: AlmanacThreadId | null
  onOpenObservatory: (threadId: AlmanacThreadId) => void
}

export default function AlmanacLibrary({ selectedThreadId, onOpenObservatory }: AlmanacLibraryProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('semua')
  const categories = useMemo(() => [...new Set(ALMANAC_THREADS.map(thread => thread.category ?? 'Lintas generasi'))], [])
  const visibleThreads = useMemo(() => ALMANAC_THREADS.filter(thread => {
    const matchesCategory = category === 'semua' || (thread.category ?? 'Lintas generasi') === category
    const needle = query.trim().toLocaleLowerCase('id-ID')
    const matchesQuery = !needle || `${thread.title} ${thread.category ?? ''} ${thread.question} ${thread.lenses.join(' ')}`.toLocaleLowerCase('id-ID').includes(needle)
    return matchesCategory && matchesQuery
  }), [category, query])
  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4">
      <header className="rounded-2xl border border-gold/30 bg-emerald2 p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-goldlight">Ingatan yang dapat diwariskan</p>
        <h2 className="mt-1 font-serif text-2xl text-goldlight">📜 Perpustakaan Almanak Nusantara</h2>
        <p className="mt-2 max-w-3xl text-sm text-ivory/80">
          Simpan jejak sumber, konteks, penafsiran, dan revisi agar generasi berikutnya dapat memeriksa
          bagaimana sebuah pemahaman terbentuk—bukan hanya menerima kesimpulannya.
        </p>
      </header>

      <section className="grid gap-3 md:grid-cols-[1.2fr_1fr]" aria-label="Sumber dan metode kerja almanak">
        <article className="rounded-2xl border border-sky-300/20 bg-sky-950/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-lg text-sky-100">Sumber yang sudah tersedia</h3>
            <span className="rounded-full bg-emerald-900 px-2 py-1 text-[11px] text-emerald-100">Dokumen pengguna</span>
          </div>
          <p className="mt-2 text-sm font-semibold">{PDF_KALENDER_PROVENANCE.judul}</p>
          <p className="mt-1 text-xs leading-relaxed text-ivory/70">
            {PDF_KALENDER_PROVENANCE.file} · {PDF_KALENDER_PROVENANCE.jumlahHalaman} halaman · footer: {PDF_KALENDER_PROVENANCE.footer} · metadata: {PDF_KALENDER_PROVENANCE.metadataCreator}, {PDF_KALENDER_PROVENANCE.metadataTanggal}.
            Nilai transkripsi kalender ditautkan ke halaman sumber; bukan hasil API live.
          </p>
          <a href="/sumber/kalender-2027.pdf" target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-sky-200 underline">
            Buka dokumen kalender asli ↗
          </a>
        </article>

        <article className="rounded-2xl border border-gold/20 bg-white/5 p-4">
          <h3 className="font-serif text-lg text-goldlight">Siklus pengetahuan AI: cara sebuah benang merah diuji</h3>
          <ol className="mt-2 space-y-1 text-xs text-ivory/75">
            <li><b>1. Sumber:</b> simpan versi, bahasa, halaman/locator, wilayah, tanggal pencatatan, dan hak akses.</li>
            <li><b>2. Tafsir:</b> catat penafsir, konteks, alternatif makna, serta mana kutipan dan mana parafrase.</li>
            <li><b>3. Pengamatan:</b> tautkan catatan masa kini dengan metode, waktu, wilayah, dan sumber.</li>
            <li><b>4. Evaluasi:</b> catat kecocokan, ketidakcocokan, data hilang, revisi, dan batas kesimpulan.</li>
          </ol>
          <p className="mt-3 rounded-lg border border-amber-300/20 bg-amber-950/25 p-2 text-[11px] text-amber-100">
            Regenerasi AI hanya boleh memakai sumber yang terdaftar, diizinkan, dan berversi. Versi baru masuk antrean review; tidak otomatis menjadi fakta. Auto-ingestion/live update belum aktif pada prototipe ini.
          </p>
        </article>
      </section>

      <section aria-labelledby="open-questions-title" className="space-y-3">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 id="open-questions-title" className="font-serif text-xl text-goldlight">Pertanyaan lintas generasi · {CROSS_GENERATION_LITERACY_COUNT} literasi</h3>
              <p className="mt-1 text-xs text-ivory/60">160 literasi terstruktur + pertanyaan dasar. Kartu adalah agenda belajar, bukan klaim/ramalan yang telah dibuktikan.</p>
            </div>
            <span className="rounded-full border border-gold/30 bg-black/25 px-3 py-1.5 text-xs text-goldlight">{visibleThreads.length} dari {ALMANAC_THREADS.length} ditampilkan</span>
          </div>
          <div className="grid gap-2 md:grid-cols-[1fr_0.8fr]">
            <label className="text-xs text-ivory/70">Cari literasi
              <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Cari banjir, weton, manuskrip, mitigasi…" className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory" />
            </label>
            <label className="text-xs text-ivory/70">Topik
              <select value={category} onChange={event => setCategory(event.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory">
                <option value="semua">Semua topik</option>
                {categories.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {visibleThreads.map(thread => {
            const selected = thread.id === selectedThreadId
            return (
              <article key={thread.id} className={`rounded-2xl border p-4 ${selected ? 'border-gold bg-gold/10' : 'border-white/10 bg-white/5'}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="max-w-2xl font-semibold text-ivory">{thread.title}</h4>
                  <span className="rounded-full border border-amber-300/30 bg-amber-950/40 px-2 py-1 text-[10px] text-amber-100">Pertanyaan terbuka</span>
                </div>
                {thread.category && <span className="mt-2 inline-flex rounded-full bg-indigo-950/70 px-2 py-1 text-[10px] text-indigo-100">{thread.category}</span>}
                <div className="mt-2 flex flex-wrap gap-1">
                  {thread.lenses.map(lens => <span key={lens} className="rounded-full bg-black/30 px-2 py-1 text-[10px] text-ivory/70">{lens}</span>)}
                </div>
                <p className="mt-3 text-sm text-ivory/85">{thread.question}</p>
                <p className="mt-2 text-xs text-amber-100/90">{thread.guardrail}</p>
                <button
                  type="button"
                  onClick={() => onOpenObservatory(thread.id)}
                  className="mt-4 rounded-lg bg-gold px-3 py-2 text-xs font-semibold text-obsidian hover:bg-goldlight"
                >
                  Lihat catatan di Observatorium →
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <p className="rounded-xl border border-white/10 bg-black/20 p-3 text-xs text-ivory/60">
        Pengingat: sumber spiritual, tradisi lisan, kajian akademik, bukti empiris, dan data pengamatan
        adalah jenis pengetahuan berbeda. Keterkaitan dicatat sebagai pertanyaan sampai sumber dan uji yang sesuai tersedia.
      </p>
    </div>
  )
}
