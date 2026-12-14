// KALA NUSA — Mesin Kalender Transparan
// Tanggal kalender 2027, Hijriah, Jawa, pasaran, dan agenda berasal dari PDF kalender terlampir.
// Tanggal di luar 2027 menggunakan perhitungan pasaran dari jangkar 17-08-1945 (Jumat Legi)
// dan Hijriah Intl sebagai aproksimasi. Sumber dan keterbatasan dibedakan pada keluaran.
import { getCalendar2027Record, PDF_KALENDER_PROVENANCE, PDF_KALENDER_NOTES } from '../data/calendar2027'

export const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
export const PASARAN = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon']
export const NEPTU_HARI: Record<string, number> = { Minggu: 5, Senin: 4, Selasa: 3, Rabu: 7, Kamis: 8, Jumat: 6, Sabtu: 9 }
export const NEPTU_PASARAN: Record<string, number> = { Legi: 5, Pahing: 9, Pon: 7, Wage: 4, Kliwon: 8 }

const ANCHOR = new Date(1945, 7, 17) // Jumat Legi
function daysBetween(a: Date, b: Date) {
  const ms = 86400000
  return Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime() - new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime()) / ms)
}

export interface DayInfo {
  date: Date
  hari: string
  pasaran: string
  weton: string
  neptuHari: number
  neptuPasaran: number
  neptuTotal: number
  hijri: string
  hijriRaw: string
  hijriDay: number | null
  hijriSource: string
  jawaCalendar: string | null
  agenda: { nama: string; halaman: number }[]
  calendarPage: number | null
  isWeekend: boolean
  provenance: string
}

export function getDayInfo(d: Date): DayInfo {
  const hari = HARI[d.getDay()]
  const diff = daysBetween(ANCHOR, d)
  const idx = ((diff % 5) + 5) % 5 // 0 = Legi
  const sourceDay = d.getFullYear() === 2027 ? getCalendar2027Record(d) : undefined
  const pasaran = sourceDay?.jawa.pasaran ?? PASARAN[idx]
  let intlHijri = '—'
  try {
    intlHijri = new Intl.DateTimeFormat('id-ID-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(d)
  } catch { intlHijri = 'Tidak tersedia di peramban ini' }
  const hijriRaw = sourceDay
    ? `${sourceDay.hijriah.tanggal} ${sourceDay.hijriah.bulan} ${sourceDay.hijriah.tahun} H`
    : intlHijri
  const jawaCalendar = sourceDay
    ? `${sourceDay.jawa.tanggal} ${sourceDay.jawa.bulan} ${sourceDay.jawa.tahun} (${sourceDay.jawa.windu})`
    : null
  return {
    date: d, hari, pasaran, weton: `${hari} ${pasaran}`,
    neptuHari: NEPTU_HARI[hari], neptuPasaran: NEPTU_PASARAN[pasaran],
    neptuTotal: NEPTU_HARI[hari] + NEPTU_PASARAN[pasaran],
    hijri: hijriRaw, hijriRaw, hijriDay: sourceDay?.hijriah.tanggal ?? null,
    hijriSource: sourceDay ? 'Kalender terlampir · halaman ' + sourceDay.halaman : 'Aproksimasi Intl islamic',
    jawaCalendar, agenda: sourceDay?.agenda ?? [], calendarPage: sourceDay?.halaman ?? null,
    isWeekend: d.getDay() === 0 || d.getDay() === 6,
    provenance: sourceDay
      ? `Transkripsi PDF kalender terlampir (halaman ${sourceDay.halaman}); pasaran sesuai label pada PDF.`
      : 'Pasaran dihitung dari jangkar 17-08-1945 (Jumat Legi). Hijriah Intl islamic adalah aproksimasi.'
  }
}

export function formatID(d: Date) {
  return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d)
}

