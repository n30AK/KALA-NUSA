import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchRelatedNews, NEWS_CACHE_MAX_AGE_MS, NEWS_INDEX_SOURCE_URL, NEWS_REFRESH_INTERVAL_MS, readCachedNews, saveCachedNews, type NewsFeedResult } from '../lib/newsFeed'

function formatDate(value: string) {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(new Date(value))
}

export default function NewsFeed() {
  const [feed, setFeed] = useState(() => readCachedNews())
  const [loading, setLoading] = useState(() => !feed)
  const [isCached, setIsCached] = useState(() => Boolean(readCachedNews()))
  const [refreshing, setRefreshing] = useState(false)
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine)
  const [error, setError] = useState('')
  const inFlight = useRef(false)
  const feedRef = useRef<NewsFeedResult | null>(feed)

  const refresh = useCallback(async () => {
    if (inFlight.current) return
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setOnline(false)
      setLoading(false)
      setError(feedRef.current ? 'Offline; menampilkan judul tersimpan. Sambungkan internet untuk memperbarui.' : 'Perangkat sedang offline dan belum ada judul tersimpan.')
      return
    }
    inFlight.current = true
    setRefreshing(true)
    setOnline(true)
    setLoading(current => current && !feedRef.current)
    setError('')
    try {
      const latest = await fetchRelatedNews()
      if (latest.articles.length) {
        feedRef.current = latest
        setFeed(latest)
        setIsCached(false)
        saveCachedNews(latest)
        setError('')
      } else if (!feedRef.current) {
        feedRef.current = latest
        setFeed(latest)
        setError('Indeks tidak mengembalikan judul yang cocok saat ini. Coba perbarui lagi nanti.')
      } else {
        setError('Belum ada judul baru yang cocok; daftar tersimpan tetap ditampilkan.')
      }
    } catch (cause) {
      setError(cause instanceof Error ? `${cause.message} ${feedRef.current ? 'Judul tersimpan tetap ditampilkan.' : 'Coba periksa koneksi dan perbarui lagi.'}` : 'Koneksi indeks berita gagal. Hasil tersimpan tetap dipertahankan.')
    } finally {
      setLoading(false)
      setRefreshing(false)
      inFlight.current = false
    }
  }, [])

  useEffect(() => {
    void refresh()
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh()
    }, NEWS_REFRESH_INTERVAL_MS)
    const handleOnline = () => { setOnline(true); void refresh() }
    const handleOffline = () => { setOnline(false); setError('Perangkat sedang offline. Pembaruan otomatis akan dilanjutkan saat koneksi kembali.') }
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && navigator.onLine && (!feedRef.current || Date.now() - Date.parse(feedRef.current.fetchedAt) >= NEWS_REFRESH_INTERVAL_MS)) void refresh()
    }
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [refresh])

  return (
    <section className="space-y-3" aria-labelledby="news-feed-title">
      <header className="rounded-2xl border border-gold/25 bg-gradient-to-br from-emerald-950/60 to-slate-950/50 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2"><h3 id="news-feed-title" className="font-serif text-lg text-goldlight">📰 Berita terkini · Nusantara</h3><span className="rounded-full border border-amber-300/30 bg-amber-950/50 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-amber-100">Judul dari indeks · belum diperiksa</span></div>
            <p className="mt-1 max-w-3xl text-xs text-ivory/70">Indeks otomatis berita berbahasa Indonesia terkait budaya, sejarah, arkeologi, sosial, kebijakan publik/pemilu, hak asasi, keamanan komunitas, paleontologi, iklim, dan kesiapsiagaan. Pemutakhiran berjalan saat tab ini terbuka dan online, maksimal tiap 15 menit; koneksi kembali atau membuka tab lagi dapat memicu pembaruan.</p>
          </div>
          <button type="button" onClick={() => void refresh()} disabled={refreshing} className="rounded-lg border border-white/20 px-3 py-2 text-xs hover:bg-white/10 disabled:opacity-50">{refreshing ? 'Memuat…' : '↻ Perbarui sekarang'}</button>
        </div>
        <p role="status" aria-live="polite" className="mt-2 text-[11px] text-sky-100/75">
          {online ? `Koneksi online · indeks GDELT · ${feed ? `${isCached ? 'judul tersimpan · ' : ''}data indeks terakhir diambil ${formatDate(feed.fetchedAt)} WIB` : 'menunggu hasil pertama'}` : 'Offline · menunggu koneksi'}
        </p>
        <p className="mt-1 text-[10px] text-amber-100/70">Daftar ini memuat judul dari penerbit; waktu pada kartu menunjukkan kapan indeks menemukannya, bukan selalu tanggal terbit. Jika pembaruan gagal, cache yang berumur paling lama {NEWS_CACHE_MAX_AGE_MS / (60 * 60 * 1000)} jam dapat tetap ditampilkan. Buka tautan untuk membaca isi lengkap; judul saja belum cukup untuk memastikan fakta.</p>
        {error && <p role="alert" className="mt-2 rounded-lg border border-amber-300/20 bg-amber-950/30 p-2 text-xs text-amber-100">{error}</p>}
      </header>

      {loading && !feed && <p className="rounded-xl bg-black/20 p-4 text-sm text-ivory/70">Mencari berita terbaru dari indeks publik…</p>}
      {!loading && !feed && !error && <p className="rounded-xl bg-black/20 p-4 text-sm text-ivory/70">Belum ada hasil berita.</p>}
      {feed && feed.articles.length > 0 && (
        <div className="grid gap-2 lg:grid-cols-2">
          {feed.articles.map(article => (
            <article key={article.url} className="rounded-xl border border-white/10 bg-black/25 p-3">
              <a href={article.url} target="_self" rel="noopener noreferrer" referrerPolicy="no-referrer" className="text-sm font-semibold leading-relaxed text-sky-100 underline decoration-sky-100/40 underline-offset-2 hover:text-white focus:outline-none focus:ring-2 focus:ring-gold">
                {article.title}<span aria-hidden="true"> ↗</span>
              </a>
              <p className="mt-2 text-[10px] text-ivory/55">{article.domain} · terdeteksi {formatDate(article.seenAt)} WIB · {article.language}</p>
            </article>
          ))}
        </div>
      )}
      <p className="text-[10px] text-ivory/45">Sumber indeks: <a href={NEWS_INDEX_SOURCE_URL} target="_self" rel="noopener noreferrer" referrerPolicy="no-referrer" className="underline">GDELT Project</a>. Tidak ada ringkasan otomatis yang dibuat dari judul; tautan menuju penerbit asal.</p>
    </section>
  )
}
