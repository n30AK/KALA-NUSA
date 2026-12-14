import source from './calendar2027.json'

export interface Calendar2027Record {
  hijriah: { tanggal: number; bulan: string; tahun: number }
  jawa: { tanggal: number; pasaran: string; bulan: string; tahun: number; windu: string }
  agenda: { nama: string; halaman: number }[]
  halaman: number
}

const data = source as {
  provenance: { file: string; judul: string; footer: string; sumberPenyimpanan: string; catatan: string; jumlahHalaman: number; metadataCreator: string; metadataTanggal: string; metadataPenulis: string }
  catatanTranskripsi: string[]
  dates: Record<string, Calendar2027Record>
}
export const CALENDAR_2027 = data.dates
export const PDF_KALENDER_PROVENANCE = data.provenance
export const PDF_KALENDER_NOTES = data.catatanTranskripsi
export function getCalendar2027Record(date: Date | string) {
  const key = typeof date === 'string'
    ? date
    : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  return CALENDAR_2027[key]
}