// Neptu tanggal + bulan (primbon) — rumus ditampilkan transparan
export const NEPTU_TANGGAL: Record<number, number> = { 1:3,2:5,3:6,4:8,5:9,6:7,7:5,8:3,9:4,10:8,11:9,12:7,13:5,14:3,15:6,16:8,17:9,18:7,19:5,20:3,21:4,22:6,23:8,24:9,25:7,26:5,27:3,28:4,29:6,30:8,31:9 }
export const NEPTU_BULAN: Record<number, number> = { 1:1,2:2,3:3,4:4,5:5,6:6,7:7,8:8,9:9,10:10,11:11,12:12 }

export function neptuLengkap(d: Date) {
  const info = getDayInfo(d)
  const nt = NEPTU_TANGGAL[d.getDate()] ?? 0
  const nb = NEPTU_BULAN[d.getMonth() + 1] ?? 0
  return { ...info, neptuTanggal: nt, neptuBulan: nb, neptuLengkap: info.neptuTotal + nt + nb }
}

// Jodoh primbon — DILABELI TRADISI, bukan sains. Rumus terbuka.
export function hitungJodoh(a: Date, b: Date) {
  const na = neptuLengkap(a), nb = neptuLengkap(b)
  const total = na.neptuLengkap + nb.neptuLengkap
  const sisa = total % 8
  const hasil = ['Pegat', 'Ratu', 'Jodoh', 'Topo', 'Tentrem', 'Pesthi', 'Kelahiran', 'Kemudahan'][sisa]
  const arti: Record<string, string> = {
    Pegat: 'Dalam tradisi primbon: dianggap kurang selaras. Ini keyakinan tradisional, bukan vonis ilmiah.',
    Ratu: 'Dalam tradisi primbon: dianggap membawa kemuliaan. Keyakinan tradisional.',
    Jodoh: 'Dalam tradisi primbon: dianggap berjodoh. Keyakinan tradisional.',
    Topo: 'Dalam tradisi primbon: hubungan perlu kesabaran. Keyakinan tradisional.',
    Tentrem: 'Dalam tradisi primbon: dianggap tentrem. Keyakinan tradisional.',
    Pesthi: 'Dalam tradisi primbon: dianggap baik. Keyakinan tradisional.',
    Kelahiran: 'Dalam tradisi primbon: dianggap membawa keturunan baik. Keyakinan tradisional.',
    Kemudahan: 'Dalam tradisi primbon: dianggap mudah. Keyakinan tradisional.'
  }
  return { na, nb, total, sisa, hasil, arti: arti[hasil], rumus: `(${na.neptuLengkap} + ${nb.neptuLengkap}) mod 8 = ${sisa} → ${hasil}` }
}

// Hari baik bisnis (tradisi) — daftar hari yang dalam tradisi dianggap baik untuk memulai usaha
export function nilaiHariBisnis(d: Date) {
  const info = getDayInfo(d)
  const baik = ['Senin', 'Rabu', 'Jumat']
  const skor = (baik.includes(info.hari) ? 2 : 0) + (info.pasaran === 'Legi' || info.pasaran === 'Pahing' ? 1 : 0)
  return { ...info, skor, label: skor >= 3 ? 'Baik (tradisi)' : skor >= 1 ? 'Cukup (tradisi)' : 'Kurang (tradisi)', catatan: 'Penilaian tradisi primbon, bukan jaminan hasil usaha.' }
}

export const PROVENANCE_KALENDER = `Sumber: ${PDF_KALENDER_PROVENANCE.judul}, file ${PDF_KALENDER_PROVENANCE.file} (${PDF_KALENDER_PROVENANCE.jumlahHalaman} halaman; metadata ${PDF_KALENDER_PROVENANCE.metadataCreator}, ${PDF_KALENDER_PROVENANCE.metadataTanggal}); footer ${PDF_KALENDER_PROVENANCE.footer}. Nilai kalender 2027 ditranskripsi dari lampiran pengguna, bukan API live.`
export const CATATAN_KALENDER = PDF_KALENDER_NOTES
