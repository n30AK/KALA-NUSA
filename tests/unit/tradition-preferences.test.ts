import { describe, expect, it } from 'vitest'
import {
  DEFAULT_TRADITION_PREFERENCES,
  getCompanionSetupStatus,
  isValidBirthDate,
  normalizeTraditionPreferences,
  selectedRegionLabels,
  type TraditionPreferences,
} from '../../src/domain/traditionPreferences'

const selected = (overrides: Partial<TraditionPreferences> = {}): TraditionPreferences => ({
  ...DEFAULT_TRADITION_PREFERENCES,
  regions: ['sunda'],
  materials: ['sejarah'],
  ...overrides,
})

describe('regional companion preferences', () => {
  it('does not assume birth date, region, or predictive interpretations by default', () => {
    expect(DEFAULT_TRADITION_PREFERENCES.birthDate).toBe('')
    expect(DEFAULT_TRADITION_PREFERENCES.regions).toEqual([])
    expect(DEFAULT_TRADITION_PREFERENCES.useBirthDateForWeton).toBe(false)
    expect(DEFAULT_TRADITION_PREFERENCES.includeTraditionalInterpretations).toBe(false)
  })

  it('requires the user to choose a region and material type before setup can proceed', () => {
    expect(getCompanionSetupStatus(DEFAULT_TRADITION_PREFERENCES)).toBe('choose-region')
    expect(getCompanionSetupStatus(selected({ materials: [] }))).toBe('choose-material')
  })

  it('keeps Javanese weton opt-in and does not apply it to a Sundanese-only selection', () => {
    expect(getCompanionSetupStatus(selected({ useBirthDateForWeton: true, birthDate: '1990-02-03' }))).toBe('need-javanese-context')
    expect(getCompanionSetupStatus(selected({ regions: ['jawa'], useBirthDateForWeton: true, birthDate: '' }))).toBe('need-birth-date')
    expect(getCompanionSetupStatus(selected({ regions: ['jawa'], useBirthDateForWeton: true, birthDate: '1990-02-03' }))).toBe('awaiting-reviewed-sources')
  })

  it('validates real, non-future calendar dates', () => {
    expect(isValidBirthDate('1990-02-03')).toBe(true)
    expect(isValidBirthDate('1990-02-30')).toBe(false)
    expect(isValidBirthDate('not-a-date')).toBe(false)
    expect(isValidBirthDate('2999-01-01')).toBe(false)
  })

  it('returns only explicitly selected regions', () => {
    expect(selectedRegionLabels(selected({ regions: ['sunda', 'jawa'] }))).toEqual(['Sunda', 'Jawa'])
  })

  it('sanitizes tampered local preference values and limits free text', () => {
    const normalized = normalizeTraditionPreferences({
      regions: ['sunda', 'unknown'],
      materials: ['kitab', 'javascript:alert(1)'],
      otherRegion: 'a'.repeat(150),
      useBirthDateForWeton: 'yes',
      includeTraditionalInterpretations: true,
    })
    expect(normalized.regions).toEqual(['sunda'])
    expect(normalized.materials).toEqual(['kitab'])
    expect(normalized.otherRegion).toHaveLength(100)
    expect(normalized.useBirthDateForWeton).toBe(false)
    expect(normalized.includeTraditionalInterpretations).toBe(true)
  })
})
