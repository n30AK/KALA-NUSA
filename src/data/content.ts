// Jenis bahan ditandai agar konteks dan batas informasi jelas.
export type LabelJenis = 'Tradisi' | 'Sejarah' | 'Riset Akademik' | 'Bukti Empiris' | 'Data Real-time' | 'Simulasi'

export const WISDOM = [
  { teks: 'Waktu yang baik adalah waktu yang disiapkan dengan tenang.', sumber: 'Pepatah Jawa (parafrase umum)', jenis: 'Tradisi' as LabelJenis, konteks: 'Refleksi umum, bukan kutipan naskah tertentu.' },
  { teks: 'Ing ngarsa sung tuladha, ing madya mangun karsa, tut wuri handayani.', sumber: 'Ki Hajar Dewantara', jenis: 'Sejarah' as LabelJenis, konteks: 'Filosofi pendidikan Indonesia.' },
  { teks: 'Sura ing baya, mbok semono kableh jatmiko.', sumber: 'Pepatah Jawa (parafrase umum)', jenis: 'Tradisi' as LabelJenis, konteks: 'Keberanian disertai kehati-hatian.' },
  { teks: 'Alon-alon asal kelakon.', sumber: 'Pepatah Jawa', jenis: 'Tradisi' as LabelJenis, konteks: 'Pelan tapi tercapai.' },
  { teks: 'Tepo seliro, tepo pandulu.', sumber: 'Pepatah Jawa (parafrase umum)', jenis: 'Tradisi' as LabelJenis, konteks: 'Empati dan tenggang rasa.' },
  { teks: 'Bumi pertiwi adalah rumah bersama; menjaganya adalah ibadah sosial.', sumber: 'Parafrase nilai gotong royong Nusantara', jenis: 'Tradisi' as LabelJenis, konteks: 'Refleksi ekologis.' },
]

export const MANUSKRIP = [
  { id: 'mjp-01', judul: 'Pengantar naskah dari Jawa Timur', asal: 'Jawa Timur', era: 'Majapahit', jenis: 'Sejarah' as LabelJenis, ringkasan: 'Pengantar umum; bukan deskripsi satu naskah tertentu.', isi: 'Keterangan ini tidak memuat transkripsi naskah. Untuk membaca naskah tertentu, rujuk edisi atau katalog arsip yang mencantumkan identitas dan lokasi koleksinya.', status: 'Pengantar umum · tanpa transkripsi' },
  { id: 'bugis-01', judul: 'Pengantar tradisi tulis Bugis', asal: 'Sulawesi Selatan', era: 'Bugis', jenis: 'Sejarah' as LabelJenis, ringkasan: 'Pengantar umum tentang tradisi tulis Bugis.', isi: 'Catatan ini bukan transkripsi sureq tertentu. Ragam bahasa, aksara, dan isi naskah perlu dibaca menurut sumber serta komunitas yang terkait.', status: 'Pengantar umum · tanpa transkripsi' },
  { id: 'batak-01', judul: 'Pengantar pustaha Batak', asal: 'Sumatera Utara', era: 'Batak', jenis: 'Sejarah' as LabelJenis, ringkasan: 'Pengantar umum; bukan uraian satu pustaha tertentu.', isi: 'Catatan ini tidak memuat isi atau transkripsi pustaha tertentu. Rujuk katalog dan edisi yang menyebut koleksi, konteks, serta penuturnya.', status: 'Pengantar umum · tanpa transkripsi' },
  { id: 'bali-01', judul: 'Pengantar tradisi lontar Bali', asal: 'Bali', era: 'Bali', jenis: 'Sejarah' as LabelJenis, ringkasan: 'Pengantar umum tentang tradisi lontar Bali.', isi: 'Catatan ini bukan deskripsi atau transkripsi lontar tertentu. Identitas, isi, dan tafsir perlu merujuk pada naskah atau katalog yang jelas.', status: 'Pengantar umum · tanpa transkripsi' },
  { id: 'minang-01', judul: 'Pengantar tambo Minangkabau', asal: 'Sumatera Barat', era: 'Minangkabau', jenis: 'Sejarah' as LabelJenis, ringkasan: 'Pengantar umum tentang tradisi tambo Minangkabau.', isi: 'Catatan ini tidak menyajikan isi tambo tertentu. Versi dan penutur dapat berbeda; rujuk sumber yang mencantumkan edisi serta konteksnya.', status: 'Pengantar umum · tanpa transkripsi' },
  { id: 'jawa-01', judul: 'Pengantar babad Jawa', asal: 'Jawa Tengah', era: 'Mataram', jenis: 'Sejarah' as LabelJenis, ringkasan: 'Pengantar umum tentang tradisi penulisan babad Jawa.', isi: 'Catatan ini bukan isi atau transkripsi babad tertentu. Baca setiap versi dengan memperhatikan edisi, penutur, tujuan, dan konteks sejarahnya.', status: 'Pengantar umum · tanpa transkripsi' },
  ]

