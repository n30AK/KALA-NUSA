export interface LiteracyGuide {
  historicalContext: string
  historicalSignals: string[]
  currentComparison: string[]
  preventionActions: string[]
  calendarContext: string
  audioReflection: string
  closingReflection?: string
  reflectionAction?: string
}

export interface CrossGenerationLiteracy {
  id: string
  title: string
  category: string
  lenses: string[]
  question: string
  materialNeeded: string[]
  testPlan: string[]
  guardrail: string
  literacyGuide: LiteracyGuide
}

interface DomainSpec {
  id: string
  name: string
  context: string
  historicalSignals: string[]
  presentSignals: string[]
  actions: string[]
  calendar: string
  topics: string[]
  closingReflection?: string
  reflectionAction?: string
}

const domains: DomainSpec[] = [
  {
    id: 'seasonal-knowledge', name: 'Musim, pranata mangsa, dan perubahan iklim',
    context: 'catatan musim lokal, pranata mangsa/kolomongso, dan pengamatan cuaca dalam wilayah tertentu',
    historicalSignals: ['catatan hujan dan kemarau bertanggal', 'perubahan angin, awan, suhu, atau debit yang benar-benar tercatat', 'istilah musim dan penanda alam menurut sumber/komunitas tertentu'],
    presentSignals: ['catatan stasiun cuaca dan hujan dengan waktu serta lokasi', 'pergeseran awal/akhir musim pada deret data multi-tahun', 'pengamatan warga yang mencantumkan metode dan ketidakpastian'],
    actions: ['buat jurnal cuaca lokal dan bandingkan dengan buletin BMKG', 'rencanakan air, tanaman, dan kegiatan dengan skenario alternatif', 'bagikan perubahan yang terukur kepada kelompok tani/komunitas'],
    calendar: 'Catat tanggal Masehi, sumber tanggal Hijriah/Jawa, lokasi, dan istilah mangsa menurut sumber lokal. Kolomongso/pranata mangsa tidak boleh dipukulratakan; data 2027 pada PDF dan konversi weton tidak membuktikan sebab cuaca.',
    topics: ['awal musim hujan', 'akhir musim hujan', 'panjang musim kemarau', 'jeda hujan di tengah musim', 'perubahan pola angin', 'indikator tumbuhan berbunga', 'perilaku satwa musiman', 'waktu tanam padi', 'kalender tanam lintas generasi', 'perubahan istilah musim lokal'],
  },
  {
    id: 'floods-rivers', name: 'Banjir, sungai, dan drainase',
    context: 'riwayat luapan sungai, genangan, perubahan daerah aliran, dan paparan permukiman',
    historicalSignals: ['tanggal, lokasi, tinggi/luas genangan jika tercatat', 'kerusakan, korban, dan sumber berita/arsip yang dapat diperiksa', 'perubahan sungai, tanggul, saluran, atau penggunaan lahan yang terdokumentasi'],
    presentSignals: ['curah hujan dan tinggi muka air bertimestamp dari sumber resmi', 'genangan teramati beserta lokasi dan metode ukur', 'status peringatan resmi dan peta paparan yang berlaku'],
    actions: ['kenali rute evakuasi dan titik aman bersama keluarga', 'jangan melintasi arus banjir; ikuti BPBD dan layanan darurat setempat', 'jaga saluran tanpa membuang sampah dan dukung pemetaan warga'],
    calendar: 'Gunakan tanggal kejadian dari arsip dengan rentang ketidakpastian, lalu hitung hari/pasaran hanya sebagai metadata kalender. Musim hujan perlu data klimatologi wilayah; weton atau mangsa bukan indikator tinggi air atau ramalan banjir.',
    topics: ['luapan sungai', 'banjir bandang', 'genangan perkotaan', 'banjir rob pesisir', 'jebol tanggul', 'perubahan alur sungai', 'sedimentasi sungai', 'fungsi daerah resapan', 'kesiapsiagaan keluarga', 'pemulihan setelah banjir'],
  },
  {
    id: 'drought-water', name: 'Kekeringan dan ketahanan air',
    context: 'catatan kekurangan hujan, sumber air, pertanian, dan akses air bersih pada tempat dan periode spesifik',
    historicalSignals: ['catatan sumur/mata air/sungai yang memiliki lokasi dan tanggal', 'gagal panen atau pembatasan air dengan sumber dan definisi jelas', 'praktik pembagian air yang dicatat beserta konteks sosialnya'],
    presentSignals: ['curah hujan, debit, muka air tanah, dan status layanan air terukur', 'peta wilayah terdampak dan pengumuman instansi terkait', 'laporan masyarakat dengan periode, cakupan, dan metode'],
    actions: ['hemat air secara aman dan periksa kualitas sebelum dikonsumsi', 'siapkan pilihan sumber air dan dukung perlindungan daerah resapan', 'koordinasikan bantuan melalui pemerintah/desa dan layanan resmi'],
    calendar: 'Bandingkan musim hanya dengan deret data lokal dan definisi kekeringan yang dinyatakan. Hari Jawa/Hijriah dapat dicatat untuk kronologi; tidak membuktikan kapan kekeringan akan datang.',
    topics: ['sumur mengering', 'debit mata air', 'debit sungai pada kemarau', 'kekeringan pertanian', 'akses air bersih', 'kualitas air saat kemarau', 'pembagian air tradisional', 'konflik akses air', 'konservasi daerah tangkapan', 'ketahanan air rumah tangga'],
  },
  {
    id: 'earthquakes', name: 'Gempa bumi dan kesiapsiagaan',
    context: 'catatan gempa, kerusakan bangunan, pengalaman komunitas, dan kesiapsiagaan di wilayah rawan',
    historicalSignals: ['tanggal/lokasi/perkiraan magnitudo dari katalog atau arsip yang disebutkan', 'kerusakan dengan jenis bangunan dan dokumentasi yang dapat dilacak', 'kesaksian lisan ditandai sebagai kesaksian, bukan ukuran instrumental'],
    presentSignals: ['katalog BMKG/USGS atau sumber berwenang dengan waktu pembaruan', 'guncangan yang dirasakan dibedakan dari magnitudo dan lokasi sumber', 'kondisi bangunan, jalur keluar, dan kesiapan rumah yang diamati langsung'],
    actions: ['amankan benda berat dan kenali tempat berlindung/keluar', 'latih langkah lindungi kepala, berlindung, bertahan, lalu evakuasi sesuai panduan', 'setelah guncangan ikuti informasi BMKG/BPBD dan jauhi bangunan rusak'],
    calendar: 'Tanggal katalog dan zona waktu harus konsisten. Weton, neptu, gerhana, atau pranata mangsa tidak memprediksi gempa; gunakan katalog seismik dan panduan resmi untuk risiko.',
    topics: ['riwayat gempa lokal', 'kerusakan rumah tradisional', 'kerusakan bangunan modern', 'pengalaman gempa dalam cerita lisan', 'kesiapan tas darurat', 'jalur evakuasi keluarga', 'perbedaan magnitudo dan intensitas', 'gempa susulan dan komunikasi risiko', 'pemulihan komunitas', 'akses evakuasi bagi kelompok rentan'],
  },
  {
    id: 'volcanoes', name: 'Gunung api dan masyarakat',
    context: 'riwayat aktivitas gunung api, dampak pada permukiman, dan praktik kesiapsiagaan yang sesuai zona risiko',
    historicalSignals: ['catatan letusan dengan sumber, penanggalan, lokasi, dan istilah yang dipakai', 'endapan/artefak yang dirujuk pada kajian geologi atau arkeologi', 'dampak pada mata pencaharian dan perpindahan yang punya atribusi'],
    presentSignals: ['status dan parameter resmi PVMBG pada waktu tertentu', 'peta kawasan rawan bencana yang berlaku', 'perubahan perilaku alam hanya dilaporkan, tidak ditafsirkan sebagai prediksi'],
    actions: ['ketahui zona, rute, dan tempat evakuasi resmi', 'siapkan masker/kebutuhan khusus sesuai arahan instansi', 'jangan mendekati zona bahaya dan ikuti PVMBG/BPBD'],
    calendar: 'Catatan letusan dapat memiliki rentang tanggal dan kalender berbeda; simpan bentuk asli dan konversi beserta sumbernya. Weton atau tanda langit tidak menggantikan pemantauan PVMBG.',
    topics: ['kronologi letusan terdokumentasi', 'awan panas dan dampak', 'abu vulkanik dan kesehatan', 'lahar hujan', 'perpindahan penduduk', 'pertanian di tanah vulkanik', 'arsip lokal tentang letusan', 'peta dan perubahan zona bahaya', 'kesiapsiagaan sekolah', 'pemulihan mata pencaharian'],
  },
  {
    id: 'tsunami-coast', name: 'Tsunami, pesisir, dan laut',
    context: 'ingatan tsunami, dinamika garis pantai, risiko pesisir, dan kesiapsiagaan komunitas pantai',
    historicalSignals: ['sumber sejarah/arkeologi dengan lokasi, periode, dan batas penanggalan', 'kesaksian warga yang dicatat dengan izin dan atribusi', 'bukti perubahan garis pantai atau endapan menurut kajian ahli'],
    presentSignals: ['peringatan BMKG dan kondisi resmi pada waktu terbit', 'jalur evakuasi dan waktu tempuh yang diuji di lapangan', 'peta elevasi/paparan dengan skala dan tanggal data'],
    actions: ['bila merasakan gempa kuat/lama di pesisir, segera menuju tempat tinggi tanpa menunggu konten viral', 'hafalkan rute dan titik kumpul serta bantu orang yang memerlukan dukungan', 'ikuti peringatan resmi; jangan kembali sebelum dinyatakan aman'],
    calendar: 'Simpan waktu kejadian dengan zona waktu dan perbedaan kalender sumber. Pasang surut/astronomi membutuhkan tabel dan lokasi; tidak ada perhitungan weton yang menjadi sistem peringatan tsunami.',
    topics: ['catatan gelombang besar historis', 'jejak tsunami pada situs pesisir', 'perubahan garis pantai', 'abrasi dan akresi', 'jalur evakuasi tsunami', 'waktu tempuh menuju tempat tinggi', 'kearifan navigasi dan keselamatan laut', 'mangrove dan perlindungan pesisir', 'komunikasi peringatan untuk wisatawan', 'pemulihan kampung pesisir'],
  },
  {
    id: 'landslides', name: 'Longsor dan kestabilan lereng',
    context: 'catatan longsor, hujan, geologi, penggunaan lahan, dan paparan permukiman pada lereng',
    historicalSignals: ['lokasi dan tanggal kejadian beserta sumber arsip', 'curah hujan dan kondisi lereng bila datanya tersedia', 'perubahan tutupan lahan, jalan, atau drainase dengan bukti bertanggal'],
    presentSignals: ['hujan terukur dan prakiraan resmi dengan waktu terbit', 'retakan/pergerakan hanya dicatat oleh pengamat dan dilaporkan ke pihak berwenang', 'peta geologi dan zona kerentanan dengan skala serta batasan'],
    actions: ['jauhi lereng/retakan dan laporkan tanda bahaya ke aparat setempat', 'jangan menggali atau mengalirkan air ke lereng tanpa kajian', 'ikuti arahan evakuasi BPBD dan jangan menunda demi dokumentasi'],
    calendar: 'Hubungkan peristiwa ke data hujan harian/musiman pada lokasi yang sama. Penanggalan kalender tradisional bisa menjadi metadata sejarah tetapi bukan ambang teknis longsor.',
    topics: ['longsor setelah hujan', 'retakan tanah terdokumentasi', 'perubahan tutupan lereng', 'pemotongan lereng untuk jalan', 'drainase dan rembesan', 'rumah pada zona lereng', 'peringatan berbasis hujan', 'pemetaan partisipatif lereng', 'evakuasi saat hujan panjang', 'pemulihan lahan pascalongsor'],
  },
  {
    id: 'fire-haze', name: 'Kebakaran hutan/lahan dan asap',
    context: 'sejarah kebakaran vegetasi, pembukaan lahan, kualitas udara, dan dampak kesehatan',
    historicalSignals: ['tahun, lokasi, luasan, dan definisi kebakaran yang dipakai sumber', 'praktik pengelolaan lahan yang terdokumentasi tanpa menggeneralisasi komunitas', 'kesaksian kesehatan dan ekonomi dengan atribusi serta izin'],
    presentSignals: ['titik panas dan kualitas udara dari instansi dengan cap waktu dan metode', 'status kebakaran dan penutupan sekolah/layanan yang diumumkan resmi', 'laporan asap lokal yang dibedakan dari konfirmasi hotspot satelit'],
    actions: ['hindari membakar lahan dan laporkan api melalui jalur resmi', 'kurangi paparan asap mengikuti arahan kesehatan dan lindungi kelompok rentan', 'dukung praktik pengelolaan lahan tanpa api yang sesuai konteks dan sumber daya'],
    calendar: 'Analisis musim rawan perlu data hujan, kelembapan, angin, dan tutupan lahan lintas tahun. Weton atau gejala tradisional bukan prediksi titik api.',
    topics: ['kebakaran lahan gambut', 'kebakaran hutan pegunungan', 'asap lintas wilayah', 'praktik pembukaan lahan', 'kualitas udara dan kesehatan', 'titik panas versus api terkonfirmasi', 'pemulihan gambut', 'perubahan risiko akibat tata guna lahan', 'perlindungan sekolah saat asap', 'pengetahuan pemadaman komunitas'],
  },
  {
    id: 'ecosystems', name: 'Hutan, pesisir, dan keanekaragaman hayati',
    context: 'perubahan ekosistem, spesies, pemanfaatan tradisional, dan konservasi berbasis bukti serta persetujuan komunitas',
    historicalSignals: ['catatan spesies/tempat dengan nama lokal dan ilmiah bila diketahui', 'arsip/cerita lisan berizin tentang perubahan dan cara pemanfaatan', 'bukti koleksi atau kajian ekologi dengan metadata lokasi/waktu'],
    presentSignals: ['survei biodiversitas dengan metode dan upaya sampling', 'perubahan tutupan habitat dari citra bertanggal', 'pengamatan warga yang tidak membuka lokasi spesies sensitif'],
    actions: ['jaga habitat dan jangan mengambil satwa/tumbuhan dilindungi', 'minta persetujuan komunitas sebelum mendokumentasikan pengetahuan lokal', 'laporkan perdagangan satwa liar ke otoritas dan dukung pemantauan habitat'],
    calendar: 'Musim berbunga/berbuah dan pengetahuan lokal perlu dibatasi pada spesies serta wilayah yang dinyatakan. Jangan membagikan koordinat spesies terancam; kalender tradisi bukan bukti tren populasi.',
    topics: ['perubahan hutan adat', 'kondisi mangrove', 'terumbu karang', 'spesies invasif', 'perubahan musim berbunga', 'perubahan jalur satwa', 'pengetahuan tumbuhan obat', 'praktik panen lestari', 'konflik satwa-manusia', 'pemulihan ekosistem lokal'],
  },
  {
    id: 'food-agriculture', name: 'Pertanian, pangan, dan ketahanan komunitas',
    context: 'sejarah tanam/panen, varietas lokal, praktik pangan, serta paparan petani pada cuaca dan pasar',
    historicalSignals: ['jenis tanaman, lokasi, dan sumber praktik tanam yang dapat ditelusuri', 'catatan hasil panen dengan satuan, luas, dan tahun', 'tradisi pangan yang dicatat dengan izin komunitas dan variasi lokal'],
    presentSignals: ['catatan tanam/panen dan cuaca yang konsisten lintas musim', 'informasi OPT dari penyuluh/instansi dan hasil inspeksi terverifikasi', 'harga/pasokan dengan sumber, tanggal, dan satuan'],
    actions: ['gunakan informasi penyuluh dan uji praktik pada skala aman', 'jaga varietas lokal dengan izin dan tata kelola komunitas', 'susun rencana pangan rumah tangga dan jejaring bantuan saat gagal panen'],
    calendar: 'Bandingkan tanggal tanam dengan data hujan dan kalender lokal yang bersumber; dino kolomongso harus mengikuti definisi wilayah/naskah tertentu. Weton bukan bukti sebab hasil panen.',
    topics: ['waktu tanam padi', 'varietas lokal tahan cekaman', 'hama dan penyakit tanaman', 'pola panen dan lumbung pangan', 'perubahan hasil panen', 'kebun campuran', 'pengetahuan pengolahan pangan', 'perubahan menu akibat krisis', 'akses benih lokal', 'solidaritas pangan antargenerasi'],
  },
  {
    id: 'astronomy-calendar', name: 'Astronomi, waktu, dan kalender',
    context: 'pengamatan langit, kalender sipil/agama/lokal, dan sejarah cara masyarakat menandai waktu',
    historicalSignals: ['naskah/tabel/artefak dengan edisi, bahasa, halaman, dan riwayat penyalinan', 'catatan pengamatan astronomi yang membedakan fenomena dari tafsir', 'sumber lokal yang menjelaskan penggunaan kalender dan konteksnya'],
    presentSignals: ['efemeris atau data observatorium dengan metode dan timestamp', 'pengamatan langit yang mencatat lokasi, cuaca, dan alat', 'koreksi kalender resmi beserta versi dan otoritas penerbit'],
    actions: ['lindungi arsip dan dokumentasikan cara hitung bersama pemilik pengetahuan', 'gunakan alat keselamatan untuk observasi Matahari dan panduan observatorium', 'ajarkan perbedaan pengamatan astronomi, kalender, dan tafsir budaya'],
    calendar: 'Simpan tanggal sumber asli, kalender konversi, zona waktu, metode, serta ketidakpastian. Weton/pasaran adalah siklus tradisi; Hijriah/kalender Jawa perlu sumber atau algoritme yang disebut; jangan menyamakan sinkronisasi kalender dengan ramalan kejadian.',
    topics: ['catatan gerhana dalam naskah', 'penentuan awal bulan', 'perbedaan kalender Hijriah lokal', 'pasaran dan siklus pekan Jawa', 'dino kolomongso menurut wilayah', 'penanda musim dari rasi bintang', 'komet dan catatan observasi', 'kalender pelayaran', 'perubahan zona waktu dan tanggal', 'cara merawat arsip astronomi'],
  },
  {
    id: 'health-community', name: 'Kesehatan masyarakat dan lingkungan',
    context: 'riwayat kesehatan komunitas, lingkungan, pengetahuan perawatan, dan layanan kesehatan pada konteks yang spesifik',
    historicalSignals: ['dokumen kesehatan dengan periode, definisi, dan asal arsip', 'tradisi perawatan dicatat oleh komunitas tanpa klaim khasiat yang belum diuji', 'catatan dampak lingkungan dengan metode dan denominator yang jelas'],
    presentSignals: ['data kesehatan agregat dari instansi berwenang dengan tanggal', 'paparan panas/asap/air yang terukur dan lokasi yang aman privasinya', 'laporan klinis individual hanya dengan persetujuan dan proteksi data'],
    actions: ['ikuti tenaga kesehatan dan sumber kesehatan resmi', 'lakukan pencegahan dasar yang direkomendasikan untuk konteksnya', 'jangan menunda pertolongan medis demi tafsir kalender atau ritual'],
    calendar: 'Tanggal kejadian kesehatan perlu privasi, zona waktu, dan definisi kasus. Weton, fase bulan, musik, atau energi positif tidak boleh dijadikan penyebab/terapi tanpa bukti klinis.',
    topics: ['gelombang penyakit dalam arsip', 'sanitasi dan penyakit lingkungan', 'dampak panas pada pekerja', 'paparan asap pada anak/lansia', 'akses air bersih dan kesehatan', 'pengetahuan jamu dan batas klaim', 'kesehatan mental setelah bencana', 'kesiapan layanan kesehatan desa', 'perlindungan data kesehatan keluarga', 'komunikasi kesehatan lintas generasi'],
  },
  {
    id: 'migration-settlement', name: 'Migrasi, permukiman, dan demografi',
    context: 'perpindahan penduduk, pembentukan permukiman, perubahan mata pencaharian, dan ingatan keluarga/komunitas',
    historicalSignals: ['sensus/arsip peta dengan tanggal, wilayah, definisi, dan keterbatasan', 'sejarah lisan dengan persetujuan dan identitas yang dapat disamarkan', 'bukti arkeologi/administratif dibedakan dari silsilah yang belum terverifikasi'],
    presentSignals: ['data penduduk agregat resmi dan tahun publikasi', 'perubahan permukiman dari peta/citra bertanggal', 'alasan migrasi ditulis sebagai pengalaman responden, bukan generalisasi kelompok'],
    actions: ['simpan sejarah keluarga sesuai izin dan hak privasi', 'dukung akses layanan pendatang dan warga lama secara adil', 'buat rencana evakuasi yang mempertimbangkan mobilitas dan aksesibilitas'],
    calendar: 'Tanggal migrasi lintas kalender dicatat dengan rentang dan sumber; hitungan generasi harus menyatakan asumsi. Weton tidak memverifikasi silsilah atau alasan perpindahan.',
    topics: ['asal-usul permukiman', 'migrasi akibat bencana', 'perpindahan untuk pekerjaan', 'urbanisasi lintas generasi', 'perubahan nama tempat', 'sejarah kampung dan peta lama', 'perubahan mata pencaharian', 'silsilah dan verifikasi arsip', 'integrasi komunitas pendatang', 'perlindungan kisah keluarga'],
  },
  {
    id: 'governance-infrastructure', name: 'Tata kelola, infrastruktur, dan keselamatan publik',
    context: 'keputusan publik, infrastruktur, distribusi risiko, dan cara komunitas mengawasi perubahan dari masa ke masa',
    historicalSignals: ['dokumen kebijakan/arsip yang memiliki penerbit, tanggal, dan halaman', 'pembangunan/perubahan infrastruktur ditautkan ke peta atau catatan proyek', 'kesaksian warga dipisahkan dari keputusan resmi dan evaluasi teknis'],
    presentSignals: ['status proyek dan standar teknis dari instansi yang bertanggung jawab', 'inspeksi atau pengaduan dengan waktu, lokasi, dan tindak lanjut', 'peta layanan publik dan kelompok yang belum terjangkau'],
    actions: ['laporkan bahaya ke kanal resmi dan simpan nomor rujukan', 'ikut musyawarah berbasis informasi yang dapat diakses', 'minta audit/penjelasan publik tanpa menyebarkan data pribadi'],
    calendar: 'Garis waktu keputusan memerlukan tanggal dokumen, tanggal pelaksanaan, dan versi. Penanggalan tradisional boleh dicatat dalam sejarah sosial tetapi tidak mengganti audit teknik.',
    topics: ['sejarah tanggul dan kanal', 'perubahan tata ruang', 'jembatan dan akses evakuasi', 'kualitas rumah dan standar bangunan', 'peta layanan air', 'perawatan infrastruktur desa', 'akses informasi peringatan', 'keputusan relokasi', 'partisipasi warga dalam mitigasi', 'transparansi bantuan pascabencana'],
  },
  {
    id: 'conflict-cooperation', name: 'Konflik, gotong royong, dan kohesi sosial',
    context: 'perubahan hubungan sosial, resolusi konflik, solidaritas, dan keselamatan komunitas dalam sejarah dan masa kini',
    historicalSignals: ['arsip dari lebih dari satu perspektif dengan konteks penulis dan bias', 'kesaksian yang dibagikan secara sukarela dan aman', 'praktik gotong royong dijelaskan menurut waktu/tempat, bukan sebagai sifat universal'],
    presentSignals: ['indikator layanan, akses, atau keluhan yang tidak mengidentifikasi individu', 'catatan mediasi dan tindak lanjut dengan persetujuan pihak', 'informasi keselamatan yang diverifikasi sebelum dibagikan'],
    actions: ['dengarkan dan mediasi melalui fasilitator terpercaya', 'hindari menyebarkan rumor, ujaran kebencian, atau identitas korban', 'buat jaringan bantuan yang inklusif dan menghormati persetujuan'],
    calendar: 'Garis waktu konflik perlu memisahkan waktu kejadian, waktu penuturan, dan publikasi. Neptu atau perhitungan hari tidak menjelaskan penyebab konflik atau menilai kelompok.',
    topics: ['gotong royong setelah bencana', 'sistem lumbung dan bantuan', 'resolusi konflik sumber daya', 'perubahan hubungan antarkampung', 'migrasi dan kohesi sosial', 'peran perempuan dalam kesiapsiagaan', 'pengetahuan difabel dalam evakuasi', 'arsip konflik dan banyak perspektif', 'rumor dan komunikasi krisis', 'warisan perdamaian untuk generasi muda'],
  },
  {
    id: 'technology-media', name: 'Teknologi, media, dan literasi informasi',
    context: 'perubahan teknologi komunikasi, transmisi cerita, arsip digital, dan penyebaran informasi risiko',
    historicalSignals: ['media/rekaman dengan pencipta, tanggal, versi, dan hak penggunaan', 'perbedaan sumber sezaman dengan cerita yang ditulis kemudian', 'arsip yang menyertakan konteks dan perubahan format'],
    presentSignals: ['pesan resmi dengan alamat kanal dan waktu penerbitan', 'gambar/video diperiksa konteks dan tanggal tanpa menganggap metadata selalu benar', 'klaim viral dibandingkan dengan sumber primer/otoritas'],
    actions: ['tunda membagikan informasi yang belum diverifikasi', 'gunakan kanal resmi untuk peringatan dan koreksi dengan sopan', 'minta izin sebelum mengunggah suara, foto, atau pengetahuan komunitas'],
    calendar: 'Metadata waktu digital dapat berbeda karena zona waktu, edit, atau unggah ulang. Tanggal weton dari tanggal posting bukan bukti waktu kejadian atau makna ramalan.',
    topics: ['perubahan dari kentongan ke pesan digital', 'arsip foto bencana', 'verifikasi video kejadian', 'hoaks ramalan dan bencana', 'penyimpanan rekaman tradisi lisan', 'hak cipta arsip keluarga', 'kesenjangan akses peringatan', 'terjemahan istilah lokal di media', 'koreksi informasi keliru', 'warisan data untuk generasi mendatang'],
  },
  {
    id: 'living-culture', name: 'Budaya hidup, bahasa, dan hak komunitas',
    context: 'praktik budaya yang beragam, diwariskan dan berubah menurut komunitas, wilayah, generasi, serta hubungan kuasa',
    historicalSignals: ['arsip, artefak, rekaman atau naskah dengan asal, tanggal, pemilik, izin dan konteks', 'sejarah lisan dari penutur yang memberi persetujuan dan dapat menarik persetujuan', 'perbedaan tafsir di dalam komunitas, bukan satu suara yang dianggap mewakili semua'],
    presentSignals: ['kegiatan budaya yang didokumentasikan dengan izin dan atribusi', 'kebijakan pelestarian, pendidikan dan pemanfaatan yang berlaku beserta tanggalnya', 'pandangan pemilik pengetahuan, pelaku budaya, peneliti dan pihak terdampak dipisahkan dengan jelas'],
    actions: ['minta izin sebelum merekam, mengutip, memodifikasi atau mengomersialkan pengetahuan komunitas', 'cantumkan penutur, konteks, bahasa, hak dan batas penggunaan', 'dukung ruang pewarisan bahasa dan praktik yang dipilih komunitas sendiri'],
    calendar: 'Tanggal festival, ritual atau penuturan dicatat menurut kalender yang dipakai komunitas dan zona waktu. Kalender aplikasi tidak menetapkan tanggal sakral, kepemilikan budaya, atau makna tradisi.',
    topics: ['bahasa ibu dan pewarisan pengetahuan', 'hak komunitas atas warisan budaya', 'ritual dan makna menurut pemilik tradisi', 'seni dan kerajinan dalam perubahan mata pencaharian', 'pelestarian situs dan pariwisata bertanggung jawab', 'representasi budaya dalam media', 'persetujuan penggunaan pengetahuan lokal', 'dokumentasi bahasa yang terancam', 'perjumpaan budaya dan perubahan identitas', 'pewarisan budaya lintas generasi'],
    closingReflection: 'Budaya tetap hidup ketika dipelajari dengan rendah hati, dirawat bersama, dan diwariskan dengan izin serta konteks.',
    reflectionAction: 'Dengarkan satu cerita atau praktik budaya dari penuturnya; catat konteks dan tanyakan bagaimana pengetahuan itu boleh dibagikan.',
  },
  {
    id: 'civic-politics', name: 'Kesadaran politik dan kewargaan',
    context: 'cara warga memahami lembaga, kebijakan, hak, partisipasi dan perbedaan pendapat tanpa berpihak pada kandidat atau partai',
    historicalSignals: ['naskah hukum, keputusan, risalah dan arsip resmi dengan nomor, tanggal, versi dan penerbit', 'laporan sejarah dari perspektif beragam beserta konteks, kepentingan dan keterbatasannya', 'klaim tentang kelompok atau tokoh ditopang dokumen primer dan atribusi yang dapat diperiksa'],
    presentSignals: ['peraturan dan keputusan pada portal resmi dengan status berlaku/perubahan yang jelas', 'data pemilu/kebijakan dipisahkan dari opini, proyeksi dan materi kampanye', 'pernyataan lebih dari satu pihak terdampak dan tanggapan institusi terkait'],
    actions: ['periksa dokumen primer dan tanggal berlakunya sebelum membagikan klaim politik', 'dengarkan argumen berbeda tanpa menyebarkan ujaran kebencian atau data pribadi', 'gunakan jalur partisipasi warga yang sah dan sumber resmi untuk informasi pemilu'],
    calendar: 'Garis waktu politik menyebut tanggal dokumen, tanggal keputusan dan tanggal pelaksanaan secara terpisah. Hari baik, weton atau ramalan tidak digunakan untuk menilai kandidat, hasil pemilu atau legitimasi kebijakan.',
    topics: ['sejarah partisipasi warga dalam kebijakan publik', 'pemilu dan literasi informasi politik', 'perubahan kebijakan dan dampak lintas generasi', 'anggaran publik dan transparansi', 'musyawarah dan perbedaan pendapat', 'hak sipil dan partisipasi warga', 'representasi kelompok dalam lembaga publik', 'perubahan konstitusi dan lembaga negara', 'polarisasi dan klaim politik viral', 'tanggung jawab warga dalam ruang digital'],
    closingReflection: 'Kesadaran politik tumbuh saat kita memeriksa informasi, menghormati hak sesama, dan ikut menjaga ruang bersama.',
    reflectionAction: 'Sebelum meneruskan satu klaim politik, cari dokumen atau pernyataan primer, tanggalnya, dan konteks pihak yang menyampaikan.',
  },
  {
    id: 'social-care', name: 'Relasi sosial, kepedulian, dan martabat manusia',
    context: 'pengalaman hidup sehari-hari, hubungan antarmanusia, akses yang adil dan perubahan dukungan sosial lintas generasi',
    historicalSignals: ['surat, arsip layanan dan kesaksian yang menyebut waktu/tempat serta izin penggunaan', 'istilah historis tentang kelompok sosial dijelaskan dalam konteks zamannya, bukan dipakai sebagai label masa kini', 'pengalaman individu tidak digeneralisasi menjadi sifat seluruh komunitas'],
    presentSignals: ['data sosial agregat dengan definisi, populasi, cakupan dan tahun yang terang', 'suara kelompok terdampak dihimpun secara aman, sukarela dan tidak merendahkan', 'perbedaan akses layanan, pengasuhan dan partisipasi ditelaah dengan konteks lokal'],
    actions: ['dengarkan tanpa menghakimi dan tanyakan bentuk dukungan yang diinginkan', 'jaga privasi serta martabat orang dalam cerita, foto atau catatan', 'bangun kegiatan bersama yang dapat diakses kelompok berbeda dan evaluasi dampaknya'],
    calendar: 'Tanggal kisah keluarga atau pengalaman sosial dicatat dengan izin, zona waktu dan tingkat kepastian. Weton atau kategori generasi tidak menentukan watak, nilai atau masa depan seseorang.',
    topics: ['kepercayaan dan solidaritas dalam komunitas', 'hubungan dan dialog antargenerasi', 'kerja perawatan dan pembagian tanggung jawab', 'kesepian dan ruang kebersamaan', 'aksesibilitas bagi penyandang disabilitas', 'kesetaraan dan pengalaman hidup yang beragam', 'peran pendatang dan warga lama', 'dukungan sosial saat perubahan ekonomi', 'ruang publik yang aman dan inklusif', 'martabat manusia dalam cerita dan pemberitaan'],
    closingReflection: 'Kesadaran sosial bermula ketika kita melihat orang lain sebagai manusia utuh, bukan sekadar angka atau label.',
    reflectionAction: 'Hubungi seseorang atau kelompok di sekitar dengan sikap mendengar; hormati batas, privasi, dan kebutuhan yang mereka sampaikan.',
  },
  {
    id: 'community-security', name: 'Keamanan komunitas, hak, dan ruang digital',
    context: 'rasa aman, hak asasi, keselamatan bersama, perlindungan data dan penanganan konflik tanpa menyalahkan korban',
    historicalSignals: ['arsip hukum, laporan peristiwa dan kesaksian korban dengan provenance serta perlindungan identitas', 'laporan dari lebih dari satu perspektif disandingkan tanpa menyetarakan mutu bukti secara palsu', 'konteks kekuasaan dan risiko bagi narasumber dicatat sebelum mengutip atau mempublikasikan'],
    presentSignals: ['informasi keselamatan dan prosedur diperiksa ke lembaga/layanan berwenang yang relevan', 'laporan media dibedakan dari pernyataan resmi, klaim saksi, dan proses hukum yang belum selesai', 'insiden digital dicatat tanpa memublikasikan alamat, nomor, lokasi rinci atau bukti sensitif korban'],
    actions: ['utamakan keselamatan dan minta bantuan dari layanan tepercaya sesuai konteks setempat', 'jangan menyebarkan identitas korban, dugaan pelaku, atau rumor yang belum dikonfirmasi', 'pelajari pengaturan keamanan akun dan persetujuan sebelum merekam atau membagikan data orang lain'],
    calendar: 'Kronologi insiden perlu memisahkan waktu kejadian, waktu laporan, waktu publikasi dan pembaruan. Tanggal atau pola kalender tidak memprediksi tindak kekerasan maupun ancaman.',
    topics: ['keamanan digital dan perlindungan akun', 'privasi dan jejak data pribadi', 'pencegahan kekerasan berbasis komunitas', 'perlindungan korban dan saksi', 'keamanan ruang publik yang inklusif', 'resolusi konflik tanpa kekerasan', 'rumor dan keselamatan warga', 'hak asasi dalam kebijakan keamanan', 'akses bantuan bagi kelompok rentan', 'kepercayaan publik dan layanan darurat'],
    closingReflection: 'Rasa aman yang bermartabat dibangun bersama: dengan kepedulian, perlindungan hak, dan informasi yang bertanggung jawab.',
    reflectionAction: 'Pilih satu langkah aman yang bisa dilakukan hari ini—periksa pengaturan privasi, simpan kanal bantuan resmi, atau hentikan penyebaran rumor.',
  },
]

