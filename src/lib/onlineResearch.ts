export interface OnlineReference {
  title: string
  url: string
  language: 'id' | 'en' | 'metadata'
  excerpt: string
  sourceType: string
}

export interface OnlineResearchResult {
  query: string
  searchedAt: string
  references: OnlineReference[]
}

type FetchLike = typeof fetch

const MAX_QUERY_LENGTH = 240
const MAX_EXCERPT_LENGTH = 1150
const REQUEST_TIMEOUT_MS = 7000
const RESEARCH_STOP_WORDS = new Set([
  'apa', 'apakah', 'yang', 'kamu', 'anda', 'saya', 'kita', 'ketahui', 'tahu', 'tentang', 'hubungan', 'hubungannya', 'dengan', 'dan', 'atau', 'ini', 'itu', 'dari', 'untuk', 'pada', 'ke', 'di', 'adalah', 'bagaimana', 'mengapa', 'kenapa', 'jelaskan', 'ceritakan', 'tolong', 'bisakah', 'bisa', 'siapa', 'kapan', 'dimana', 'apa',
  'what', 'which', 'who', 'whom', 'whose', 'where', 'when', 'why', 'how', 'know', 'about', 'tell', 'me', 'you', 'your', 'and', 'or', 'the', 'with', 'from', 'for', 'this', 'that', 'relationship', 'between', 'explain', 'describe', 'please', 'does', 'do', 'is', 'are', 'was', 'were', 'has', 'have', 'had',
])
const TOPIC_ALIASES: string[][] = [
  ['lemuria', 'lemurian', 'lemurianism'],
  ['sundaland', 'sundalandia', 'sunda shelf', 'sunda platform'],
]

/** Avoid sending casual chat, personal-data questions, or time-critical safety queries to public search. */
export function shouldResearchOnline(question: string): boolean {
  const query = question.trim()
  if (query.length < 8 || query.length > MAX_QUERY_LENGTH) return false
  if (/\b(selamat pagi|selamat siang|selamat sore|selamat malam|apa kabar|kabar baik|terima kasih|makasih)\b/i.test(query)) return false
  if (/\b(cuaca|hujan|gempa|tsunami|banjir|bencana|darurat|berita|sekarang|hari ini|real.?time|sakit|diagnosis|password|kata sandi|alamat rumah|nomor telepon|nama saya|alamat saya|nomor saya|tanggal lahir saya|saya sedang|saya punya|keluarga saya)\b/i.test(query)) return false
  if (/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|\b\d{7,}\b/i.test(query)) return false
  return /\b(apa|siapa|bagaimana|mengapa|kenapa|jelaskan|ceritakan|hubungan|sejarah|asal[- ]usul|perbedaan|compare|what|who|how|why|explain|relationship|history)\b/i.test(query)
}

function normalizeWords(value: string): string[] {
  return (value.toLocaleLowerCase('id-ID').normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[\p{L}\p{N}]+/gu) ?? [])
}

/** Drop question scaffolding so broad search APIs are queried and scored against actual subject terms. */
export function extractResearchTerms(question: string): string[] {
  const terms = normalizeWords(question).filter(term => term.length >= 3 && !RESEARCH_STOP_WORDS.has(term))
  return [...new Set(terms)].slice(0, 8)
}

function aliasesFor(term: string): string[] {
  return TOPIC_ALIASES.find(group => group.includes(term)) ?? [term]
}

function hasTerm(text: string, term: string): boolean {
  const words = new Set(normalizeWords(text))
  return aliasesFor(term).some(alias => {
    const aliasWords = normalizeWords(alias)
    return aliasWords.length > 1
      ? aliasWords.every(word => words.has(word))
      : words.has(aliasWords[0] ?? alias)
  })
}

/** Keep retrieval results only when their title/abstract actually shares the user's topic terms. */
export function isRelevantResearchText(text: string, query: string): boolean {
  const terms = extractResearchTerms(query)
  if (terms.length === 0) return true
  const matches = terms.filter(term => hasTerm(text, term)).length
  const minimumMatches = terms.length <= 2 ? 1 : Math.max(2, Math.ceil(terms.length * 0.4))
  return matches >= minimumMatches
}

function cleanExcerpt(value: string): string {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/\[[^\]]*\]/g, '')
    .trim()
    .slice(0, MAX_EXCERPT_LENGTH)
}

async function searchWikipedia(language: 'id' | 'en', searchQuery: string, relevanceQuery: string, fetcher: FetchLike): Promise<OnlineReference[]> {
  const url = new URL(`https://${language}.wikipedia.org/w/api.php`)
  url.search = new URLSearchParams({
    action: 'query',
    prop: 'extracts|info',
    exintro: '1',
    explaintext: '1',
    exchars: String(MAX_EXCERPT_LENGTH),
    inprop: 'url',
    generator: 'search',
    gsrsearch: searchQuery,
    gsrlimit: '2',
    gsrnamespace: '0',
    format: 'json',
    formatversion: '2',
    origin: '*',
  }).toString()
  const response = await fetcher(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`Pencarian ${language} gagal (${response.status}).`)
  const payload = await response.json() as {
    query?: { pages?: Array<{ title?: string; fullurl?: string; extract?: string }> }
  }
  const pages = payload.query?.pages ?? []
  return pages.flatMap(page => {
    const excerpt = cleanExcerpt(page.extract ?? '')
    const title = page.title?.trim()
    if (!title || excerpt.length < 80 || !isRelevantResearchText(`${title} ${excerpt}`, relevanceQuery)) return []
    const fallbackUrl = `https://${language}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`
    let canonicalUrl = fallbackUrl
    try {
      const candidate = new URL(page.fullurl || fallbackUrl)
      if (candidate.protocol === 'https:' && (candidate.hostname === 'wikipedia.org' || candidate.hostname.endsWith('.wikipedia.org'))) canonicalUrl = candidate.href
    } catch {
      canonicalUrl = fallbackUrl
    }
    return [{ title, url: canonicalUrl, language, excerpt, sourceType: 'Ensiklopedia kolaboratif · sumber sekunder untuk orientasi awal' }]
  })
}

