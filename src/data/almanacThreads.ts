import { CROSS_GENERATION_LITERACIES, type LiteracyGuide } from './literacyQuestions'

export type AlmanacThreadId = string

export interface AlmanacThread {
  id: AlmanacThreadId
  title: string
  lenses: string[]
  question: string
  materialNeeded: string[]
  testPlan: string[]
  guardrail: string
  category?: string
  literacyGuide?: LiteracyGuide
}

// Research prompts, not sourced historical claims or quotations.
const FOUNDATIONAL_THREADS: AlmanacThread[] = [
  {
    id: 'seasonal-signs',
    title: 'Kolomongso / pranata mangsa dan perubahan musim',
    lenses: ['Pengetahuan tradisional', 'Riset Akademik', 'Bukti Empiris'],
    question: 'Untuk wilayah dan periode tertentu, bagaimana catatan musim yang bersumber dibandingkan dengan pengamatan hujan, suhu, dan penanda musim setempat?',
    materialNeeded: [
      'Naskah atau catatan yang dapat ditelusuri: judul, edisi/versi, tanggal, halaman, dan wilayah.',
      'Variasi lokal serta arti istilah menurut komunitas pemilik pengetahuan.',
      'Deret pengamatan lingkungan yang memiliki sumber, metode, cakupan waktu, dan kualitas data.',
    ],
    testPlan: [
      'Tentukan indikator dan lokasi sebelum membandingkan data; jangan menganggap satu aturan berlaku universal.',
      'Pisahkan kesesuaian musiman, perubahan iklim, dan sebab-akibat; catat tahun/indikator yang tidak cocok.',
    ],
    guardrail: 'Pertanyaan kajian terbuka. Belum ada sumber tradisi atau data pengamatan yang ditautkan pada prototipe ini.',
  },
  {
    id: 'iron-bird',
    title: 'Gagasan “burung besi” dan sejarah penerbangan',
    lenses: ['Tradisi / interpretasi', 'Sejarah', 'Riset Akademik'],
    question: 'Apakah ada teks tertentu yang benar-benar mencatat ungkapan tersebut, kapan versi tertuanya dibuat, dan kapan tafsir yang menghubungkannya dengan pesawat mulai muncul?',
    materialNeeded: [
      'Naskah/edisi yang dapat diperiksa, kutipan persis, bahasa asli, nomor halaman, dan riwayat versi.',
      'Tanggal penerbitan atau penyalinan yang memiliki dasar; bedakan umur cerita dari umur naskah yang tersedia.',
      'Catatan sejarah penerbangan dan dokumentasi bertanggal tentang kapan tafsir itu mulai beredar.',
    ],
    testPlan: [
      'Bandingkan tafsir yang terdokumentasi sebelum dan sesudah penerbangan modern serta kemungkinan arti alternatif.',
      'Catat pembacaan yang tidak cocok dan cari teks pembanding; jangan memilih hanya kecocokan yang terlihat sesudah kejadian.',
    ],
    guardrail: 'Ini gagasan kajian yang dicontohkan pengguna, bukan kutipan naskah atau bukti bahwa ramalan telah terbukti.',
  },
  {
    id: 'messages-and-readiness',
    title: 'Pesan keagamaan/budaya dan kesiapsiagaan',
    lenses: ['Islam (konteks sumber)', 'Jawa', 'Sunda', 'Tradisi lain'],
    question: 'Bagaimana pesan dan tafsir dari sumber yang berbeda dapat dicatat sesuai konteksnya lalu dipertemukan dengan praktik kesiapsiagaan masa kini tanpa menyamakan makna spiritual dengan ramalan empiris?',
    materialNeeded: [
      'Sumber primer, edisi/terjemahan, konteks komunitas, dan penjelasan siapa yang menafsirkan.',
      'Dokumen praktik kesiapsiagaan dan panduan lembaga resmi yang berlaku untuk wilayah terkait.',
    ],
    testPlan: [
      'Jaga tiap tradisi dan perbedaan internalnya; jangan membuat kutipan atau ajaran baru.',
      'Nilai tindakan kesiapsiagaan dengan bukti operasional, bukan menguji kebenaran iman melalui statistik.',
    ],
    guardrail: 'Belum ada teks agama/tradisi atau pedoman resmi yang ditautkan. Kartu ini hanya kerangka kerja.',
  },
  {
    id: 'historical-hazards',
    title: 'Catatan bencana, lingkungan, dan risiko masa kini',
    lenses: ['Sejarah', 'Riset Akademik', 'Bukti Empiris', 'Data Real-time'],
    question: 'Apa yang dapat dipelajari dari catatan bencana dan lingkungan terdahulu untuk memahami paparan serta kesiapsiagaan sekarang?',
    materialNeeded: [
      'Catatan sejarah dengan lokasi, rentang waktu, kualitas sumber, dan ketidakpastian penanggalan.',
      'Observasi atau peringatan dari lembaga berwenang dengan waktu terbit dan cakupan wilayah.',
      'Keterangan eksplisit jika data masih simulasi, tidak lengkap, atau berbeda definisi.',
    ],
    testPlan: [
      'Bandingkan dampak, kerentanan, dan kesiapsiagaan; dokumentasikan data hilang dan penjelasan alternatif.',
      'Tampilkan peringatan resmi secara terpisah. Jangan menyimpulkan tanggal atau jam bencana dari pola sejarah.',
    ],
    guardrail: 'Tidak ada data live pada prototipe. Kartu ini tidak membuat ramalan atau peringatan bencana.',
  },
]

export const ALMANAC_THREADS: AlmanacThread[] = [
  ...FOUNDATIONAL_THREADS,
  ...CROSS_GENERATION_LITERACIES,
]
