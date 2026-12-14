import { CROSS_GENERATION_LITERACIES, type LiteracyGuide } from './literacyQuestions'

export type AlmanacThreadId = string

export interface AlmanacSourceNote {
  title: string
  author: string
  date: string
  type: string
  locator: string
  url: string
  note: string
  quotation?: string
  quoteContext?: string
}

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
  sourceNotes?: AlmanacSourceNote[]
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
    guardrail: 'Pertanyaan kajian terbuka. Pranata Mangsa adalah pengetahuan musim dan kalender pertanian Jawa dengan variasi setempat; bukan kalender cuaca pasti untuk semua wilayah.',
    sourceNotes: [
      {
        title: 'Almanak 2027', author: 'BMKG, tim penyusun', date: 'Juli 2026', type: 'Sumber institusional / kalender resmi',
        locator: 'Bagian “Keterangan tentang Lingkaran Menurut Waktu”, hlm. 58; PDF resmi',
        url: 'https://content.bmkg.go.id/wp-content/uploads/Almanak_2027.pdf',
        note: 'Mencatat bahwa pranata mangsa digunakan untuk pertanian di Jawa dan menyajikan pembagian 12 mangsa yang distandardisasi pada 1855. Ini bukti dokumentasi kalender, bukan jaminan prakiraan cuaca masa kini.',
        quotation: 'Untuk kepentingan pertanian dipakai pula perhitungan mangsa yang erat hubungannya dengan musim-musim yang terdapat di pulau Jawa.',
        quoteContext: 'Kutipan langsung BMKG; ejaan pada dokumen sumber.',
      },
      {
        title: 'Persisting Pranata Mangsa: The Challenges of Traditional Knowledge Practices in the Era of Climate Crisis', author: 'Mohammad Ghofur, Jurnal Pemikiran Sosiologi 11(2)', date: '2024', type: 'Artikel studi kasus akademik',
        locator: 'Studi kasus petani Gunungkidul; DOI 10.22146/jps.v11i2.101311',
        url: 'https://journal.ugm.ac.id/jps/article/view/101311',
        note: 'Mengkaji adaptasi pengetahuan Ngawu-awu/pranata mangsa di Gunungkidul; melaporkan ketidakselarasan kalender dengan pola iklim yang makin tak menentu. Cakupan studi kasus, bukan seluruh Jawa.',
      },
      {
        title: '74 Tahun Mengawal Indonesia, Ini Deretan Kiprah BMKG di Berbagai Sektor', author: 'Hatif Thirafi, BMKG', date: '21 Juli 2021', type: 'Siaran pers institusional',
        locator: 'Paragraf tentang pertanian, Sekolah Lapang Iklim, dan pranata mangsa',
        url: 'https://www.bmkg.go.id/siaran-pers/74-tahun-mengawal-indonesia-ini-deretan-kiprah-bmkg-di-berbagai-sektor',
        note: 'BMKG menyebut pranata mangsa dapat meleset dalam perubahan iklim dan mendorong penggunaan prakiraan serta literasi iklim; pernyataan kebijakan, bukan evaluasi ilmiah lengkap.',
        quotation: 'Pranata mangsa yang selama ini kerap dijadikan acuan petani seringkali meleset akibat perubahan iklim.',
        quoteContext: 'Kutipan langsung pernyataan Kepala BMKG yang direproduksi dalam siaran pers.',
      },
    ],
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
    guardrail: '“Burung besi” belum terlacak sebagai kutipan primbon/Jangka Jayabaya yang terverifikasi. Pisahkan teks yang dapat ditanggal, tafsir belakangan, dan sejarah penerbangan; kecocokan retrospektif bukan bukti ramalan.',
    sourceNotes: [
      {
        title: 'Bergaya Bersama “Burung Besi” pada Masa Hindia Belanda', author: 'Achmad Sunjayadi, Kompas', date: '25 Oktober 2024', type: 'Artikel sejarah/fotografi sekunder',
        locator: 'Bagian tentang surat Kartini dan demonstrasi Antoinette VII di Surabaya',
        url: 'https://www.kompas.id/artikel/bergaya-bersama-burung-besi-pada-masa-hindia-belanda',
        note: 'Melaporkan penerbangan Wright 1903, demonstrasi Gijsbertus Küller di Surabaya pada 18 Maret 1911, dan mengaitkan surat Kartini kepada Prof. G.K. Anton dengan gagasan mesin terbang. Sebutan “ramalan” adalah pembingkaian penulis sekunder, bukan verifikasi prediksi.',
        quotation: 'Sementara itu, mesin terbang pasti sudah ditemukan. Dan, pada suatu hari nanti, Anda akan melihat benda raksasa semacam itu melintasi langit di atas Jena...' ,
        quoteContext: 'Petikan terjemahan sebagaimana dikutip Kompas dari surat yang disebut bertanggal 10 Juni 1901. Belum diverifikasi terhadap naskah asli; jangan kutip sebagai transkripsi primer.',
      },
      {
        title: 'Door duisternis tot licht: Brieven van 1901', author: 'R.A. Kartini; edisi disunting J.H. Abendanon', date: '1911 (edisi pertama)', type: 'Sumber primer terbitan, seleksi/suntingan surat',
        locator: 'Wikisource, bagian surat 1901; transkripsi digital edisi 1911',
        url: 'https://nl.wikisource.org/wiki/Door_Duisternis_Tot_Licht/Brieven_van_1901',
        note: 'Memuat surat-surat terpilih Kartini dalam bahasa Belanda dan konteks korespondensinya. Edisi 1911 merupakan seleksi pascawafat; halaman ini bukan citra naskah asli dan tidak dengan sendirinya mengesahkan atribusi/tanggal kutipan mesin terbang.',
        quotation: 'Niets is onmogelijk in deze wereld! en wat wij vandaag voor eene groote onmogelijkheid uitkrijten, is morgen een voldongen feit!',
        quoteContext: 'Petikan Belanda pada bagian surat bertanggal 19 Agustus 1901; terjemahan ringkas: “Tiada yang mustahil di dunia ini; yang hari ini kita anggap mustahil, esok dapat menjadi kenyataan.” Ini bukan petikan tentang pesawat.',
      },
      {
        title: 'Inventaris Arsip J.H. Abendanon (1900–1925), K.64', author: 'Arsip Nasional Republik Indonesia (ANRI)', date: 'Inventaris arsip; arsip 1900–1925', type: 'Sarana temu balik arsip primer',
        locator: 'Bagian I, daftar surat Kartini; entri Japara 6 dan 21 Juni 1901',
        url: 'https://www.anri.go.id/download/k-64.-inventaris-arsip-tekstual-j.h.-abendanon-19001925-1741249567',
        note: 'Finding aid ini mencatat surat 6 dan 21 Juni, tetapi cuplikan yang diperiksa tidak memastikan surat 10 Juni atau bunyi kutipan Kompas. Inventaris adalah alat pencarian, bukan surat atau transkripsi; tanggal/teks perlu dicocokkan dengan koleksi asli atau edisi kritis.',
      },
      {
        title: '120 Years Ago: The First Powered Flight at Kitty Hawk', author: 'John Uri, NASA', date: '14 Desember 2023', type: 'Ringkasan sejarah institusional',
        locator: 'Penerbangan Wright Flyer, 17 Desember 1903',
        url: 'https://www.nasa.gov/history/120-years-ago-the-first-powered-flight-at-kitty-hawk/',
        note: 'NASA mendefinisikan pencapaian Wright sebagai penerbangan terkendali dan berkelanjutan dengan pesawat bermesin yang lebih berat daripada udara; Orville terbang 12 detik/120 kaki, penerbangan terpanjang hari itu 852 kaki/59 detik. Bukan “penerbangan manusia pertama” dalam arti balon atau layang-layang.',
        quotation: 'the first sustained and controlled flight of a powered heavier-than-air aircraft',
        quoteContext: 'Kutipan langsung bahasa Inggris dari ringkasan NASA; rumusan cakupan peristiwa.',
      },
      {
        title: 'Cerita Panji: Representasi Laku Orang Jawa', author: 'Karsono Harjo Saputra, Jumantara 1(1)', date: 'Juni 2010', type: 'Artikel kajian manuskrip/sastra',
        locator: 'Abstrak; DOI 10.37014/jumantara.v1i1.105',
        url: 'https://ejournal.perpusnas.go.id/jm/article/view/00100120104',
        note: 'Menempatkan Jangka Jayabaya sebagai contoh teks yang diklasifikasikan sebagai “ramalan” dalam genre sastra Jawa. Klasifikasi genre membantu membaca fungsi simbolik, tetapi bukan bukti isi spesifik atau autentisitas ramalan.',
      },
      {
        title: 'Kontroversial Tokoh Jayabhaya dalam Masyarakat Jawa', author: 'Suyanto, Lakon: Jurnal Pengkajian & Penciptaan Wayang', date: 'Vol. 21 No. 1, Juli 2024', type: 'Kajian kritis sastra dan sejarah',
        locator: 'Bagian “Jayabhaya dalam Tradisi Masyarakat Jawa”; PDF, hlm. 1–2',
        url: 'https://jurnal.isi-ska.ac.id/index.php/lakon/article/download/6351/4067/18280',
        note: 'Mempermasalahkan penyamaan Jayabhaya tokoh Jangka dengan raja Kediri dan membahas atribusi teks yang berlapis. Artikel menyebut teks Jangka tertua yang dikaitkannya dengan Pangeran Wijil I (1741–1743); ini argumen penulis, perlu dibaca bersama kritik edisi/manuskrip lain. Tidak membuktikan “wesi mabur” atau “burung besi”.',
      },
    ],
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
    guardrail: 'Sumber keagamaan, tradisi lisan, makna spiritual, dan panduan keselamatan memiliki jenis bukti berbeda. Hormati konteks dan keragaman tafsir; jangan jadikan iman sebagai prediksi empiris atau pengganti arahan resmi.',
    sourceNotes: [
      {
        title: 'Moderasi Beragama', author: 'Kementerian Agama RI, Pendis Press', date: '2021', type: 'Buku/pedoman kebijakan pemerintah',
        locator: 'Bab indikator moderasi: komitmen kebangsaan, toleransi, anti-kekerasan, akomodatif terhadap budaya lokal',
        url: 'https://pendispress.kemenag.go.id/index.php/ppress/catalog/book/3',
        note: 'Rujukan kerangka kebijakan Indonesia untuk membaca agama dan budaya lokal secara kontekstual; bukan tafsir tunggal atas semua tradisi dan bukan sumber prakiraan bencana.',
        quotation: 'akomodatif terhadap kebudayaan dan tradisi yang ada dalam masyarakat',
        quoteContext: 'Frasa indikator dalam kerangka moderasi beragama Kementerian Agama.',
      },
      {
        title: 'Kesiapsiagaan Keluarga Pondasi Ketangguhan Negara Terhadap Bencana', author: 'Sutopo Purwo Nugroho, BNPB', date: '25 April 2018', type: 'Panduan/siaran edukasi resmi kebencanaan',
        locator: 'Pernyataan BNPB tentang rencana skenario keluarga dan latihan',
        url: 'https://www.bnpb.go.id/berita/kesiapsiagaan-keluarga-pondasi-ketangguhan-negara-terhadap-bencana',
        note: 'Menganjurkan rencana bersama, kontak, peran, jalur/titik evakuasi, dan simulasi berkala. Tindakan harus disesuaikan dengan bahaya setempat dan panduan instansi terbaru.',
        quotation: 'Masing-masing keluarga perlu menyepakati rencana menghadapi situasi darurat dengan beberapa skenario, karena aksi yang perlu dilakukan bisa menjadi berbeda untuk kondisi yang berbeda.',
        quoteContext: 'Pernyataan Kepala BNPB Willem Rampangilei yang dikutip dalam berita resmi BNPB.',
      },
    ],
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
    guardrail: 'Kartu ini tidak memuat klaim peristiwa historis spesifik atau data live. Sejarah membantu memahami paparan dan perubahan, tetapi tidak menentukan tanggal/jam bencana; ikuti peringatan resmi.',
    sourceNotes: [
      {
        title: 'Kesiapsiagaan Keluarga Pondasi Ketangguhan Negara Terhadap Bencana', author: 'Sutopo Purwo Nugroho, BNPB', date: '25 April 2018', type: 'Sumber resmi edukasi kesiapsiagaan',
        locator: 'Bagian skenario keluarga, komunikasi risiko, latihan evakuasi',
        url: 'https://www.bnpb.go.id/berita/kesiapsiagaan-keluarga-pondasi-ketangguhan-negara-terhadap-bencana',
        note: 'Menjelaskan perencanaan keluarga dan latihan sebelum bencana. Data kejadian 2017 di artikel adalah angka historis yang dilaporkan BNPB kala itu, bukan statistik terkini; tidak ditampilkan di sini sebagai data mutakhir.',
        quotation: 'Bila rencana sudah disepakati, keluarga perlu melakukan simulasi secara berkala agar tidak panik dalam situasi darurat.',
        quoteContext: 'Kutipan langsung Wakil Kepala BNPB bidang pencegahan/kesiapsiagaan sebagaimana dilaporkan BNPB.',
      },
      {
        title: 'Ayo Keluarga Tangguh Lakukan Latihan Kebencanaan Tepat 26 April', author: 'BNPB', date: 'April 2021', type: 'Panduan lembaga resmi',
        locator: 'Penyusunan rencana keluarga dengan memanfaatkan InaRISK dan BPBD',
        url: 'https://www.bnpb.go.id/index.php/berita/ayo-keluarga-tangguh-lakukan-latihan-kebencanaan-tepat-26-april',
        note: 'Mendorong identifikasi ancaman sekitar rumah, rute evakuasi, titik kumpul, kontak, tas siaga, dan diskusi keluarga; langkah khusus mengikuti risiko dan arahan lokal.',
      },
      {
        title: 'Cerita Panji: Representasi Laku Orang Jawa', author: 'Karsono Harjo Saputra, Jumantara 1(1)', date: 'Juni 2010', type: 'Kajian genre sastra Jawa',
        locator: 'Abstrak; DOI 10.37014/jumantara.v1i1.105',
        url: 'https://ejournal.perpusnas.go.id/jm/article/view/00100120104',
        note: 'Memberi konteks cara membaca teks Jawa simbolik/ramalan sebagai karya sastra dan ingatan budaya. Bukan catatan bencana historis dan tidak dapat digunakan meramal risiko.',
      },
    ],
  },
]

export const ALMANAC_THREADS: AlmanacThread[] = [
  ...FOUNDATIONAL_THREADS,
  ...CROSS_GENERATION_LITERACIES,
]
