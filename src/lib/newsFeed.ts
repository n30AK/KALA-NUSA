export interface NewsArticle {
  title: string
  url: string
  domain: string
  seenAt: string
  language: string
}

export interface NewsFeedResult {
  articles: NewsArticle[]
  fetchedAt: string
  source: 'GDELT'
}

const GDELT_API = 'https://api.gdeltproject.org/api/v2/doc/doc'
const MAX_ARTICLES = 16
const REQUEST_TIMEOUT_MS = 12_000
const NEWS_LOOKBACK_MS = 7 * 24 * 60 * 60 * 1000
const FUTURE_CLOCK_SKEW_MS = 10 * 60 * 1000
const TRACKING_PARAMETERS = /^(utm_.+|fbclid|gclid|mc_cid|mc_eid|ref)$/i
const TOPIC_QUERY = 'sourcelang:indonesian (budaya OR "cagar budaya" OR arkeologi OR manuskrip OR museum OR sejarah OR "kebijakan publik" OR pemilu OR "hak asasi" OR sosial OR "keamanan komunitas" OR paleontologi OR fosil OR iklim OR "mitigasi bencana")'

type FetchLike = typeof fetch

function safeArticleUrl(value: unknown): URL | null {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null
    if (url.hostname === 'localhost' || url.hostname.endsWith('.localhost')) return null
    url.hash = ''
    for (const key of [...url.searchParams.keys()]) {
      if (TRACKING_PARAMETERS.test(key)) url.searchParams.delete(key)
    }
    url.searchParams.sort()
    return url
  } catch {
    return null
  }
}

function normalizeSeenAt(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{8}T\d{6}Z$/.test(value)) return ''
  const year = value.slice(0, 4)
  const month = value.slice(4, 6)
  const day = value.slice(6, 8)
  const hour = value.slice(9, 11)
  const minute = value.slice(11, 13)
  const second = value.slice(13, 15)
  const iso = `${year}-${month}-${day}T${hour}:${minute}:${second}.000Z`
  const date = new Date(iso)
  return !Number.isNaN(date.valueOf()) && date.toISOString() === iso ? iso : ''
}

function normalizeIsoTimestamp(value: unknown): string {
  if (typeof value !== 'string') return ''
  const date = new Date(value)
  return !Number.isNaN(date.valueOf()) && date.toISOString() === value ? value : ''
}

function isIndonesian(value: unknown): boolean {
  if (typeof value !== 'string' || !value.trim()) return false
  const language = value.trim().toLowerCase()
  return language === 'id' || language === 'ind' || language === 'indonesian'
}

function normalizeArticle(item: Record<string, unknown>, now: Date): NewsArticle | null {
  const articleUrl = safeArticleUrl(item.url)
  const title = typeof item.title === 'string' ? item.title.trim().replace(/\s+/g, ' ').slice(0, 300) : ''
  const seenAt = normalizeSeenAt(item.seendate)
  const seenAtMs = seenAt ? Date.parse(seenAt) : Number.NaN
  if (!articleUrl || !title || !seenAt || !isIndonesian(item.language)) return null
  if (seenAtMs < now.valueOf() - NEWS_LOOKBACK_MS || seenAtMs > now.valueOf() + FUTURE_CLOCK_SKEW_MS) return null
  return {
    title,
    url: articleUrl.href,
    // Use the actual destination hostname rather than trusting a separate publisher label.
    domain: articleUrl.hostname,
    seenAt,
    language: typeof item.language === 'string' && item.language.trim() ? item.language.trim().slice(0, 40) : 'Indonesian',
  }
}