const questionFrames = [
  (domain: string, topic: string) => `Sumber primer atau arsip apa yang benar-benar mencatat ${topic} dalam konteks ${domain}, dan seberapa pasti tanggal, lokasi, serta penuturnya?`,
  (domain: string, topic: string) => `Gejala atau tanda apa tentang ${topic} yang tercatat sebelum, selama, dan sesudah peristiwa dalam ${domain}; mana catatan sezaman dan mana tafsir belakangan?`,
  (domain: string, topic: string) => `Bagaimana ${topic} berubah menurut wilayah, musim, dan rentang tahun dalam ${domain}, serta data apa yang hilang?`,
  (domain: string, topic: string) => `Bagaimana tanggal peristiwa terkait ${topic} dapat dicocokkan antara Masehi, Hijriah, hari-pasaran/weton, dan penanda mangsa setempat tanpa menganggap kalender sebagai sebab?`,
  (domain: string, topic: string) => `Indikator masa kini apa yang sebanding dengan catatan tentang ${topic} dalam ${domain}, dan sumber apa yang mengukur indikator tersebut?`,
  (domain: string, topic: string) => `Apa persamaan dan perbedaan penting antara riwayat ${topic} dan kondisi sekarang di ${domain}; kasus apa yang tidak cocok dengan pola?`,
  (domain: string, topic: string) => `Penjelasan alternatif apa—perubahan lingkungan, teknologi, demografi, atau kualitas arsip—yang perlu diuji untuk ${topic} dalam ${domain}?`,
  (domain: string, topic: string) => `Siapa yang paling terdampak oleh ${topic} dalam ${domain}, kelompok mana yang kurang tercatat, dan bagaimana mencegah bias sumber?`,
  (domain: string, topic: string) => `Langkah pencegahan apa yang punya dukungan bukti dan dapat dilakukan terkait ${topic} dalam ${domain}; mana tanggung jawab pribadi dan mana tanggung jawab bersama?`,
  (domain: string, topic: string) => `Bagaimana pengetahuan tentang ${topic} dapat diwariskan dengan sumber, konteks, perbedaan tafsir, dan koreksi yang tetap terbuka bagi generasi berikutnya?`,
]

