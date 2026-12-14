# Model produk — Almanak Pengetahuan lintas generasi

## Tujuan

KALA NUSA mencatat bukan hanya tanggal, tetapi juga jejak sumber, konteks budaya/sejarah, interpretasi, pengamatan, dan revisi. Tujuannya agar generasi mendatang dapat memeriksa alasan di balik suatu kesimpulan, termasuk bagian yang masih tidak diketahui.

## Pemisahan fungsi

### Perpustakaan

- Menjadi katalog sumber dan tempat menautkan versi/edisi, penulis/lembaga, tanggal/masa pencatatan, bahasa, lokasi, halaman/locator, lisensi, dan status review.
- Menyimpan kutipan persis secara terpisah dari parafrase dan tafsir; jangan membuat teks doa, kutipan kitab, prasasti, atau folklor.
- Memisahkan lensa Tradisi, Sejarah, Riset Akademik, Bukti Empiris, Data Real-time, dan Simulasi. Sumber agama/tradisi dihormati sesuai konteks dan tidak dicampur dengan klaim prediksi empiris.
- Memuat agenda kajian terbuka; agenda tersebut bukan klaim bahwa sebuah ramalan benar.

### Observatorium

- Mencatat apa yang diamati, kapan dan di mana, indikator, nilai/deskripsi, rujukan/metode, serta keterbatasan.
- Menampilkan sumber live yang diotorisasi hanya bila tersedia dan tervalidasi. Jika tidak ada, data contoh harus dilabeli SIMULASI dan tidak boleh tampil seolah-olah peringatan resmi.
- Menghubungkan pengamatan dengan agenda kajian terpilih; tautan adalah relasi yang perlu ditelaah, bukan sebab-akibat.
- Menyimpan catatan lokal sebagai `unreviewed`, memberi waktu pencatatan, dan menyediakan ekspor agar pengguna dapat membawa arsipnya. localStorage bukan secure storage, backup, atau sinkronisasi.

## Siklus pengetahuan AI dan pembaruan

Sasaran pengguna adalah pengetahuan yang dapat diregenerasi saat sumber berubah. Kontraknya **bukan merayapi seluruh internet tanpa batas**. Pembaruan hanya boleh memeriksa sumber yang masuk registry, mempunyai hak akses yang jelas, dan memenuhi aturan konektor yang disetujui. Setiap hasil impor harus menyimpan waktu pemeriksaan, versi/checksum bila tersedia, perubahan, lisensi, metode ekstraksi, dan asal sumber.

1. Perubahan sumber masuk sebagai versi baru; tidak menimpa kutipan/versi lama.
2. Sistem menandai ringkasan atau tautan yang perlu dihitung ulang dan mengantrekannya untuk review.
3. Agen hanya boleh membuat draf berprovenance dari sumber yang diizinkan; ia tidak mengubah status menjadi VERIFIED sendiri.
4. Peninjau mengesahkan, menolak, atau meminta revisi. Perbedaan dan alasan tersimpan sebagai audit/revision history.
5. Korpus dapat diperiksa serta diekspor; kegagalan, sumber tidak tersedia, atau lisensi yang belum jelas ditampilkan terbuka.

Auto-ingestion untuk korpus sejarah **belum aktif**. Ada retrieval terbatas: Wikipedia/Crossref untuk istilah topik pertanyaan faktual, serta indeks headline GDELT pada tab Berita. Ini hanya ringkasan sekunder/metadata/headline, bukan review editorial atau verifikasi fakta; akses jaringan/CORS produksi belum diuji menyeluruh. Sumber baru dalam Perpustakaan tetap harus ditambahkan dengan provenance, izin dan review manusia.

## Alur bukti yang dituju

1. **Sumber:** rekam identitas/versi sumber dan locator.
2. **Pernyataan:** tulis claim/parafrase dan pisahkan dari kutipan; status `DRAFT` sampai ada review.
3. **Interpretasi:** catat penafsir, konteks tradisi, alternatif makna, dan batas kesimpulan.
4. **Pengamatan:** simpan data lokal/live dengan waktu, wilayah, metode, dan sumber.
5. **Perbandingan:** nyatakan indikator yang dipilih sebelum mengevaluasi; catat dukungan, ketidakcocokan, data hilang, dan hipotesis alternatif.
6. **Revisi:** pertahankan riwayat versi dan alasan perubahan. Jangan menghapus ketidakpastian dengan memilih hanya contoh yang cocok.

## Contoh agenda riset pada prototipe

