// Konten prototipe — semua dilabeli jenisnya. Teks naskah kuno adalah PLACEHOLDER ORISINAL.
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
  { id: 'mjp-01', judul: 'Lontar Majapahit — Placeholder', asal: 'Jawa Timur', era: 'Majapahit', jenis: 'Tradisi' as LabelJenis, ringkasan: 'Konten placeholder orisinal. Teks asli berlisensi tidak tersedia di prototipe ini.', isi: 'Ini adalah teks placeholder yang ditulis khusus untuk prototipe KALA NUSA. Bukan kutipan naskah asli. Di produksi, ganti dengan transkripsi berlisensi dan sitasi arsip.', status: 'Placeholder orisinal' },
  { id: 'bugis-01', judul: 'Sureq Bugis — Placeholder', asal: 'Sulawesi Selatan', era: 'Bugis', jenis: 'Tradisi' as LabelJenis, ringkasan: 'Placeholder orisinal tentang tradisi tulis Bugis.', isi: 'Placeholder orisinal. Tradisi sureq Bugis dikenal sebagai aksara daerah Sulawesi Selatan. Prototipe ini tidak mengklaim transkripsi asli.', status: 'Placeholder orisinal' },
  { id: 'batak-01', judul: 'Pustaha Batak — Placeholder', asal: 'Sumatera Utara', era: 'Batak', jenis: 'Tradisi' as LabelJenis, ringkasan: 'Placeholder orisinal tentang pustaha.', isi: 'Placeholder orisinal. Pustaha adalah naskah Batak pada bahan kulit kayu. Prototipe ini tidak mengklaim isi asli.', status: 'Placeholder orisinal' },
  { id: 'bali-01', judul: 'Lontar Bali — Placeholder', asal: 'Bali', era: 'Bali', jenis: 'Tradisi' as LabelJenis, ringkasan: 'Placeholder orisinal tentang lontar Bali.', isi: 'Placeholder orisinal. Lontar Bali ditulis pada daun lontar. Prototipe ini tidak mengklaim transkripsi asli.', status: 'Placeholder orisinal' },
  { id: 'minang-01', judul: 'Tambo Minangkabau — Placeholder', asal: 'Sumatera Barat', era: 'Minangkabau', jenis: 'Sejarah' as LabelJenis, ringkasan: 'Placeholder orisinal tentang tambo.', isi: 'Placeholder orisinal. Tambo adalah catatan sejarah Minangkabau. Prototipe ini tidak mengklaim isi asli.', status: 'Placeholder orisinal' },
  { id: 'jawa-01', judul: 'Babad Jawa — Placeholder', asal: 'Jawa Tengah', era: 'Mataram', jenis: 'Sejarah' as LabelJenis, ringkasan: 'Placeholder orisinal tentang babad.', isi: 'Placeholder orisinal. Babad adalah kronik Jawa. Prototipe ini tidak mengklaim isi asli.', status: 'Placeholder orisinal' },
]

export const BERITA_SIMULASI = [
  { judul: 'Prototipe: Cuaca cerah di Jawa Timur (SIMULASI)', sumber: 'Simulasi BMKG — bukan data live', waktu: 'Simulasi', jenis: 'Simulasi' as LabelJenis, isi: 'Data ini simulasi untuk prototipe. Di produksi, hubungkan ke API BMKG resmi.' },
  { judul: 'Prototipe: Literasi digital Nusantara naik (SIMULASI)', sumber: 'Simulasi redaksi — bukan berita terverifikasi', waktu: 'Simulasi', jenis: 'Simulasi' as LabelJenis, isi: 'Bukan berita terverifikasi. Jangan dikutip sebagai fakta.' },
  { judul: 'Prototipe: Festival budaya 2027 (SIMULASI)', sumber: 'Simulasi redaksi — bukan berita terverifikasi', waktu: 'Simulasi', jenis: 'Simulasi' as LabelJenis, isi: 'Bukan berita terverifikasi. Jangan dikutip sebagai fakta.' },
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
  { id: 'bmkg', nama: 'Agen Cuaca BMKG', peran: 'Cuaca (simulasi)' },
  { id: 'berita', nama: 'Agen Berita & Geopolitik', peran: 'Berita terverifikasi' },
  { id: 'riset', nama: 'Agen Riset Akademik', peran: 'Riset & sitasi' },
  { id: 'empiris', nama: 'Agen Evaluasi Empiris', peran: 'Bukti & evaluasi' },
]