/** Fetch headline metadata from GDELT for the last seven days. The query is fixed and never includes user data. */
export async function fetchRelatedNews(fetcher: FetchLike = fetch, now = new Date()): Promise<NewsFeedResult> {
  const url = new URL(GDELT_API)
  url.search = new URLSearchParams({
    query: TOPIC_QUERY,
    mode: 'ArtList',
    format: 'json',
    maxrecords: String(MAX_ARTICLES),
    sort: 'DateDesc',
    timespan: '7d',
  }).toString()

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  let response: Response
  let payload: unknown
  try {
    response = await fetcher(url, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`Indeks berita mengembalikan status HTTP ${response.status}.`)
    try {
      payload = await response.json()
    } catch {
      throw new Error('Respons indeks berita bukan JSON yang valid.')
    }
  } catch (cause) {
    if (controller.signal.aborted) throw new Error(`Indeks berita tidak merespons dalam ${REQUEST_TIMEOUT_MS / 1000} detik.`)
    throw cause
  } finally {
    clearTimeout(timeout)
  }
  if (!payload || typeof payload !== 'object' || !Array.isArray((payload as { articles?: unknown }).articles)) {
    throw new Error('Format respons indeks berita tidak sesuai.')
  }

  const seen = new Set<string>()
  const articles = ((payload as { articles: unknown[] }).articles).flatMap(rawItem => {
    if (!rawItem || typeof rawItem !== 'object') return []
    const article = normalizeArticle(rawItem as Record<string, unknown>, now)
    if (!article || seen.has(article.url)) return []
    seen.add(article.url)
    return [article]
  }).slice(0, MAX_ARTICLES)

  return { articles, fetchedAt: new Date().toISOString(), source: 'GDELT' }
}

export const NEWS_REFRESH_INTERVAL_MS = 15 * 60 * 1000
export const NEWS_INDEX_SOURCE_URL = 'https://www.gdeltproject.org/'
export const NEWS_CACHE_KEY = 'kn-news-feed-cache-v1'
export const NEWS_CACHE_MAX_AGE_MS = 48 * 60 * 60 * 1000

export function readCachedNews(now = Date.now()): NewsFeedResult | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(NEWS_CACHE_KEY) ?? 'null')
    if (!value || typeof value !== 'object') return null
    const cached = value as Partial<NewsFeedResult>
    const fetchedAtIso = normalizeIsoTimestamp(cached.fetchedAt)
    const fetchedAt = fetchedAtIso ? new Date(fetchedAtIso) : null
    if (
      cached.source !== 'GDELT' || !fetchedAt || Number.isNaN(fetchedAt.valueOf())
      || now - fetchedAt.valueOf() > NEWS_CACHE_MAX_AGE_MS
      || fetchedAt.valueOf() > now + FUTURE_CLOCK_SKEW_MS
      || !Array.isArray(cached.articles)
    ) return null

    const seen = new Set<string>()
    const articles = cached.articles.flatMap(rawArticle => {
      if (!rawArticle || typeof rawArticle !== 'object') return []
      const item = rawArticle as unknown as Record<string, unknown>
      const url = safeArticleUrl(item.url)
      const title = typeof item.title === 'string' ? item.title.trim().replace(/\s+/g, ' ').slice(0, 300) : ''
      const seenAt = normalizeIsoTimestamp(item.seenAt)
      if (!url || !title || !seenAt || !isIndonesian(item.language) || seen.has(url.href)) return []
      const seenAtMs = Date.parse(seenAt)
      if (seenAtMs < now - NEWS_LOOKBACK_MS || seenAtMs > now + FUTURE_CLOCK_SKEW_MS) return []
      seen.add(url.href)
      return [{
        title,
        url: url.href,
        domain: url.hostname,
        seenAt,
        language: typeof item.language === 'string' && item.language.trim() ? item.language.trim().slice(0, 40) : 'Indonesian',
      }]
    }).slice(0, MAX_ARTICLES)
    if (!articles.length) return null
    return { articles, fetchedAt: fetchedAt.toISOString(), source: 'GDELT' }
  } catch { return null }
}

export function saveCachedNews(feed: NewsFeedResult) {
  try { localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(feed)) } catch { /* cache is optional */ }
}
