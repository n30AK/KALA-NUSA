import { describe, expect, it, vi } from 'vitest'
import { ALMANAC_THREADS } from '../../src/data/almanacThreads'
import { fetchRelatedNews, NEWS_CACHE_KEY, readCachedNews, saveCachedNews } from '../../src/lib/newsFeed'

describe('feed berita terkini', () => {
  it('mengirim kueri topik tetap, memvalidasi URL HTTPS, menormalkan tanggal indeks, dan mendeduplikasi artikel', async () => {
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const requestUrl = new URL(String(input))
      expect(requestUrl.hostname).toBe('api.gdeltproject.org')
      expect(requestUrl.searchParams.get('mode')).toBe('ArtList')
      expect(requestUrl.searchParams.get('format')).toBe('json')
      expect(requestUrl.searchParams.get('query')).toContain('cagar budaya')
      expect(requestUrl.searchParams.get('query')).not.toContain('private')
      expect(requestUrl.searchParams.get('timespan')).toBe('7d')
      return new Response(JSON.stringify({ articles: [
        { title: 'Berita warisan budaya', url: 'https://news.example.id/artikel/1?utm_source=index', domain: 'publisher-mismatch.example', seendate: '20261213T031500Z', language: 'Indonesian' },
        { title: 'Duplikat', url: 'https://news.example.id/artikel/1', domain: 'news.example.id', seendate: '20261213T031500Z', language: 'Indonesian' },
        { title: 'Tautan tidak aman', url: 'http://news.example.id/artikel/2', domain: 'news.example.id', seendate: '20261213T031500Z', language: 'Indonesian' },
        { title: 'Tanggal rusak', url: 'https://news.example.id/artikel/3', domain: 'news.example.id', seendate: 'not-a-date', language: 'Indonesian' },
        { title: 'Terlalu lama', url: 'https://news.example.id/artikel/old', domain: 'news.example.id', seendate: '20261201T031500Z', language: 'Indonesian' },
        { title: 'Bahasa tidak cocok', url: 'https://news.example.id/artikel/en', domain: 'news.example.id', seendate: '20261213T031500Z', language: 'English' },
        { title: 'Tanggal masa depan', url: 'https://news.example.id/artikel/future', domain: 'news.example.id', seendate: '20270101T031500Z', language: 'Indonesian' },
        { title: 'Tanggal kalender tidak valid', url: 'https://news.example.id/artikel/calendar', domain: 'news.example.id', seendate: '20260230T031500Z', language: 'Indonesian' },
        { title: 'Bahasa tidak tersedia', url: 'https://news.example.id/artikel/no-language', domain: 'news.example.id', seendate: '20261213T031500Z' },
      ] }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    })

    const result = await fetchRelatedNews(fetcher as typeof fetch, new Date('2026-12-13T04:00:00.000Z'))
    expect(fetcher).toHaveBeenCalledTimes(1)
    expect(result.source).toBe('GDELT')
    expect(result.articles).toHaveLength(1)
    expect(result.articles[0]).toMatchObject({
      title: 'Berita warisan budaya',
      url: 'https://news.example.id/artikel/1',
      domain: 'news.example.id',
      seenAt: '2026-12-13T03:15:00.000Z',
    })
  })

  it('mengembalikan daftar kosong secara jujur dan melempar kegagalan HTTP', async () => {
    const empty = await fetchRelatedNews(async () => new Response(JSON.stringify({ articles: [] }), { status: 200 }) as Response)
    expect(empty.articles).toEqual([])
    await expect(fetchRelatedNews(async () => new Response('', { status: 503 }) as Response)).rejects.toThrow('503')
  })

  it('menyimpan berita untuk dibaca saat koneksi gagal dan menolak cache yang usang atau tautan tidak aman', () => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    })
    try {
      const savedAt = '2026-12-13T03:15:00.000Z'
      saveCachedNews({
        source: 'GDELT', fetchedAt: savedAt,
        articles: [
          { title: 'Judul tersimpan', url: 'https://news.example.id/read', domain: 'news.example.id', seenAt: savedAt, language: 'Indonesian' },
          { title: 'Duplikat tracking', url: 'https://news.example.id/read?utm_campaign=test', domain: 'news.example.id', seenAt: savedAt, language: 'Indonesian' },
          { title: 'Bahasa tidak cocok', url: 'https://news.example.id/english', domain: 'news.example.id', seenAt: savedAt, language: 'English' },
          { title: 'Tanggal kalender tidak valid', url: 'https://news.example.id/bad-date', domain: 'news.example.id', seenAt: '2026-02-30T03:15:00.000Z', language: 'Indonesian' },
          { title: 'Link berbahaya', url: 'javascript:alert(1)', domain: 'bad.example', seenAt: savedAt, language: 'Indonesian' },
        ],
      })
      expect(store.has(NEWS_CACHE_KEY)).toBe(true)
      expect(readCachedNews(Date.parse(savedAt) + 60_000)?.articles).toHaveLength(1)
      expect(readCachedNews(Date.parse(savedAt) + 47 * 60 * 60 * 1000)?.articles).toHaveLength(1)
      expect(readCachedNews(Date.parse(savedAt) + 49 * 60 * 60 * 1000)).toBeNull()
      expect(readCachedNews(Date.parse(savedAt) + 15 * 24 * 60 * 60 * 1000)).toBeNull()
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('semua rujukan literasi memiliki URL HTTPS yang valid dan dapat diarahkan ke sumber', () => {
    const sources = ALMANAC_THREADS.flatMap(thread => thread.sourceNotes ?? [])
    expect(sources.length).toBeGreaterThan(0)
    for (const source of sources) {
      const url = new URL(source.url)
      expect(url.protocol, source.title).toBe('https:')
      expect(url.hostname, source.title).toBeTruthy()
      expect(url.username, source.title).toBe('')
      expect(url.password, source.title).toBe('')
    }
    expect(sources.find(source => source.title.includes('Bergaya Bersama'))?.url).toBe('https://www.kompas.id/artikel/bergaya-bersama-burung-besi-pada-masa-hindia-belanda')
  })
})
