import { describe, expect, it } from 'vitest'
import { ALMANAC_THREADS } from '../../src/data/almanacThreads'
import { CROSS_GENERATION_LITERACIES, CROSS_GENERATION_LITERACY_COUNT } from '../../src/data/literacyQuestions'

describe('literasi Pertanyaan Lintas Generasi', () => {
  it('memuat setidaknya 150 pertanyaan lintas topik dengan ID unik', () => {
    expect(CROSS_GENERATION_LITERACY_COUNT).toBeGreaterThanOrEqual(150)
    expect(CROSS_GENERATION_LITERACIES.length).toBeGreaterThanOrEqual(150)
    expect(new Set(CROSS_GENERATION_LITERACIES.map(item => item.id)).size).toBe(CROSS_GENERATION_LITERACIES.length)
    expect(new Set(CROSS_GENERATION_LITERACIES.map(item => item.category)).size).toBeGreaterThanOrEqual(15)
    expect(ALMANAC_THREADS.length).toBeGreaterThanOrEqual(150)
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
    }
  })
})
