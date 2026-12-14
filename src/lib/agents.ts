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
    return { agen: 'weton', agenNama: 'Agen Weton', jenis: 'Tradisi', kepercayaan: 'Hasil hitung kalender; weton dalam tradisi Jawa', teks: `${formatID(d)} adalah ${info.weton}. Neptu hari ${info.neptuHari} + neptu pasaran ${info.neptuPasaran} = ${info.neptuTotal}. Hijriah (aproksimasi): ${info.hijri}.`, sumber: info.provenance, waktu: now(), rumus: `${info.neptuHari} + ${info.neptuPasaran} = ${info.neptuTotal}` }
  }
  if (t.includes('bisnis') || t.includes('usaha') || t.includes('buka') || t.includes('dagang')) {
    const d = dates[0] ?? new Date()
    const v = nilaiHariBisnis(d)
    return { agen: 'bisnis', agenNama: 'Agen Waktu Bisnis', jenis: 'Tradisi', kepercayaan: 'Tradisi — bukan jaminan hasil', teks: `${formatID(d)} (${v.weton}) dinilai "${v.label}" dalam tradisi primbon. ${v.catatan} Keputusan bisnis sebaiknya juga mempertimbangkan riset pasar dan kesiapan operasional.`, sumber: 'Primbon Jawa (tradisi)', waktu: now() }
  }
  if (t.includes('cuaca') || t.includes('hujan') || t.includes('bmkg') || t.includes('suhu')) {
    return { agen: 'bmkg', agenNama: 'Cuaca contoh', jenis: 'Simulasi', kepercayaan: 'Data simulasi — bukan prakiraan terkini', teks: 'Contoh kondisi cuaca (simulasi): ' + CUACA_SIMULASI.map(c => `${c.kota} ${c.suhu} ${c.kondisi}`).join('; ') + '.', sumber: 'Data simulasi KALA NUSA; bukan informasi BMKG', waktu: now() }
  }
  if (t.includes('berita') || t.includes('geopolitik') || t.includes('politik') || t.includes('kabari')) {
    return { agen: 'berita', agenNama: 'Berita dan isu publik', jenis: 'Riset Akademik', kepercayaan: 'Judul dari indeks; bukan konfirmasi fakta atau peringatan resmi', teks: 'Untuk judul terbaru tentang budaya, sejarah, arkeologi, warisan, iklim, dan kesiapsiagaan, buka Pusat Kendali → Berita. Buka tautan penerbit untuk membaca isi lengkap; judul saja tidak memastikan fakta atau kondisi darurat.', sumber: 'Indeks berita publik GDELT · tautan dan waktu temuan tersedia di tab Berita', waktu: now() }
  }
  if (t.includes('naskah') || t.includes('manuskrip') || t.includes('lontar') || t.includes('pustaha') || t.includes('majapahit') || t.includes('sejarah') || t.includes('ramalan') || t.includes('nubuat') || t.includes('prophecy')) {
    return { agen: 'naskah', agenNama: 'Naskah dan sejarah', jenis: 'Sejarah', kepercayaan: 'Belum ada teks naskah primer yang dapat dirujuk di perpustakaan', teks: 'Perpustakaan Almanak memuat kalender 2027 dan pertanyaan kajian, bukan katalog naskah primer. Untuk membahas kutipan, diperlukan edisi, teks persis, bahasa, tanggal, dan lokasi kutipan yang dapat diperiksa. Saya tidak akan mengarang kutipan atau menyajikan tafsir sebagai ramalan yang terbukti.', sumber: 'Perpustakaan Almanak KALA NUSA', waktu: now() }
  }
  if (t.includes('doa') || t.includes('refleksi') || t.includes('spiritual') || t.includes('tenang') || t.includes('syukur')) {
    const d = DOA_REFLEKSI[Math.floor(Math.random() * DOA_REFLEKSI.length)]
    return { agen: 'spiritual', agenNama: 'Agen Refleksi Spiritual', jenis: 'Tradisi', kepercayaan: 'Refleksi umum — bukan fatwa', teks: `${d.judul}: "${d.teks}" Saya tidak mengarang ayat atau doa dari kitab suci. Gunakan refleksi ini sebagai bahan renungan pribadi.`, sumber: 'Refleksi umum KALA NUSA', waktu: now() }
  }
  if (t.includes('bintang') || t.includes('langit') || t.includes('astronomi') || t.includes('bulan') || t.includes('matahari')) {
    return { agen: 'astronomi', agenNama: 'Astronomi', jenis: 'Riset Akademik', kepercayaan: 'Informasi umum; bukan posisi langit terkini', teks: 'Observatorium Sangkala menyajikan visualisasi edukatif, bukan data posisi langit real-time. Untuk posisi benda langit yang presisi, periksa sumber efemeris astronomi.', sumber: 'Edukasi astronomi umum', waktu: now() }
  }
  if (t.includes('riset') || t.includes('akademik') || t.includes('studi') || t.includes('jurnal')) {
    return { agen: 'riset', agenNama: 'Riset akademik', jenis: 'Riset Akademik', kepercayaan: 'Ringkasan umum; rujukan khusus belum tersedia', teks: 'Kajian kalender Nusantara dapat melibatkan arkeologi, filologi, dan astronomi sejarah. Untuk kesimpulan akademik, periksa publikasi dan sumber primer yang relevan; jawaban ini belum menyertakan rujukan khusus.', sumber: 'Ringkasan umum KALA NUSA', waktu: now() }
  }
  if (t.includes('bukti') || t.includes('empiris') || t.includes('terbukti') || t.includes('sains')) {
    return { agen: 'empiris', agenNama: 'Agen Evaluasi Empiris', jenis: 'Bukti Empiris', kepercayaan: 'Evaluasi kritis', teks: 'Weton dan primbon adalah tradisi budaya, bukan prediksi ilmiah yang telah dibuktikan. Makna budayanya dapat dibahas tanpa menyajikannya sebagai sains; periksa sumber dan konteks setiap klaim.', sumber: 'Evaluasi metodologis umum', waktu: now() }
  }
  if (t.includes('primbon') || t.includes('baik') || t.includes('hari baik')) {
    const d = dates[0] ?? new Date()
    const info = getDayInfo(d)
    return { agen: 'primbon', agenNama: 'Agen Primbon', jenis: 'Tradisi', kepercayaan: 'Keyakinan tradisional', teks: `${formatID(d)} = ${info.weton}, neptu ${info.neptuTotal}. Dalam tradisi, hari ini dibaca sebagai bahan pertimbangan budaya — bukan kepastian.`, sumber: 'Primbon Jawa (tradisi)', waktu: now() }
  }
  return { agen: 'orchestrator', agenNama: 'Pendamping Kala', jenis: 'Percakapan Umum', kepercayaan: 'Belum ada jawaban lokal untuk topik ini', teks: 'Pengetahuan lokal KALA NUSA belum cukup untuk menjawab pertanyaan itu. Untuk pertanyaan faktual yang sesuai, aku mencoba mencari ringkasan sumber secara otomatis; jika sumber tak tersedia atau tak cukup, aku akan menjelaskan batasnya daripada mengarang jawaban. Kamu juga bisa memperjelas pertanyaan atau mencoba topik kalender, pengetahuan dasar, dan percakapan sehari-hari.', sumber: 'Katalog offline dan pencarian referensi otomatis bila pertanyaan memenuhi kriteria', waktu: now() }
}

export const QUICK_PROMPTS = ['Selamat pagi!', 'Apa kabar?', 'Beri saya motivasi', 'Apa itu fotosintesis?', 'Mengapa langit biru?', 'Apa itu AI?', 'Weton 2027-08-17', 'Jodoh 1995-05-10 dan 1996-08-17', 'Cuaca hari ini', 'Bagaimana membaca berita?', 'Naskah Majapahit', 'Apakah primbon terbukti sains?']
