import { describe, expect, it } from 'vitest'
import { ALMANAC_THREADS } from '../../src/data/almanacThreads'
import { CROSS_GENERATION_LITERACIES, CROSS_GENERATION_LITERACY_COUNT } from '../../src/data/literacyQuestions'
import { CURATED_LIBRARY_READINGS } from '../../src/data/curatedReadings'
import { filterCuratedReadings } from '../../src/lib/curatedReadings'

describe('literasi Pertanyaan Lintas Generasi', () => {
  it('empat pertanyaan dasar menautkan sumber berjenis jelas dengan lokator, batas, dan kutipan berlabel', () => {
    const foundationalIds = ['seasonal-signs', 'iron-bird', 'messages-and-readiness', 'historical-hazards']
    const foundational = foundationalIds.map(id => ALMANAC_THREADS.find(thread => thread.id === id))

    expect(foundational.every(Boolean)).toBe(true)
    for (const thread of foundational) {
      expect(thread?.sourceNotes?.length).toBeGreaterThan(0)
      for (const source of thread!.sourceNotes!) {
        expect(source.title).toBeTruthy()
        expect(source.author).toBeTruthy()
        expect(source.date).toBeTruthy()
        expect(source.type).toBeTruthy()
        expect(source.locator).toBeTruthy()
        expect(source.url).toMatch(/^https:\/\//)
        expect(source.note).toBeTruthy()
        if (source.quotation) expect(source.quoteContext).toBeTruthy()
      }
    }
    expect(foundational.find(thread => thread?.id === 'iron-bird')?.guardrail).toContain('bukan bukti ramalan')
  })

  it('menyediakan bacaan dan cuplikan bersumber untuk topik arsip konflik lintas konteks daerah', () => {
    const thread = ALMANAC_THREADS.find(item => item.id === 'literasi-conflict-cooperation-08')
    expect(thread?.sourceNotes).toHaveLength(15)
    expect(thread?.guardrail).toContain('bukan arsip primer')
    expect(thread?.sourceNotes?.map(source => source.tradition)).toEqual(expect.arrayContaining([
      'Surabaya · Jawa Timur',
      'Sulawesi Tengah · Kaili',
      'Sulawesi Utara · Bulutui dan Pulau Nain',
      'Lampung · masyarakat multikultural',
      'Kalimantan Barat · Melayu, Dayak, Madura',
      'Papua · kajian sosial-politik',
      'Sumatera Barat · Nagari IV Koto Pelembayan (satu kasus)',
      'Sumatera Utara · Batak Toba',
      'Bugis Pagatan · Tanah Bumbu, Kalimantan Selatan',
      'Bali · komunitas transmigran di Konawe Selatan',
      'Jawa Barat · Kampung Naga, Sunda',
    ]))
    for (const source of thread!.sourceNotes!) {
      expect(source.url).toMatch(/^https:\/\//)
      expect(source.locator).toBeTruthy()
      expect(source.note).toBeTruthy()
      if (source.quotation) expect(source.quoteContext).toBeTruthy()
    }
  })

  it('menampilkan seluruh 36 bahan tanpa filter dan mempersempit daftar hanya saat filter aktif', () => {
    const libraryReadings = [
      ...CURATED_LIBRARY_READINGS,
      ...ALMANAC_THREADS.flatMap(thread => (thread.sourceNotes ?? []).map(source => ({ ...source, topicTitle: thread.title }))),
    ]

    expect(libraryReadings).toHaveLength(36)
    expect(filterCuratedReadings(libraryReadings)).toHaveLength(36)
    expect(filterCuratedReadings(libraryReadings, { query: 'Brahmana Siwa' }).map(reading => reading.title)).toEqual(['Brahmana Siwa'])
    const byFamily = filterCuratedReadings(libraryReadings, { family: 'Kitab / teks keagamaan' })
    expect(byFamily.length).toBeGreaterThan(0)
    expect(byFamily.every(reading => reading.family === 'Kitab / teks keagamaan')).toBe(true)
  })

  it('mengindeks katalog naskah dengan ragam bahan dan metadata yang tidak mengarang isi', () => {
    expect(CURATED_LIBRARY_READINGS.length).toBeGreaterThanOrEqual(7)
    const families = new Set(CURATED_LIBRARY_READINGS.map(reading => reading.family))
    expect(families).toContain('Primbon / petungan')
    expect(families).toContain('Kitab / teks keagamaan')
    expect(families).toContain('Serat / manuskrip / sastra')
    for (const reading of CURATED_LIBRARY_READINGS) {
      expect(reading.title).toBeTruthy()
      expect(reading.url).toMatch(/^https:\/\//)
      expect(reading.locator).toBeTruthy()
      expect(reading.note).toBeTruthy()
      expect(reading.family).toBeTruthy()
      if (reading.quotation) expect(reading.quoteContext).toBeTruthy()
    }
  })

  it('memuat 200 pertanyaan di 20 domain, termasuk kesadaran budaya, politik, sosial dan keamanan', () => {
    expect(CROSS_GENERATION_LITERACY_COUNT).toBe(200)
    expect(CROSS_GENERATION_LITERACIES.length).toBe(200)
    expect(new Set(CROSS_GENERATION_LITERACIES.map(item => item.id)).size).toBe(CROSS_GENERATION_LITERACIES.length)
    const categories = new Set(CROSS_GENERATION_LITERACIES.map(item => item.category))
    expect(categories.size).toBe(20)
    expect([...categories].some(category => category.includes('Budaya hidup'))).toBe(true)
    expect([...categories].some(category => category.includes('Kesadaran politik'))).toBe(true)
    expect([...categories].some(category => category.includes('Relasi sosial'))).toBe(true)
    expect([...categories].some(category => category.includes('Keamanan komunitas'))).toBe(true)
    expect(ALMANAC_THREADS.length).toBeGreaterThanOrEqual(204)
  })

  it('setiap literasi punya panduan sejarah, tanda, pembanding masa kini, kalender, mitigasi dan batas audio', () => {
    for (const item of CROSS_GENERATION_LITERACIES) {
      expect(item.question).toBeTruthy()
      expect(item.materialNeeded.length).toBeGreaterThanOrEqual(3)
      expect(item.testPlan.length).toBeGreaterThanOrEqual(2)
      expect(item.guardrail).toContain('tidak mengklaim')
      expect(item.literacyGuide.historicalContext).toBeTruthy()
      expect(item.literacyGuide.historicalSignals.length).toBeGreaterThan(0)
      expect(item.literacyGuide.currentComparison.length).toBeGreaterThan(0)
      expect(item.literacyGuide.preventionActions.length).toBeGreaterThan(0)
      expect(item.literacyGuide.calendarContext).toContain('weton')
      expect(item.literacyGuide.audioReflection).toContain('bukan bukti')
      expect(item.literacyGuide.closingReflection).toBeTruthy()
      expect(item.literacyGuide.reflectionAction).toBeTruthy()
    }
  })
})