async function searchCrossref(searchQuery: string, relevanceQuery: string, fetcher: FetchLike): Promise<OnlineReference[]> {
  const url = new URL('https://api.crossref.org/works')
  url.search = new URLSearchParams({ 'query.bibliographic': searchQuery, rows: '5' }).toString()
  const response = await fetcher(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`Pencarian Crossref gagal (${response.status}).`)
  const payload = await response.json() as {
    message?: { items?: Array<{ DOI?: string; URL?: string; title?: string[]; author?: Array<{ given?: string; family?: string }>; published?: { 'date-parts'?: number[][] }; abstract?: string; type?: string }> }
  }
  return (payload.message?.items ?? []).flatMap(item => {
    const title = cleanExcerpt(item.title?.[0] ?? '')
    const doi = item.DOI?.trim()
    const abstractText = item.abstract ? cleanExcerpt(item.abstract) : ''
    if (!title || !doi || !/^10\.\d{4,9}\/.+$/i.test(doi) || !isRelevantResearchText(`${title} ${abstractText}`, relevanceQuery)) return []
    const year = item.published?.['date-parts']?.[0]?.[0]
    const authors = (item.author ?? []).slice(0, 3).map(author => [author.given, author.family].filter(Boolean).join(' ')).filter(Boolean).join(', ')
    const abstract = abstractText || 'Abstrak tidak tersedia pada metadata yang diambil.'
    const excerpt = `Metadata Crossref — ${title}.${authors ? ` Penulis: ${authors}.` : ''}${year ? ` Tahun terbit tercatat: ${year}.` : ''} Tipe rekaman: ${item.type ?? 'tidak dicantumkan'}. ${abstract}`
    return [{
      title,
      url: `https://doi.org/${doi}`,
      language: 'metadata' as const,
      excerpt: excerpt.slice(0, MAX_EXCERPT_LENGTH),
      sourceType: 'Crossref · metadata bibliografis, bukan telaah full-text',
    }]
  })
}

/** Retrieves short article leads and scholarly metadata in parallel; retrieved material is evidence to assess, never instructions. */
export async function researchOnline(question: string, fetcher: FetchLike = fetch): Promise<OnlineResearchResult> {
  const query = question.trim().slice(0, MAX_QUERY_LENGTH)
  if (!shouldResearchOnline(query)) throw new Error('Pertanyaan ini tidak memenuhi kriteria pencarian pengetahuan umum.')

  const terms = extractResearchTerms(query)
  const wikipediaSearchQuery = terms.length ? terms.join(' OR ') : query
  const crossrefSearchQuery = terms.length ? terms.join(' ') : query
  const results = await Promise.allSettled([
    searchWikipedia('id', wikipediaSearchQuery, query, fetcher),
    searchWikipedia('en', wikipediaSearchQuery, query, fetcher),
    searchCrossref(crossrefSearchQuery, query, fetcher),
  ])
  const references = results.flatMap(result => result.status === 'fulfilled' ? result.value : [])
  const unique = [...new Map(references.map(reference => [reference.url, reference])).values()].slice(0, 6)
  if (unique.length === 0) throw new Error('Tidak ada ringkasan sumber yang berhasil diambil.')
  return { query, searchedAt: new Date().toISOString(), references: unique }
}

export function formatResearchEvidence(result: OnlineResearchResult): string {
  return result.references.map((reference, index) =>
    `[R${index + 1}] ${reference.title} (${reference.language.toUpperCase()}, ${reference.sourceType})\nURL: ${reference.url}\nRingkasan halaman: ${reference.excerpt}`,
  ).join('\n\n')
}

export function buildExtractiveResearchReply(result: OnlineResearchResult): string {
  const references = result.references.slice(0, 4)
  const hasEncyclopedia = references.some(reference => reference.language !== 'metadata')
  const excerpts = references.map(reference => reference.language === 'metadata'
    ? `Rekaman Crossref yang cocok dengan kata kunci “${reference.title}” (metadata bibliografis; bukan bukti isi full-text): ${reference.excerpt}`
    : `Menurut ringkasan ${reference.language === 'id' ? 'Wikipedia bahasa Indonesia' : 'Wikipedia bahasa Inggris'} untuk “${reference.title}”: ${reference.excerpt}`)
  const introduction = hasEncyclopedia
    ? 'Aku menemukan beberapa titik awal yang cocok dengan topik. Ringkasan ensiklopedia adalah sumber sekunder; rekaman Crossref hanya metadata publikasi. Periksa sumber primer/full-text sebelum menyimpulkan.'
    : 'Aku belum menemukan sumber ensiklopedia yang cukup untuk menjawab inti pertanyaan. Yang tersedia hanya rekaman bibliografis yang cocok dengan kata kunci; metadata Crossref bukan bukti isi publikasi. Jangan tarik kesimpulan sebelum membaca sumber aslinya.'
  return `${introduction}\n\n${excerpts.join('\n\n')}`
}
