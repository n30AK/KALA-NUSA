import { describe, expect, it, vi } from 'vitest'
import { buildExtractiveResearchReply, extractResearchTerms, formatResearchEvidence, isRelevantResearchText, researchOnline, shouldResearchOnline } from '../../src/lib/onlineResearch'

describe('riset sumber online otomatis', () => {
  it('memilih pertanyaan pengetahuan umum tetapi tidak mengirim sapaan, pertanyaan pribadi atau pertanyaan keselamatan', () => {
    expect(shouldResearchOnline('Apa hubungan Lemurian dengan Sundaland?')).toBe(true)
    const terms = extractResearchTerms('Apa yang kamu ketahui tentang Lemurian dan apa hubungannya dengan Sundaland?')
    expect(terms).toEqual(['lemurian', 'sundaland'])
    expect(isRelevantResearchText('COVID: apa yang kita ketahui tentang varian baru omicron BF.7', 'Apa hubungan Lemurian dengan Sundaland?')).toBe(false)
    expect(isRelevantResearchText('Lemuria and Sundaland in geological literature', 'Apa hubungan Lemurian dengan Sundaland?')).toBe(true)
    expect(shouldResearchOnline('Selamat pagi, apa kabar?')).toBe(false)
    expect(shouldResearchOnline('Apa alamat rumah tokoh X?')).toBe(false)
    expect(shouldResearchOnline('Apakah cuaca Mojokerto hujan hari ini?')).toBe(false)
    expect(shouldResearchOnline('Apa yang harus dilakukan saat gempa?')).toBe(false)
  })

  it('mencari paralel dalam dua bahasa, membatasi dan melabeli hasil, lalu membangun sumber ber-ID', async () => {
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const requestUrl = new URL(String(input))
      if (requestUrl.hostname === 'api.crossref.org') {
        expect(requestUrl.searchParams.get('query.bibliographic')).toBe('lemurian sundaland')
        return new Response(JSON.stringify({ message: { items: [
          { DOI: '10.64628/aan.kww33wu5m', title: ['COVID: apa yang kita ketahui tentang varian baru omicron BF.7'], author: [{ given: 'Manal', family: 'Mohammed' }], published: { 'date-parts': [[2023]] }, type: 'posted-content' },
          { DOI: '10.64628/aan.ve5q5kgxu', title: ['Gangguan dismorfik tubuh: apa yang perlu kita ketahui tentang kondisi kesehatan mental ini'], author: [{ given: 'Viren', family: 'Swami' }], published: { 'date-parts': [[2024]] }, type: 'posted-content' },
          { DOI: '10.1234/lemuria.sundaland', title: ['Lemuria and Sundaland in geological literature'], author: [{ given: 'A', family: 'Researcher' }], published: { 'date-parts': [[2020]] }, abstract: '<p>Metadata abstract for review.</p>', type: 'journal-article' },
        ] } }), { status: 200, headers: { 'Content-Type': 'application/json' } })
      }
      expect(requestUrl.searchParams.get('gsrsearch')).toBe('lemurian OR sundaland')
      const language = requestUrl.hostname.startsWith('id.') ? 'id' : 'en'
      return new Response(JSON.stringify({
        query: { pages: [{ title: language === 'id' ? 'Sundalandia' : 'Sundaland', fullurl: `https://${language}.wikipedia.org/wiki/Sundaland`, extract: `${language} summary about a regional geological topic with a sufficiently long extract for display. `.repeat(4) }] },
      }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    })

    const result = await researchOnline('Apa hubungan Lemurian dengan Sundaland?', fetcher as typeof fetch)
    expect(fetcher).toHaveBeenCalledTimes(3)
    expect(result.references).toHaveLength(3)
    expect(result.references.map(reference => reference.language)).toEqual(['id', 'en', 'metadata'])
    expect(result.references.slice(0, 2).every(reference => reference.url.includes('wikipedia.org/wiki/Sundaland'))).toBe(true)
    expect(result.references.some(reference => /COVID|dismorfik/i.test(reference.title))).toBe(false)
    expect(result.references[0].sourceType).toContain('sekunder')
    expect(result.references[2].sourceType).toContain('metadata bibliografis')
    expect(formatResearchEvidence(result)).toContain('[R1]')
    expect(buildExtractiveResearchReply(result)).toContain('bukan bukti isi full-text')
  })

  it('mengabaikan hasil yang tidak nyambung dan gagal tertutup bila tak ada rujukan relevan', async () => {
    const unrelatedFetcher = vi.fn(async (input: RequestInfo | URL) => {
      const requestUrl = new URL(String(input))
      if (requestUrl.hostname === 'api.crossref.org') {
        return new Response(JSON.stringify({ message: { items: [{ DOI: '10.1234/unrelated', title: ['COVID and omicron: what we know'], type: 'posted-content' }] } }), { status: 200 })
      }
      return new Response(JSON.stringify({ query: { pages: [{ title: 'Demografi', fullurl: `https://${requestUrl.hostname}/wiki/Demografi`, extract: 'Population studies and demographic topics are discussed in this article. '.repeat(5) }] } }), { status: 200 })
    })
    await expect(researchOnline('Apa yang kamu ketahui tentang Lemurian dan hubungannya dengan Sundaland?', unrelatedFetcher as typeof fetch)).rejects.toThrow('Tidak ada ringkasan sumber')
  })

  it('menolak tautan non-Wikipedia dari payload serta menolak kegagalan dua endpoint', async () => {
    const maliciousLinkFetcher = vi.fn(async () => new Response(JSON.stringify({
      query: { pages: [{ title: 'Kalender Jawa', fullurl: 'https://example.com/track', extract: 'A sufficiently long summary of the Kalender Jawa and its history. '.repeat(8) }] },
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    const safe = await researchOnline('Jelaskan sejarah kalender Jawa.', maliciousLinkFetcher as unknown as typeof fetch)
    expect(safe.references[0].url).toBe('https://id.wikipedia.org/wiki/Kalender_Jawa')

    const failedFetcher = vi.fn(async () => new Response('', { status: 503 }))
    await expect(researchOnline('Apa yang dimaksud dengan Sundaland?', failedFetcher as unknown as typeof fetch)).rejects.toThrow('Tidak ada ringkasan sumber')
  })
})
