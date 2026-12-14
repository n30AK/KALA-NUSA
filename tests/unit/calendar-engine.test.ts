import { describe, expect, it } from 'vitest'
import {
  CALENDAR_2027,
  PDF_KALENDER_NOTES,
  getCalendar2027Record,
} from '../../src/data/calendar2027'
import {
  getDayInfo,
  hitungJodoh,
  neptuLengkap,
} from '../../src/lib/calendarEngine'

describe('kalender 2027 bersumber PDF', () => {
  it('memiliki satu record untuk setiap tanggal di tahun 2027', () => {
    const expected = Array.from({ length: 365 }, (_, index) => {
      const date = new Date(Date.UTC(2027, 0, index + 1))
      return date.toISOString().slice(0, 10)
    })

    expect(Object.keys(CALENDAR_2027).sort()).toEqual(expected)
    for (const key of expected) {
      const record = getCalendar2027Record(key)
      expect(record, `record ${key}`).toBeDefined()
      expect(record?.halaman).toBeGreaterThanOrEqual(2)
      expect(record?.halaman).toBeLessThanOrEqual(13)
      expect(record?.agenda).toBeInstanceOf(Array)
    }
  })

  it('mempertahankan nilai PDF dan provenance pada hari terpilih', () => {
    const info = getDayInfo(new Date(2027, 0, 1, 12))
    expect(info.hari).toBe('Jumat')
    expect(info.pasaran).toBe('Pon')
    expect(info.neptuTotal).toBe(13)
    expect(info.hijriSource).toContain('Kalender terlampir')
    expect(info.calendarPage).toBe(2)
    expect(info.provenance).toContain('Sumber: Kalender 2027 terlampir, halaman 2')
  })

  it('mempertahankan anomali Hijriah PDF 9–11 Agustus tanpa koreksi diam-diam', () => {
    expect(getCalendar2027Record('2027-08-09')?.hijriah.tanggal).toBe(6)
    expect(getCalendar2027Record('2027-08-10')?.hijriah.tanggal).toBe(6)
    expect(getCalendar2027Record('2027-08-11')?.hijriah.tanggal).toBe(8)
    expect(PDF_KALENDER_NOTES.join(' ')).toMatch(/9–11 Agustus/)
  })

  it('melabeli tanggal di luar dataset sebagai fallback/aproksimasi', () => {
    const anchor = getDayInfo(new Date(1945, 7, 17, 12))
    expect(anchor.weton).toBe('Jumat Legi')
    expect(anchor.jawaCalendar).toBeNull()
    expect(anchor.hijriSource).toBe('Aproksimasi Intl islamic')
    expect(anchor.provenance).toContain('17 Agustus 1945 (Jumat Legi)')
  })

  it('menghitung neptu terbuka dan menandai hasil primbon sebagai tradisi', () => {
    const date = new Date(2027, 0, 1, 12)
    const full = neptuLengkap(date)
    expect(full.neptuLengkap).toBe(full.neptuTotal + full.neptuTanggal + full.neptuBulan)

    const compatibility = hitungJodoh(date, new Date(1996, 7, 17, 12))
    expect(compatibility.rumus).toContain('mod 8')
    expect(compatibility.arti).toMatch(/tradisi|keyakinan/i)
  })
})
