import { useMemo, useState } from 'react'
import { ALMANAC_THREADS, type AlmanacThreadId } from '../data/almanacThreads'
import { CROSS_GENERATION_DOMAIN_COUNT, CROSS_GENERATION_LITERACY_COUNT } from '../data/literacyQuestions'
import { PDF_KALENDER_PROVENANCE } from '../data/calendar2027'
import { publicUrl } from '../lib/publicUrl'

interface AlmanacLibraryProps {
  selectedThreadId: AlmanacThreadId | null
  onOpenObservatory: (threadId: AlmanacThreadId) => void
}

export default function AlmanacLibrary({ selectedThreadId, onOpenObservatory }: AlmanacLibraryProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('semua')
  const featuredCategories = ['Budaya hidup, bahasa, dan hak komunitas', 'Kesadaran politik dan kewargaan', 'Relasi sosial, kepedulian, dan martabat manusia', 'Keamanan komunitas, hak, dan ruang digital']
  const categoryPriority = (name: string) => {
    const rank = featuredCategories.indexOf(name)
    return rank < 0 ? featuredCategories.length : rank
  }
  const categories = useMemo(() => [...new Set(ALMANAC_THREADS.map(thread => thread.category ?? 'Lintas generasi'))].sort((a, b) => categoryPriority(a) - categoryPriority(b) || a.localeCompare(b, 'id')), [])
  const featuredCounts = useMemo(() => Object.fromEntries(featuredCategories.map(name => [name, ALMANAC_THREADS.filter(thread => thread.category === name).length])), [])
  const visibleThreads = useMemo(() => ALMANAC_THREADS.filter(thread => {
    const matchesCategory = category === 'semua' || (thread.category ?? 'Lintas generasi') === category
    const needle = query.trim().toLocaleLowerCase('id-ID')
    const matchesQuery = !needle || `${thread.title} ${thread.category ?? ''} ${thread.question} ${thread.lenses.join(' ')}`.toLocaleLowerCase('id-ID').includes(needle)
    return matchesCategory && matchesQuery
  }).sort((a, b) => categoryPriority(a.category ?? 'Lintas generasi') - categoryPriority(b.category ?? 'Lintas generasi') || a.title.localeCompare(b.title, 'id')), [category, query])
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
          <a href={publicUrl('sumber/kalender-2027.pdf')} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-sky-200 underline">
            Buka dokumen kalender asli ↗
          </a>
        </article>

        <article className="rounded-2xl border border-gold/20 bg-white/5 p-4">
          <h3 className="font-serif text-lg text-goldlight">Siklus pengetahuan AI: cara sebuah benang merah diuji</h3>
          <ol className="mt-2 space-y-1 text-xs text-ivory/75">
            <li><b>1. Provenance:</b> simpan versi, bahasa, tanggal, lokasi/locator, hak akses dan jenis sumber.</li>
            <li><b>2. Pemisahan klaim:</b> bedakan kutipan, parafrase, laporan, kesaksian, tradisi dan inferensi.</li>
            <li><b>3. Keseimbangan:</b> cari perspektif pihak terdampak dan sumber independen; pluralitas bukan berarti bobot semua klaim sama.</li>
            <li><b>4. Pemeriksaan konteks:</b> cek waktu, wilayah, definisi, kepentingan, data yang hilang dan penjelasan alternatif.</li>
            <li><b>5. Review:</b> materi sensitif memerlukan penelaah bidang dan/atau komunitas pemilik pengetahuan sebelum berstatus terverifikasi.</li>
            <li><b>6. Koreksi:</b> catat versi, penanggung jawab, tanggal pembaruan dan alasan perubahan.</li>
          </ol>
          <p className="mt-3 rounded-lg border border-amber-300/20 bg-amber-950/25 p-2 text-[11px] text-amber-100">
            Kartu saat ini adalah agenda belajar, belum lolos review editorial/ahli. Protokol ini adalah target proses, bukan sertifikasi; tidak ada klaim berstatus terverifikasi tanpa bukti, review dan jejak koreksi.
          </p>
        </article>
      </section>

      <section aria-labelledby="open-questions-title" className="space-y-3">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 id="open-questions-title" className="font-serif text-xl text-goldlight">Pertanyaan lintas generasi · {CROSS_GENERATION_LITERACY_COUNT} literasi</h3>
              <p className="mt-1 text-xs text-ivory/60">{CROSS_GENERATION_LITERACY_COUNT} literasi terstruktur di {CROSS_GENERATION_DOMAIN_COUNT} ranah + pertanyaan dasar. Kartu adalah agenda belajar, bukan klaim/ramalan yang telah dibuktikan.</p>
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
          <div className="mt-3 rounded-xl border border-gold/20 bg-gold/5 p-3">
            <p className="text-[11px] font-semibold text-goldlight">Topik kesadaran yang kini ditampilkan lebih dahulu</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {featuredCategories.map(item => <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={`rounded-full border px-3 py-1.5 text-[10px] ${category === item ? 'border-gold bg-gold text-obsidian' : 'border-white/15 bg-black/20 text-ivory/80'}`}>{item} · {featuredCounts[item] ?? 0}</button>)}
              {category !== 'semua' && <button type="button" onClick={() => setCategory('semua')} className="rounded-full border border-sky-200/30 px-3 py-1.5 text-[10px] text-sky-100">Tampilkan semua topik</button>}
            </div>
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
