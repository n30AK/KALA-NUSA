import { describe, expect, it } from 'vitest'
import { CALENDAR_2027_WEEKDAYS, formatCalendarDateKey, getWeekdayMonth } from '../../src/lib/weekdayCalendar'

describe('kalender Gregorian dengan penanda hari pekan', () => {
  it('menempatkan 1 Januari 2027 pada kolom Jumat', () => {
    const january = getWeekdayMonth(2027, 0)
    expect(CALENDAR_2027_WEEKDAYS[5]).toBe('Jum')
    expect(january.weeks[0]?.[5]).toBe(1)
    expect(new Date(2027, 0, 1, 12).getDay()).toBe(5)
    expect(formatCalendarDateKey(2027, 0, 1)).toBe('2027-01-01')
  })

  it('menghasilkan 12 kisi bulanan dengan semua Jumat berada di kolom Jumat', () => {
    for (let month = 0; month < 12; month++) {
      const grid = getWeekdayMonth(2027, month)
      expect(grid.weeks.length).toBeGreaterThanOrEqual(4)
      for (const week of grid.weeks) {
        expect(week).toHaveLength(7)
        const friday = week[5]
        if (friday !== null) expect(new Date(2027, month, friday as number, 12).getDay()).toBe(5)
      }
    }
  })
})
