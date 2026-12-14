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
const TOPIC_QUERY = 'sourcelang:indonesian (budaya OR cagar budaya OR arkeologi OR manuskrip OR museum OR sejarah OR kebijakan publik OR pemilu OR hak asasi OR sosial OR keamanan komunitas OR paleontologi OR fosil OR iklim OR mitigasi bencana)'

type FetchLike = typeof fetch

function safeArticleUrl(value: unknown): URL | null {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null
    return url
  } catch {
    return null
  }
}

function normalizeSeenAt(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{8}T\d{6}Z$/.test(value)) return ''
  const date = new Date(`${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}T${value.slice(9, 11)}:${value.slice(11, 13)}:${value.slice(13, 15)}Z`)
  return Number.isNaN(date.valueOf()) ? '' : date.toISOString()
}

/** Fetches headline metadata from GDELT's public news index. The search terms are fixed and never contain chat/profile data. */
export async function fetchRelatedNews(fetcher: FetchLike = fetch): Promise<NewsFeedResult> {
  const url = new URL(GDELT_API)
  url.search = new URLSearchParams({
    query: TOPIC_QUERY,
    mode: 'ArtList',
    format: 'json',
    maxrecords: String(MAX_ARTICLES),
    sort: 'DateDesc',
  }).toString()

  const response = await fetcher(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`Indeks berita mengembalikan status ${response.status}.`)
  const payload = await response.json() as { articles?: Array<{ title?: unknown; url?: unknown; domain?: unknown; seendate?: unknown; language?: unknown }> }
  const seen = new Set<string>()
  const articles = (payload.articles ?? []).flatMap(item => {
    const articleUrl = safeArticleUrl(item.url)
    const title = typeof item.title === 'string' ? item.title.trim().replace(/\s+/g, ' ').slice(0, 300) : ''
    const seenAt = normalizeSeenAt(item.seendate)
    if (!articleUrl || !title || !seenAt || seen.has(articleUrl.href)) return []
    seen.add(articleUrl.href)
    return [{
      title,
      url: articleUrl.href,
      domain: typeof item.domain === 'string' && item.domain.trim() ? item.domain.trim().slice(0, 120) : articleUrl.hostname,
      seenAt,
      language: typeof item.language === 'string' ? item.language.slice(0, 40) : 'Indonesian',
    }]
  }).slice(0, MAX_ARTICLES)

  return { articles, fetchedAt: new Date().toISOString(), source: 'GDELT' }
}

export const NEWS_REFRESH_INTERVAL_MS = 15 * 60 * 1000
export const NEWS_INDEX_SOURCE_URL = 'https://www.gdeltproject.org/'
export const NEWS_CACHE_KEY = 'kn-news-feed-cache-v1'
const NEWS_CACHE_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000

export function readCachedNews(now = Date.now()): NewsFeedResult | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(NEWS_CACHE_KEY) ?? 'null')
    if (!value || typeof value !== 'object') return null
    const cached = value as Partial<NewsFeedResult>
    const fetchedAt = typeof cached.fetchedAt === 'string' ? new Date(cached.fetchedAt) : null
    if (cached.source !== 'GDELT' || !fetchedAt || Number.isNaN(fetchedAt.valueOf()) || now - fetchedAt.valueOf() > NEWS_CACHE_MAX_AGE_MS || !Array.isArray(cached.articles)) return null
    const articles = cached.articles.flatMap(article => {
      if (!article || typeof article !== 'object') return []
      const item = article as unknown as Record<string, unknown>
      if (typeof item.url !== 'string' || typeof item.title !== 'string' || typeof item.seenAt !== 'string') return []
      try {
        const url = new URL(item.url)
        const seenAt = new Date(item.seenAt)
        if (url.protocol !== 'https:' || url.username || url.password || !item.title.trim() || Number.isNaN(seenAt.valueOf())) return []
        return [{ title: item.title.slice(0, 300), url: url.href, domain: typeof item.domain === 'string' ? item.domain.slice(0, 120) : url.hostname, seenAt: seenAt.toISOString(), language: typeof item.language === 'string' ? item.language.slice(0, 40) : 'Indonesian' }]
      } catch { return [] }
    }).slice(0, MAX_ARTICLES)
    return { articles, fetchedAt: fetchedAt.toISOString(), source: 'GDELT' }
  } catch { return null }
}

export function saveCachedNews(feed: NewsFeedResult) {
  try { localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(feed)) } catch { /* cache is optional */ }
}
