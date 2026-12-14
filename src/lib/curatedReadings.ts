import type { CuratedReading } from '../data/literacyQuestions'

export interface CuratedReadingFilters {
  query?: string
  family?: string
  tradition?: string
}

/** Filters the complete reading list; empty filters must leave every record visible. */
export function filterCuratedReadings<T extends CuratedReading>(
  readings: T[],
  filters: CuratedReadingFilters = {},
): T[] {
  const needle = (filters.query ?? '').trim().toLocaleLowerCase('id-ID')
  return readings.filter(reading => {
    const matchesFamily = !filters.family || filters.family === 'semua' || reading.family === filters.family
    const matchesTradition = !filters.tradition || filters.tradition === 'semua' || reading.tradition === filters.tradition
    const searchable = `${reading.title} ${reading.author} ${reading.date} ${reading.type} ${reading.tradition ?? ''} ${reading.family ?? ''} ${reading.note}`.toLocaleLowerCase('id-ID')
    return matchesFamily && matchesTradition && (!needle || searchable.includes(needle))
  })
}