export const BERITA_SIMULASI = [
  { judul: 'Contoh kondisi cuaca di Jawa Timur', sumber: 'Data simulasi · bukan prakiraan BMKG', waktu: 'Simulasi', jenis: 'Simulasi' as LabelJenis, isi: 'Contoh ini bukan pengamatan terkini atau informasi keselamatan.' },
  { judul: 'Contoh topik literasi digital', sumber: 'Contoh simulasi · bukan berita', waktu: 'Simulasi', jenis: 'Simulasi' as LabelJenis, isi: 'Contoh editorial; jangan diperlakukan sebagai peristiwa nyata.' },
  { judul: 'Contoh agenda budaya', sumber: 'Contoh simulasi · bukan berita', waktu: 'Simulasi', jenis: 'Simulasi' as LabelJenis, isi: 'Contoh editorial; periksa sumber penyelenggara untuk informasi acara.' },
]

export const CUACA_SIMULASI = [
  { kota: 'Jakarta', suhu: '31°C', kondisi: 'Cerah berawan', kelembapan: '72%', angin: '12 km/jam', peringatan: 'Tidak ada peringatan (simulasi)' },
  { kota: 'Surabaya', suhu: '33°C', kondisi: 'Cerah', kelembapan: '65%', angin: '15 km/jam', peringatan: 'Waspada panas siang (simulasi)' },
  { kota: 'Denpasar', suhu: '29°C', kondisi: 'Hujan ringan', kelembapan: '84%', angin: '10 km/jam', peringatan: 'Tidak ada peringatan (simulasi)' },
  { kota: 'Makassar', suhu: '30°C', kondisi: 'Berawan', kelembapan: '78%', angin: '14 km/jam', peringatan: 'Tidak ada peringatan (simulasi)' },
  { kota: 'Medan', suhu: '28°C', kondisi: 'Hujan sedang', kelembapan: '88%', angin: '8 km/jam', peringatan: 'Waspada hujan lebat (simulasi)' },
  { kota: 'Jayapura', suhu: '27°C', kondisi: 'Cerah berawan', kelembapan: '80%', angin: '11 km/jam', peringatan: 'Tidak ada peringatan (simulasi)' },
]

export const DOA_REFLEKSI = [
  { judul: 'Refleksi Pagi', teks: 'Ya Tuhan, terima kasih atas hari ini. Bimbinglah langkahku dengan bijaksana dan jadikan hariku bermanfaat bagi sesama.' },
  { judul: 'Refleksi Syukur', teks: 'Ya Tuhan, syukur atas nikmat yang Engkau berikan. Jadikan aku hamba yang pandai bersyukur dan berbagi.' },
  { judul: 'Refleksi Tenang', teks: 'Ya Tuhan, tenangkan hatiku, jernihkan pikiranku, dan kuatkan langkahku menghadapi hari ini.' },
]

export const AGENTS = [
  { id: 'orchestrator', nama: 'Orkestrator Kala', peran: 'Mengarahkan pertanyaan ke agen spesialis' },
  { id: 'weton', nama: 'Agen Weton', peran: 'Weton, neptu, pasaran' },
  { id: 'primbon', nama: 'Agen Primbon', peran: 'Tradisi primbon (dilabeli tradisi)' },
  { id: 'naskah', nama: 'Agen Naskah Nusantara', peran: 'Manuskrip & sejarah' },
  { id: 'jodoh', nama: 'Agen Jodoh', peran: 'Kompatibilitas tradisi' },
  { id: 'bisnis', nama: 'Agen Waktu Bisnis', peran: 'Perencanaan tanggal usaha' },
  { id: 'spiritual', nama: 'Agen Refleksi Spiritual', peran: 'Doa & refleksi' },
  { id: 'astronomi', nama: 'Agen Astronomi', peran: 'Langit & kalender langit' },
  { id: 'bmkg', nama: 'Cuaca contoh', peran: 'Data simulasi, bukan prakiraan resmi' },
  { id: 'berita', nama: 'Agen berita', peran: 'Judul dari indeks, perlu dibaca di penerbit' },
  { id: 'riset', nama: 'Agen Riset Akademik', peran: 'Riset & sitasi' },
  { id: 'empiris', nama: 'Agen Evaluasi Empiris', peran: 'Bukti & evaluasi' },
]
