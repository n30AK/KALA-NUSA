import { useMemo, useState } from 'react'
import { ALMANAC_THREADS, type AlmanacThreadId } from '../data/almanacThreads'
import { CROSS_GENERATION_LITERACY_COUNT, type CuratedReading } from '../data/literacyQuestions'
import { CURATED_LIBRARY_READINGS } from '../data/curatedReadings'
import { PDF_KALENDER_PROVENANCE } from '../data/calendar2027'
import { publicUrl } from '../lib/publicUrl'
import { filterCuratedReadings } from '../lib/curatedReadings'

type LibraryReading = CuratedReading & { topicTitle?: string; threadId?: AlmanacThreadId }

interface AlmanacLibraryProps {
  selectedThreadId: AlmanacThreadId | null
  onOpenObservatory: (threadId: AlmanacThreadId) => void
}

export default function AlmanacLibrary({ selectedThreadId, onOpenObservatory }: AlmanacLibraryProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('semua')
  const [readingType, setReadingType] = useState('semua')
  const [tradition, setTradition] = useState('semua')
  const [readingFamily, setReadingFamily] = useState('semua')
  const [catalogQuery, setCatalogQuery] = useState('')
  const [catalogFamily, setCatalogFamily] = useState('semua')
  const [catalogTradition, setCatalogTradition] = useState('semua')
  const featuredCategories = ['Budaya hidup, bahasa, dan hak komunitas', 'Kesadaran politik dan kewargaan', 'Relasi sosial, kepedulian, dan martabat manusia', 'Keamanan komunitas, hak, dan ruang digital']
  const categoryPriority = (name: string) => {
    const rank = featuredCategories.indexOf(name)
    return rank < 0 ? featuredCategories.length : rank
  }
  const categories = useMemo(() => [...new Set(ALMANAC_THREADS.map(thread => thread.category ?? 'Lintas generasi'))].sort((a, b) => categoryPriority(a) - categoryPriority(b) || a.localeCompare(b, 'id')), [])
  const featuredCounts = useMemo(() => Object.fromEntries(featuredCategories.map(name => [name, ALMANAC_THREADS.filter(thread => thread.category === name).length])), [])
  const readingTypes = useMemo(() => [...new Set(ALMANAC_THREADS.flatMap(thread => thread.sourceNotes?.map(source => source.type) ?? []))].sort((a, b) => a.localeCompare(b, 'id')), [])
  const traditions = useMemo(() => [...new Set(ALMANAC_THREADS.flatMap(thread => thread.sourceNotes?.flatMap(source => source.tradition ? [source.tradition] : []) ?? []))].sort((a, b) => a.localeCompare(b, 'id')), [])
  const readingFamilies = useMemo(() => [...new Set(ALMANAC_THREADS.flatMap(thread => thread.sourceNotes?.flatMap(source => source.family ? [source.family] : []) ?? []))].sort((a, b) => a.localeCompare(b, 'id')), [])
  const libraryReadings = useMemo<LibraryReading[]>(() => [
    ...CURATED_LIBRARY_READINGS,
    ...ALMANAC_THREADS.flatMap(thread => (thread.sourceNotes ?? []).map(source => ({ ...source, topicTitle: thread.title, threadId: thread.id }))),
  ], [])
  const catalogFamilies = useMemo(() => [...new Set(libraryReadings.flatMap(source => source.family ? [source.family] : []))].sort((a, b) => a.localeCompare(b, 'id')), [libraryReadings])
  const catalogTraditions = useMemo(() => [...new Set(libraryReadings.flatMap(source => source.tradition ? [source.tradition] : []))].sort((a, b) => a.localeCompare(b, 'id')), [libraryReadings])
  const visibleReadings = useMemo(() => filterCuratedReadings(libraryReadings, {
    query: catalogQuery,
    family: catalogFamily,
    tradition: catalogTradition,
  }), [catalogFamily, catalogQuery, catalogTradition, libraryReadings])
  const activeCatalogFilterLabels = [
    catalogQuery.trim() ? `pencarian “${catalogQuery.trim()}”` : '',
    catalogFamily !== 'semua' ? catalogFamily : '',
    catalogTradition !== 'semua' ? catalogTradition : '',
  ].filter(Boolean)
  const hasCatalogFilters = activeCatalogFilterLabels.length > 0
  const visibleThreads = useMemo(() => ALMANAC_THREADS.filter(thread => {
    const sources = thread.sourceNotes ?? []
    const matchesCategory = category === 'semua' || (thread.category ?? 'Lintas generasi') === category
    const matchesType = readingType === 'semua' || sources.some(source => source.type === readingType)
    const matchesTradition = tradition === 'semua' || sources.some(source => source.tradition === tradition)
    const matchesFamily = readingFamily === 'semua' || sources.some(source => source.family === readingFamily)
    const needle = query.trim().toLocaleLowerCase('id-ID')
    const sourceSearch = sources.map(source => `${source.title} ${source.author} ${source.type} ${source.tradition ?? ''} ${source.family ?? ''} ${source.note}`).join(' ')
    const matchesQuery = !needle || `${thread.title} ${thread.category ?? ''} ${thread.question} ${thread.lenses.join(' ')} ${sourceSearch}`.toLocaleLowerCase('id-ID').includes(needle)
    return matchesCategory && matchesType && matchesTradition && matchesFamily && matchesQuery
  }).sort((a, b) => categoryPriority(a.category ?? 'Lintas generasi') - categoryPriority(b.category ?? 'Lintas generasi') || a.title.localeCompare(b.title, 'id')), [category, query, readingFamily, readingType, tradition])

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4">
      <header className="rounded-2xl border border-gold/30 bg-emerald2 p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-goldlight">Jelajah pengetahuan Nusantara</p>
        <h2 className="mt-1 font-serif text-2xl text-goldlight">📜 Perpustakaan Almanak Nusantara</h2>
        <p className="mt-2 max-w-3xl text-sm text-ivory/80">Topik yang sudah dikurasi menampilkan bacaan, ringkasan, cuplikan, dan konteks wilayah. Cakupan bahan belum merata; filter jenis bacaan dan wilayah hanya menampilkan sumber yang benar-benar sudah ditautkan.</p>
      </header>

      <section className="grid gap-3 md:grid-cols-[1.2fr_1fr]" aria-label="Dokumen kalender dan panduan membaca">
        <article className="rounded-2xl border border-sky-300/20 bg-sky-950/30 p-4">
          <h3 className="font-serif text-lg text-sky-100">Kalender 2027</h3>
          <p className="mt-2 text-sm font-semibold">{PDF_KALENDER_PROVENANCE.judul}</p>
          <p className="mt-1 text-xs leading-relaxed text-ivory/70">Dokumen ini mencantumkan {PDF_KALENDER_PROVENANCE.footer} sebagai penerbit. Buka dokumen untuk melihat tanggal dan keterangannya langsung.</p>
          <a href={publicUrl('sumber/kalender-2027.pdf')} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-sky-200 underline">Buka dokumen kalender ↗</a>
        </article>

        <article className="rounded-2xl border border-gold/20 bg-white/5 p-4">
          <h3 className="font-serif text-lg text-goldlight">Saat menjelajahi topik</h3>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-xs leading-relaxed text-ivory/75">
            <li>Topik dengan bacaan kurasi menampilkan penulis, wilayah, jenis sumber, ringkasan, dan cuplikan berlabel bila tersedia.</li>
            <li>Buka bacaan asal untuk konteks lengkap; studi kasus daerah tidak mewakili semua komunitas atau tradisi.</li>
            <li>Cuplikan ditandai sebagai kutipan atau ringkasan katalog—bukan klaim bahwa sumber itu arsip primer.</li>
          </ul>
        </article>
      </section>

      <section aria-labelledby="curated-reading-title" className="space-y-3">
        <header className="rounded-2xl border border-sky-200/20 bg-sky-950/25 p-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 id="curated-reading-title" className="font-serif text-xl text-sky-100">Bacaan terkurasi & naskah digital</h3>
              <p className="mt-1 max-w-4xl text-xs leading-relaxed text-ivory/65">Telusuri artikel riset dan rekaman katalog naskah. Cuplikan hanya ditampilkan bila bersumber dari abstrak/teks yang diperiksa; kartu katalog bukan transliterasi atau tafsir isi naskah.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-sky-200/25 bg-black/25 px-3 py-1.5 text-xs text-sky-100">{visibleReadings.length} dari {libraryReadings.length} bahan</span>
              {hasCatalogFilters && <button type="button" onClick={() => { setCatalogQuery(''); setCatalogFamily('semua'); setCatalogTradition('semua') }} className="rounded-full border border-amber-200/30 bg-amber-950/30 px-3 py-1.5 text-xs text-amber-100">Hapus filter bacaan</button>}
            </div>
          </div>
          <div className="mt-3 grid gap-2 md:grid-cols-3">
            <label className="text-xs text-ivory/70">Cari bacaan atau naskah
              <input type="search" value={catalogQuery} onChange={event => setCatalogQuery(event.target.value)} placeholder="Contoh: Pawukon, Kaili, Papua, konflik…" className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory" />
            </label>
            <label className="text-xs text-ivory/70">Ragam bahan (yang sudah ada)
              <select value={catalogFamily} onChange={event => setCatalogFamily(event.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory">
                <option value="semua">Semua ragam bahan</option>
                {catalogFamilies.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="text-xs text-ivory/70">Wilayah / tradisi (yang sudah ada)
              <select value={catalogTradition} onChange={event => setCatalogTradition(event.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory">
                <option value="semua">Semua wilayah / tradisi</option>
                {catalogTraditions.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>
        </header>
        <p aria-live="polite" className="text-xs text-ivory/60">
          {hasCatalogFilters
            ? `Filter aktif: ${activeCatalogFilterLabels.join(' · ')}. Hapus filter untuk melihat semua bahan.`
            : `Tidak ada filter bacaan aktif; ditampilkan seluruh ${libraryReadings.length} bahan yang tercatat.`}
        </p>
        <div className="grid gap-3 lg:grid-cols-2">
          {visibleReadings.map((source, index) => (
            <article key={`${source.url}-${index}`} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h4 className="max-w-2xl font-semibold text-sky-100"><a href={source.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="underline decoration-sky-100/40 underline-offset-2">{source.title} ↗<span className="sr-only"> — buka di tab baru</span></a></h4>
                {source.family && <span className="rounded-full bg-indigo-950/70 px-2 py-1 text-[10px] text-indigo-100">{source.family}</span>}
              </div>
              <p className="mt-1 text-[11px] text-ivory/60">{source.author} · {source.date}{source.tradition ? ` · ${source.tradition}` : ''}</p>
              <p className="mt-1 text-[11px] text-ivory/60">{source.type} · Lokator: {source.locator}</p>
              <p className="mt-2 text-xs leading-relaxed text-ivory/80">{source.note}</p>
              {source.quotation && <blockquote className="mt-2 border-l-2 border-gold/50 pl-2 text-xs italic leading-relaxed text-goldlight">“{source.quotation}”<span className="mt-1 block text-[10px] not-italic text-ivory/55">{source.quoteContext}</span></blockquote>}
              {source.threadId && <button type="button" onClick={() => onOpenObservatory(source.threadId as AlmanacThreadId)} className="mt-3 rounded-lg border border-gold/30 px-3 py-1.5 text-[10px] text-goldlight hover:bg-white/5">Buka topik terkait di Observatorium →</button>}
            </article>
          ))}
          {!visibleReadings.length && <p className="rounded-xl bg-black/20 p-4 text-sm text-ivory/70">Tidak ada bahan yang cocok dengan filter ini.</p>}
        </div>
      </section>

      <section aria-labelledby="open-questions-title" className="space-y-3">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 id="open-questions-title" className="font-serif text-xl text-goldlight">Pertanyaan lintas generasi</h3>
              <p className="mt-1 text-xs text-ivory/60">Jelajahi {CROSS_GENERATION_LITERACY_COUNT} pertanyaan tentang budaya, sejarah, lingkungan, dan kehidupan bersama.</p>
            </div>
            <span className="rounded-full border border-gold/30 bg-black/25 px-3 py-1.5 text-xs text-goldlight">{visibleThreads.length} dari {ALMANAC_THREADS.length}</span>
          </div>
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-5">
            <label className="text-xs text-ivory/70">Cari topik
              <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Cari banjir, weton, manuskrip, mitigasi…" className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory" />
            </label>
            <label className="text-xs text-ivory/70">Kelompok topik
              <select value={category} onChange={event => setCategory(event.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory">
                <option value="semua">Semua topik</option>
                {categories.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="text-xs text-ivory/70">Jenis bacaan (yang tersedia)
              <select value={readingType} onChange={event => setReadingType(event.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory">
                <option value="semua">Semua jenis bacaan</option>
                {readingTypes.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="text-xs text-ivory/70">Wilayah / tradisi (yang tersedia)
              <select value={tradition} onChange={event => setTradition(event.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory">
                <option value="semua">Semua wilayah / tradisi</option>
                {traditions.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="text-xs text-ivory/70">Jenis literasi (yang tersedia)
              <select value={readingFamily} onChange={event => setReadingFamily(event.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory">
                <option value="semua">Semua jenis literasi</option>
                {readingFamilies.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-3 rounded-xl border border-gold/20 bg-gold/5 p-3">
            <p className="text-[11px] font-semibold text-goldlight">Jelajahi pilihan topik</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {featuredCategories.map(item => <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={`rounded-full border px-3 py-1.5 text-[10px] ${category === item ? 'border-gold bg-gold text-obsidian' : 'border-white/15 bg-black/20 text-ivory/80'}`}>{item} · {featuredCounts[item] ?? 0}</button>)}
              {(category !== 'semua' || readingType !== 'semua' || tradition !== 'semua' || readingFamily !== 'semua') && <button type="button" onClick={() => { setCategory('semua'); setReadingType('semua'); setTradition('semua'); setReadingFamily('semua') }} className="rounded-full border border-sky-200/30 px-3 py-1.5 text-[10px] text-sky-100">Hapus filter</button>}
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
                  <span className="rounded-full border border-amber-300/30 bg-amber-950/40 px-2 py-1 text-[10px] text-amber-100">Bahan diskusi</span>
                </div>
                {thread.category && <span className="mt-2 inline-flex rounded-full bg-indigo-950/70 px-2 py-1 text-[10px] text-indigo-100">{thread.category}</span>}
                <div className="mt-2 flex flex-wrap gap-1">
                  {thread.lenses.map(lens => <span key={lens} className="rounded-full bg-black/30 px-2 py-1 text-[10px] text-ivory/70">{lens}</span>)}
                </div>
                <p className="mt-3 text-sm text-ivory/85">{thread.question}</p>
                <p className="mt-2 text-xs text-amber-100/90">{thread.guardrail}</p>
                {thread.sourceNotes && thread.sourceNotes.length > 0 && (
                  <section className="mt-3 space-y-2 rounded-xl border border-sky-200/15 bg-sky-950/20 p-3" aria-label={`Bacaan terkait: ${thread.title}`}>
                    <h5 className="text-xs font-bold text-sky-100">Bacaan kurasi · konteks, bukan arsip primer ({thread.sourceNotes.length}) · cuplikan pilihan</h5>
                    {thread.sourceNotes.slice(0, 3).map((source, index) => (
                      <article key={`${source.url}-${index}`} className="border-t border-white/10 pt-2 first:border-0 first:pt-0">
                        <a href={source.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="text-xs font-semibold text-sky-100 underline decoration-sky-100/40 underline-offset-2">{source.title} ↗<span className="sr-only"> — buka di tab baru</span></a>
                        <p className="mt-1 text-[10px] text-ivory/60">{source.author} · {source.date}{source.tradition ? ` · ${source.tradition}` : ''} · {source.type}{source.family ? ` · ${source.family}` : ''}</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-ivory/75">{source.note}</p>
                        {source.quotation && <blockquote className="mt-1 border-l-2 border-gold/40 pl-2 text-[11px] italic text-goldlight">“{source.quotation}”<span className="mt-1 block text-[10px] not-italic text-ivory/50">{source.quoteContext}</span></blockquote>}
                      </article>
                    ))}
                    {thread.sourceNotes.length > 3 && <p className="text-[10px] text-ivory/55">+ {thread.sourceNotes.length - 3} bacaan lain tersedia di bagian “Bacaan terkurasi & naskah digital”.</p>}
                  </section>
                )}
                <button type="button" onClick={() => onOpenObservatory(thread.id)} className="mt-4 rounded-lg bg-gold px-3 py-2 text-xs font-semibold text-obsidian hover:bg-goldlight">
                  Buka di Observatorium →
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <p className="rounded-xl border border-white/10 bg-black/20 p-3 text-xs text-ivory/60">
        Tradisi, pengalaman, kajian, dan pengamatan memberi sudut pandang yang berbeda. Baca setiap bahan sesuai konteksnya dan periksa sumber sebelum menarik kesimpulan.
      </p>
    </div>
  )
}
