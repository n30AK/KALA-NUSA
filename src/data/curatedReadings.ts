import type { CuratedReading } from './literacyQuestions'

/** Digital manuscript catalog records. Catalog metadata is not a transcription or interpretation of the full text. */
export const CURATED_LIBRARY_READINGS: CuratedReading[] = [
  {
    title: 'Suluk Rasul dan Pawukon', author: 'Perpustakaan Nasional RI · metadata katalog', date: 'Digitalisasi katalog 2020',
    type: 'Katalog naskah digital · 26 halaman',
    locator: 'Khastara, ID katalog 1297290 · nomor panggil NB 525',
    url: 'https://khastara.perpusnas.go.id/landing/detail/1297290',
    tradition: 'Jawa · koleksi Khastara', family: 'Primbon / petungan',
    note: 'Katalog mencatat judul “Suluk Rasul dan Pawukon” dan tautan ke PDF digital. Pengelompokan ini mengikuti kata Pawukon pada judul, bukan hasil pemeriksaan isi; aplikasi tidak menafsirkan petungan atau menjadikannya prediksi.',
  },
  {
    title: 'Brahmana Siwa', author: 'Perpustakaan Nasional RI · metadata katalog', date: 'Katalog dibuat 8 Juli 2020',
    type: 'Katalog manuskrip digital · 76 halaman',
    locator: 'Khastara, ID katalog 1292447 · berkas “Brahmana Siwa_001.pdf”',
    url: 'https://khastara.perpusnas.go.id/landing/detail/1292447/1',
    tradition: 'Bali · manuskrip koleksi Perpusnas', family: 'Kitab / teks keagamaan',
    note: 'Katalog menandai koleksi sebagai manuskrip Bali dan menyediakan berkas digital. Judul dipakai sebagai petunjuk subjek sementara; isi, bahasa, penyalin, dan konteks ritual tidak diringkas tanpa telaah naskah.',
  },
  {
    title: 'Serat Asta Brata', author: 'Perpustakaan Nasional RI · metadata katalog', date: 'Katalog dibuat 23 September 2021',
    type: 'Katalog manuskrip Jawa digital · 36 halaman',
    locator: 'Khastara, ID katalog 1400344 · nomor panggil NB 1612',
    url: 'https://khastara.perpusnas.go.id/landing/detail/1400344',
    tradition: 'Jawa · koleksi Khastara', family: 'Serat / manuskrip / sastra',
    note: 'Rekaman katalog mengidentifikasi Serat Asta Brata dan tautan PDF digital, tetapi belum memberi transliterasi atau ringkasan isi. Buka naskah dan metadata lengkap sebelum mengutip atau mengaitkannya dengan konsep kepemimpinan tertentu.',
  },
  {
    title: 'Dewa Ruci', author: 'Perpustakaan Nasional RI · metadata katalog', date: 'Perkiraan masa pada katalog: 1850–1950',
    type: 'Katalog manuskrip Sunda digital · 88 halaman',
    locator: 'Khastara, ID katalog 2613541 · nomor panggil YN 135',
    url: 'https://khastara.perpusnas.go.id/landing/detail/2613541',
    tradition: 'Sunda · manuskrip koleksi Khastara', family: 'Serat / manuskrip / sastra',
    note: 'Katalog mencantumkan subjek manuskrip/kesusastraan Sunda serta berkas digital. Rentang tahun adalah metadata perkiraan katalog, bukan tanggal pasti penulisan; aplikasi belum menyediakan transliterasi atau cuplikan isi.',
  },
  {
    title: 'Poda Ni Rambu Siporhas', author: 'Perpustakaan Nasional RI · metadata katalog', date: 'Tahun tidak teridentifikasi pada katalog',
    type: 'Katalog manuskrip Batak digital · 100 halaman',
    locator: 'Khastara, ID katalog 667176 · nomor panggil VT 174',
    url: 'https://khastara.perpusnas.go.id/landing/detail/667176',
    tradition: 'Batak · manuskrip koleksi Khastara', family: 'Serat / manuskrip / sastra',
    note: 'Katalog menandai naskah sebagai manuskrip Batak, menyebut bahan kertas Eropa, dan menyediakan berkas digital. Genre, komunitas pemilik, isi, serta makna judul tidak dipastikan oleh kartu katalog yang tersedia.',
  },
  {
    title: 'Lontara Bola', author: 'Perpustakaan Nasional RI · metadata katalog', date: 'Katalog menyebut penerbitan digital 2013',
    type: 'Katalog manuskrip/Lontara digital',
    locator: 'Khastara, ID katalog 861164 · nomor panggil VT 129',
    url: 'https://khastara.perpusnas.go.id/landing/detail/861164',
    tradition: 'Bugis · koleksi Lontara Khastara', family: 'Serat / manuskrip / sastra',
    note: 'Rekaman Khastara menautkan berkas digital berjudul Lontara Bola. Tahun 2013 adalah informasi penerbitan katalog digital, bukan otomatis umur naskah; isi tidak diringkas tanpa memeriksa berkasnya.',
  },
  {
    title: 'Hikayat Raja Damsyik', author: 'Perpustakaan Nasional RI · metadata katalog', date: 'Rentang pada katalog: 1280–1824 H (perlu verifikasi)',
    type: 'Katalog hikayat/manuskrip Melayu digital · 222 halaman',
    locator: 'Khastara, ID katalog 274944 · nomor panggil W 260',
    url: 'https://khastara.perpusnas.go.id/landing/detail/274944',
    tradition: 'Melayu · manuskrip koleksi Khastara', family: 'Serat / manuskrip / sastra',
    note: 'Katalog mengelompokkan bahan sebagai manuskrip Melayu/kesusastraan Melayu dan menyediakan PDF flip-book. Rentang Hijriah pada katalog tidak dijelaskan sebagai tanggal penyalinan atau komposisi; jangan menganggapnya pasti tanpa pemeriksaan lebih lanjut.',
  },
]