Empat pertanyaan dasar mempunyai catatan sumber awal di `src/data/almanacThreads.ts`, ditampilkan pada kartu Literasi terpilih. Sebanyak 200 pertanyaan tambahan meliputi 20 ranah, dengan budaya, politik-kewargaan, relasi sosial, dan keamanan komunitas ditampilkan lebih dahulu. Kartu tambahan adalah agenda riset terbuka, belum dilengkapi bibliografi terverifikasi dan bukan temuan sejarah. Catatan sumber yang ada memberi judul, penulis/lembaga, tanggal, jenis, locator, URL, batas evidensial, serta konteks kutipan; ini bukan registri yang telah melalui review formal.

- **Kolomongso/pranata mangsa:** Almanak BMKG 2027 mendokumentasikan standardisasi kalender (bagian hlm. 58); artikel studi kasus Gunungkidul dan siaran pers BMKG 2021 memberi konteks perubahan musim dan batas penerapan. Kalender tradisional bukan prakiraan pasti universal.
- **Gagasan “burung besi”:** Kompas 2024 menghubungkan laporan surat Kartini dan demo Küller di Surabaya; NASA merangkum penerbangan Wright 1903 dengan definisi yang tepat. Petikan surat Kartini hanya tercatat sebagai kutipan yang direproduksi Kompas, belum dicocokkan dengan naskah asli; finding aid ANRI yang diperiksa belum memastikan tanggal/teks yang dilaporkan. Kajian Perpusnas dan artikel Suyanto membahas genre, transmisi dan kontroversi atribusi Jangka Jayabaya. Tidak ada sumber yang ditautkan untuk membuktikan “burung besi”/“wesi mabur” sebagai ramalan pesawat.
- **Pesan keagamaan/budaya dan kesiapsiagaan:** Kerangka Kementerian Agama dan panduan BNPB ditautkan untuk membedakan konteks tradisi dari prosedur keselamatan. Kutipan tradisi/kitab tidak ditambahkan tanpa edisi atau rujukan primer yang dapat diperiksa.
- **Catatan bencana/lingkungan:** BNPB ditautkan sebagai panduan kesiapsiagaan keluarga, bukan bukti atas kejadian historis tertentu. Risiko masa kini harus menggunakan data serta peringatan resmi yang bertanggal dan sesuai wilayah.

## Implementasi prototipe yang tersedia

- Perpustakaan menampilkan metadata PDF Kalender 2027 yang tersedia dan pertanyaan kajian terbuka; empat pertanyaan dasar menautkan catatan sumber kontekstual di panel Literasi terpilih.
- Tombol pada kartu kajian membuka Observatorium dengan thread yang sama.
- Observatorium menampilkan cuaca contoh bertanda **SIMULASI**, formulir catatan dengan sumber/metode wajib, status belum diverifikasi, penyimpanan localStorage, penghapusan per catatan, dan ekspor JSON.
- Catatan yang dibuat pengguna tidak otomatis menaikkan klaim menjadi terverifikasi dan tidak menghasilkan prediksi.
- Registri rancangan 21 agen memuat ID/nama, scope, kontrak input/output, sumber yang diizinkan, metode, batasan, versi prompt/model, dan rencana evaluasi. Semua agen berstatus nonaktif; registry bukan implementasi AI/RAG.
- Sesi Suara Harian menyediakan nada selisih binaural sintetis dan pemutar file instrumen lokal opsional; frekuensi audio tidak diklaim sebagai gelombang otak atau penyelarasan semesta. Batasnya dijelaskan di `docs/product/reflection-audio-guidelines.md`.
- UI kalender PDF tidak diubah oleh penambahan almanak ini.

## Yang belum tersedia

- Database/API sinkronisasi, multi-user, audit/revision history server-side, impor/validasi arsip, sumber live resmi, identitas/role, evaluasi statistik/backtesting, review ahli, dan UI sumber historis dengan transkripsi berlisensi.
- Catatan sumber dasar bukan hasil review ahli; tautan web tidak berarti seluruh klaim di dalamnya telah disahkan. Atribusi dan kutipan Kartini tentang mesin terbang belum diverifikasi dengan naskah asli/edisi kritis, dan sumber yang ditinjau tidak membuktikan ungkapan “burung besi” atau “wesi mabur” sebagai teks primbon/Jangka Jayabaya yang berusia tua. Konten tetap berstatus pertanyaan, bukan fakta/ramalan terbukti.
- Jangan mengisi kekosongan ini dengan dataset karangan. Tambahkan data hanya setelah provenance, izin, dan review tersedia.
