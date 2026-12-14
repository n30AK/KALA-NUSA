export const REGION_OPTIONS = [
  { id: 'jawa', label: 'Jawa' },
  { id: 'sunda', label: 'Sunda' },
  { id: 'bali', label: 'Bali' },
  { id: 'minangkabau', label: 'Minangkabau' },
  { id: 'melayu', label: 'Melayu' },
  { id: 'bugis-makassar', label: 'Bugis–Makassar' },
  { id: 'batak', label: 'Batak (beragam komunitas)' },
  { id: 'dayak', label: 'Dayak (beragam komunitas)' },
  { id: 'madura', label: 'Madura' },
  { id: 'papua', label: 'Papua (beragam komunitas)' },
  { id: 'lainnya', label: 'Lainnya / lintas daerah' },
] as const

export const MATERIAL_OPTIONS = [
  { id: 'primbon', label: 'Primbon / petungan' },
  { id: 'kitab', label: 'Kitab / teks keagamaan' },
  { id: 'serat', label: 'Serat / manuskrip / sastra' },
  { id: 'sejarah', label: 'Literasi sejarah' },
  { id: 'umum', label: 'Literasi umum / riset' },
] as const

export type RegionPreference = (typeof REGION_OPTIONS)[number]['id']
export type MaterialPreference = (typeof MATERIAL_OPTIONS)[number]['id']

export interface TraditionPreferences {
  birthDate: string
  useBirthDateForWeton: boolean
  regions: RegionPreference[]
  otherRegion: string
  materials: MaterialPreference[]
  includeTraditionalInterpretations: boolean
}

export const DEFAULT_TRADITION_PREFERENCES: TraditionPreferences = {
  birthDate: '',
  useBirthDateForWeton: false,
  regions: [],
  otherRegion: '',
  materials: [],
  includeTraditionalInterpretations: false,
}

export type CompanionSetupStatus = 'choose-region' | 'choose-material' | 'need-birth-date' | 'need-javanese-context' | 'awaiting-reviewed-sources'

export function normalizeTraditionPreferences(input: unknown): TraditionPreferences {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { ...DEFAULT_TRADITION_PREFERENCES }
  const value = input as Record<string, unknown>
  const rawRegions: unknown[] = Array.isArray(value.regions) ? value.regions : []
  const rawMaterials: unknown[] = Array.isArray(value.materials) ? value.materials : []
  const regions = REGION_OPTIONS.map(option => option.id).filter(id => rawRegions.includes(id))
  const materials = MATERIAL_OPTIONS.map(option => option.id).filter(id => rawMaterials.includes(id))
  return {
    birthDate: typeof value.birthDate === 'string' ? value.birthDate.slice(0, 10) : '',
    useBirthDateForWeton: value.useBirthDateForWeton === true,
    regions,
    otherRegion: typeof value.otherRegion === 'string' ? value.otherRegion.slice(0, 100) : '',
    materials,
    includeTraditionalInterpretations: value.includeTraditionalInterpretations === true,
  }
}

export function getCompanionSetupStatus(preferences: TraditionPreferences): CompanionSetupStatus {
  if (preferences.regions.length === 0) return 'choose-region'
  if (preferences.materials.length === 0) return 'choose-material'
  if (preferences.useBirthDateForWeton && !isValidBirthDate(preferences.birthDate)) return 'need-birth-date'
  if (preferences.useBirthDateForWeton && !preferences.regions.includes('jawa')) return 'need-javanese-context'
  return 'awaiting-reviewed-sources'
}

export function isValidBirthDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const [, yearText, monthText, dayText] = match
  const year = Number(yearText), month = Number(monthText), day = Number(dayText)
  const parsed = new Date(year, month - 1, day, 12)
  const today = new Date()
  today.setHours(23, 59, 59, 999)
  return parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day && parsed <= today
}

export function selectedRegionLabels(preferences: TraditionPreferences): string[] {
  return preferences.regions.map(id => REGION_OPTIONS.find(option => option.id === id)?.label ?? id)
}