export const CROSS_GENERATION_LITERACIES: CrossGenerationLiteracy[] = domains.flatMap(domain => domain.topics.map((topic, index) => ({
  id: `literasi-${domain.id}-${String(index + 1).padStart(2, '0')}`,
  title: topic.charAt(0).toLocaleUpperCase('id-ID') + topic.slice(1),
  category: domain.name,
  lenses: ['Sejarah & arsip', 'Tradisi setempat', 'Bukti masa kini', 'Pencegahan'],
  question: questionFrames[index](domain.context, topic),
  materialNeeded: [
    `Sumber bertanggal dan dapat dilacak tentang ${topic}: judul/penutur, versi, halaman atau locator, bahasa, wilayah, dan hak akses.`,
    `Penjelasan komunitas tentang istilah dan variasi lokal dalam ${domain.context}; tafsir alternatif dicatat, bukan diseragamkan.`,
    `Pengamatan atau dataset masa kini yang benar-benar sebanding, dengan metode, waktu, wilayah, kualitas, dan ketidakpastian.`,
  ],
  testPlan: [
    'Tentukan indikator dan aturan pembandingan sebelum melihat hasil; simpan juga ketidakcocokan, data kosong, dan kasus pembanding.',
    'Pisahkan kronologi, korelasi, sebab-akibat, pengalaman spiritual, dan keputusan praktis; minta review ahli/komunitas yang relevan.',
  ],
  guardrail: `Literasi pertanyaan terbuka. KALA NUSA belum menautkan arsip spesifik tentang “${topic}”; teks ini tidak mengklaim sebuah kejadian tertentu pernah terjadi atau bahwa tanda tersebut meramalkan kejadian.`,
  literacyGuide: {
    historicalContext: `Untuk mengkaji ${topic}, mulai dari arsip primer, catatan resmi/sezaman, kajian arkeologi atau lingkungan, dan sejarah lisan berizin yang benar-benar menunjuk tempat serta periode. Sumber yang belum ditemukan tidak boleh diganti cerita rekaan. Bedakan bukti material, catatan tertulis, tradisi lisan, tafsir, dan visualisasi.`,
    historicalSignals: domain.historicalSignals,
    currentComparison: [...domain.presentSignals, 'Catat juga indikator yang tidak muncul dan perbedaan konteks; kemiripan beberapa gejala saja tidak membuktikan kejadian yang sama atau hubungan sebab-akibat.'],
    preventionActions: [...domain.actions, 'Buat rencana pribadi sederhana: simpan kontak darurat/sumber resmi, bicarakan kebutuhan keluarga, dan periksa ulang rencana secara berkala.'],
    calendarContext: `${domain.calendar} Hari, pasaran/weton, dan neptu dapat dihitung dari tanggal dengan provenance; itu bukan indikator sebab-akibat.`,
    audioReflection: 'Musik instrumen pilihan (misalnya rekaman gamelan atau suling yang pengguna berhak putar) dan sesi nada sintetis boleh digunakan sebagai ritual refleksi/ketenangan pribadi bila nyaman. Pilihan ini bukan bukti bahwa frekuensi menyeimbangkan energi, menyinkronkan manusia dengan alam semesta, mencegah bencana, atau menggantikan tindakan keselamatan. Tidak ada track berlisensi bawaan; pemutar file lokal opsional tersedia di tab Sesi Suara.',
    closingReflection: domain.closingReflection ?? 'Kemiripan masa lalu dan masa kini adalah undangan untuk bertanya, bukan alasan untuk memastikan. Periksa sumber, dengarkan pengalaman yang berbeda, dan pilih langkah yang menjaga kehidupan bersama.',
    reflectionAction: domain.reflectionAction ?? 'Catat satu klaim yang ingin diperiksa, sumber yang dapat membantu memeriksanya, dan tindakan kecil yang aman serta bermanfaat bagi sesama.',
  },
})))

export const CROSS_GENERATION_LITERACY_COUNT = CROSS_GENERATION_LITERACIES.length
export const CROSS_GENERATION_DOMAIN_COUNT = new Set(CROSS_GENERATION_LITERACIES.map(item => item.category)).size
