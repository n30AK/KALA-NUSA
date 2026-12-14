import { getDayInfo, hitungJodoh, nilaiHariBisnis, formatID } from './calendarEngine'
import { CUACA_SIMULASI, DOA_REFLEKSI } from '../data/content'
import type { OnlineReference } from './onlineResearch'

export interface AgentReply {
  agen: string
  agenNama: string
  jenis: string
  kepercayaan: string
  teks: string
  sumber: string
  waktu: string
  rumus?: string
  references?: OnlineReference[]
  researchTimestamp?: string
}

const now = () => new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date())

function parseDate(s: string): Date | null {
  const m = s.match(/(\d{4})-(\d{2})-(\d{2})/)
  let m2: RegExpMatchArray | null = null
  if (!m) m2 = s.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/)
  const parts = m ? [+m[1], +m[2], +m[3]] : m2 ? [+m2[3], +m2[2], +m2[1]] : null
  if (!parts) return null
  const [year, month, day] = parts
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null
}

export function routeAgent(q: string): AgentReply {
  const t = q.toLowerCase()
  const dates = [...q.matchAll(/\d{4}-\d{2}-\d{2}|\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}/g)].map(m => parseDate(m[0])).filter(Boolean) as Date[]

  if (t.includes('jodoh') || t.includes('pasangan') || t.includes('nikah') || t.includes('kawin')) {
    if (dates.length >= 2) {
      const r = hitungJodoh(dates[0], dates[1])
      return { agen: 'jodoh', agenNama: 'Agen Jodoh', jenis: 'Tradisi', kepercayaan: 'Keyakinan tradisional — bukan sains', teks: `Weton Anda: ${r.na.weton} (neptu lengkap ${r.na.neptuLengkap}). Pasangan: ${r.nb.weton} (neptu lengkap ${r.nb.neptuLengkap}). Hasil tradisi: ${r.hasil}. ${r.arti} Hubungan yang sehat dibangun dari komunikasi dan saling hormat, bukan dari angka.`, sumber: 'Primbon Jawa (tradisi) — rumus terbuka di layar', waktu: now(), rumus: r.rumus }
    }
    return { agen: 'jodoh', agenNama: 'Agen Jodoh', jenis: 'Tradisi', kepercayaan: 'Keyakinan tradisional', teks: 'Tulis dua tanggal lahir dengan format YYYY-MM-DD, contoh: "jodoh 1995-05-10 dan 1996-08-17". Saya akan menghitung neptu secara transparan.', sumber: 'Primbon Jawa (tradisi)', waktu: now() }
  }
  if (t.includes('weton') || t.includes('pasaran') || t.includes('neptu') || t.includes('kliwon') || t.includes('legi') || t.includes('pahing') || t.includes('pon') || t.includes('wage')) {
    const d = dates[0] ?? new Date()
    const info = getDayInfo(d)
    return { agen: 'weton', agenNama: 'Agen Weton', jenis: 'Tradisi', kepercayaan: 'Perhitungan kalender — terverifikasi rumus', teks: `${formatID(d)} adalah ${info.weton}. Neptu hari ${info.neptuHari} + neptu pasaran ${info.neptuPasaran} = ${info.neptuTotal}. Hijriah (aproksimasi): ${info.hijri}.`, sumber: info.provenance, waktu: now(), rumus: `${info.neptuHari} + ${info.neptuPasaran} = ${info.neptuTotal}` }
  }
  if (t.includes('bisnis') || t.includes('usaha') || t.includes('buka') || t.includes('dagang')) {
    const d = dates[0] ?? new Date()
    const v = nilaiHariBisnis(d)
    return { agen: 'bisnis', agenNama: 'Agen Waktu Bisnis', jenis: 'Tradisi', kepercayaan: 'Tradisi — bukan jaminan hasil', teks: `${formatID(d)} (${v.weton}) dinilai "${v.label}" dalam tradisi primbon. ${v.catatan} Keputusan bisnis sebaiknya juga mempertimbangkan riset pasar dan kesiapan operasional.`, sumber: 'Primbon Jawa (tradisi)', waktu: now() }
  }
  if (t.includes('cuaca') || t.includes('hujan') || t.includes('bmkg') || t.includes('suhu')) {
    return { agen: 'bmkg', agenNama: 'Agen Cuaca BMKG', jenis: 'Simulasi', kepercayaan: 'SIMULASI — bukan data live', teks: 'Data cuaca berikut SIMULASI untuk prototipe: ' + CUACA_SIMULASI.map(c => `${c.kota} ${c.suhu} ${c.kondisi}`).join('; ') + '. Di produksi, hubungkan ke API BMKG resmi.', sumber: 'Simulasi — BMKG live belum terhubung', waktu: now() }
  }
  if (t.includes('berita') || t.includes('geopolitik') || t.includes('politik') || t.includes('kabari')) {
    return { agen: 'berita', agenNama: 'Agen Berita & Geopolitik', jenis: 'Riset Akademik', kepercayaan: 'Indeks headline live tersedia; bukan verifikasi editorial atau peringatan resmi', teks: 'Untuk headline terbaru yang berkaitan dengan budaya, sejarah, arkeologi, warisan, paleontologi, iklim, dan kesiapsiagaan, buka Pusat Kendali → Berita. Tab tersebut mengambil metadata headline dari indeks GDELT saat online. Periksa isi di penerbit asal; headline bukan konfirmasi fakta atau alert keselamatan.', sumber: 'Indeks berita publik GDELT · tautan dan waktu deteksi ditampilkan di tab Berita', waktu: now() }
  }
  if (t.includes('naskah') || t.includes('manuskrip') || t.includes('lontar') || t.includes('pustaha') || t.includes('majapahit') || t.includes('sejarah') || t.includes('ramalan') || t.includes('nubuat') || t.includes('prophecy')) {
    return { agen: 'naskah', agenNama: 'Agen Naskah Nusantara', jenis: 'Sejarah', kepercayaan: 'Katalog sumber belum lengkap — tidak ada isi naskah yang diverifikasi', teks: 'Perpustakaan Almanak saat ini mencatat metadata PDF Kalender 2027 dan pertanyaan kajian, belum menyediakan katalog naskah primer yang terverifikasi. Untuk menilai suatu kutipan, perlu edisi/versi, teks persis, bahasa, tanggal dan locator yang dapat diperiksa. Saya tidak akan mengarang kutipan atau menyebut sebuah tafsir sebagai ramalan yang terbukti.', sumber: 'Status katalog Perpustakaan Almanak KALA NUSA (prototipe lokal)', waktu: now() }
  }
  if (t.includes('doa') || t.includes('refleksi') || t.includes('spiritual') || t.includes('tenang') || t.includes('syukur')) {
    const d = DOA_REFLEKSI[Math.floor(Math.random() * DOA_REFLEKSI.length)]
    return { agen: 'spiritual', agenNama: 'Agen Refleksi Spiritual', jenis: 'Tradisi', kepercayaan: 'Refleksi umum — bukan fatwa', teks: `${d.judul}: "${d.teks}" Saya tidak mengarang ayat atau doa dari kitab suci. Gunakan refleksi ini sebagai bahan renungan pribadi.`, sumber: 'Refleksi umum KALA NUSA', waktu: now() }
  }
  if (t.includes('bintang') || t.includes('langit') || t.includes('astronomi') || t.includes('bulan') || t.includes('matahari')) {
    return { agen: 'astronomi', agenNama: 'Agen Astronomi', jenis: 'Riset Akademik', kepercayaan: 'Fakta astronomi umum', teks: 'Observatorium Sangkala menampilkan posisi langit secara edukatif. Untuk posisi planet presisi, produksi akan memakai data efemeris (mis. JPL Horizons). Prototipe ini tidak mengklaim posisi live.', sumber: 'Edukasi astronomi umum', waktu: now() }
  }
  if (t.includes('riset') || t.includes('akademik') || t.includes('studi') || t.includes('jurnal')) {
    return { agen: 'riset', agenNama: 'Agen Riset Akademik', jenis: 'Riset Akademik', kepercayaan: 'Perlu sitasi primer', teks: 'Saya merangkum bahwa riset tentang kalender Nusantara berkembang dari arkeologi, filologi, dan astronomi sejarah. Di produksi, setiap ringkasan wajib disertai sitasi jurnal primer. Prototipe ini tidak mengarang sitasi.', sumber: 'Ringkasan umum — sitasi primer menyusul', waktu: now() }
  }
  if (t.includes('bukti') || t.includes('empiris') || t.includes('terbukti') || t.includes('sains')) {
    return { agen: 'empiris', agenNama: 'Agen Evaluasi Empiris', jenis: 'Bukti Empiris', kepercayaan: 'Evaluasi kritis', teks: 'Evaluasi jujur: weton/primbon adalah sistem kepercayaan budaya, bukan prediksi ilmiah yang terbukti. Nilai budayanya ada sebagai warisan, tetapi tidak boleh disajikan sebagai sains. KALA NUSA selalu memisahkan label Tradisi vs Bukti Empiris.', sumber: 'Evaluasi metodologis umum', waktu: now() }
  }
  if (t.includes('primbon') || t.includes('baik') || t.includes('hari baik')) {
    const d = dates[0] ?? new Date()
    const info = getDayInfo(d)
    return { agen: 'primbon', agenNama: 'Agen Primbon', jenis: 'Tradisi', kepercayaan: 'Keyakinan tradisional', teks: `${formatID(d)} = ${info.weton}, neptu ${info.neptuTotal}. Dalam tradisi, hari ini dibaca sebagai bahan pertimbangan budaya — bukan kepastian.`, sumber: 'Primbon Jawa (tradisi)', waktu: now() }
  }
  return { agen: 'orchestrator', agenNama: 'Pendamping Kala', jenis: 'Percakapan Umum', kepercayaan: 'Belum ada jawaban lokal untuk topik ini', teks: 'Pengetahuan lokal KALA NUSA belum cukup untuk menjawab pertanyaan itu. Untuk pertanyaan faktual yang sesuai, aku mencoba mencari ringkasan sumber secara otomatis; jika sumber tak tersedia atau tak cukup, aku akan menjelaskan batasnya daripada mengarang jawaban. Kamu juga bisa memperjelas pertanyaan atau mencoba topik kalender, pengetahuan dasar, dan percakapan sehari-hari.', sumber: 'Katalog offline dan pencarian referensi otomatis bila pertanyaan memenuhi kriteria', waktu: now() }
}

export const QUICK_PROMPTS = ['Selamat pagi!', 'Apa kabar?', 'Beri saya motivasi', 'Apa itu fotosintesis?', 'Mengapa langit biru?', 'Apa itu AI?', 'Weton 2027-08-17', 'Jodoh 1995-05-10 dan 1996-08-17', 'Cuaca hari ini', 'Berita terverifikasi', 'Naskah Majapahit', 'Apakah primbon terbukti sains?']
