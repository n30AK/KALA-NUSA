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

Pada prototipe saat ini auto-ingestion/refresh **belum aktif**. Hanya sumber kalender PDF yang tersedia dan catatan observasi lokal yang pengguna masukkan. Semua sumber dari internet tidak tersedia otomatis; sumber baru perlu ditambahkan dan izin/keandalannya ditinjau.

## Alur bukti yang dituju

1. **Sumber:** rekam identitas/versi sumber dan locator.
2. **Pernyataan:** tulis claim/parafrase dan pisahkan dari kutipan; status `DRAFT` sampai ada review.
3. **Interpretasi:** catat penafsir, konteks tradisi, alternatif makna, dan batas kesimpulan.
4. **Pengamatan:** simpan data lokal/live dengan waktu, wilayah, metode, dan sumber.
5. **Perbandingan:** nyatakan indikator yang dipilih sebelum mengevaluasi; catat dukungan, ketidakcocokan, data hilang, dan hipotesis alternatif.
6. **Revisi:** pertahankan riwayat versi dan alasan perubahan. Jangan menghapus ketidakpastian dengan memilih hanya contoh yang cocok.

## Contoh agenda riset pada prototipe

Kartu di UI saat ini hanya berupa pertanyaan kajian, belum memiliki sumber penelitian/observasi yang ditautkan:

- Kolomongso/pranata mangsa dibandingkan dengan indikator musim untuk wilayah tertentu, bukan dianggap satu aturan universal.
- Gagasan “burung besi” dibandingkan dengan edisi/teks yang dapat diverifikasi, tanggal versi, sejarah penerbangan, dan tanggal kemunculan tafsir. Di UI ditegaskan bahwa ini contoh pertanyaan dari pengguna, bukan kutipan atau ramalan yang telah terbukti.
- Pesan keagamaan/budaya dan kesiapsiagaan dibaca sesuai konteks; kelayakan tindakan dinilai terpisah dari makna iman/tradisi.
- Catatan bencana/lingkungan dipakai untuk memahami paparan dan kesiapsiagaan; bukan untuk meramalkan tanggal/jam bencana.

## Implementasi prototipe yang tersedia

- Perpustakaan menampilkan metadata PDF Kalender 2027 yang memang tersedia dan pertanyaan kajian dengan status “terbuka/belum ditautkan ke sumber”.
- Tombol pada kartu kajian membuka Observatorium dengan thread yang sama.
- Observatorium menampilkan cuaca contoh bertanda **SIMULASI**, formulir catatan dengan sumber/metode wajib, status belum diverifikasi, penyimpanan localStorage, penghapusan per catatan, dan ekspor JSON.
- Catatan yang dibuat pengguna tidak otomatis menaikkan klaim menjadi terverifikasi dan tidak menghasilkan prediksi.
- Registri rancangan 21 agen memuat ID/nama, scope, kontrak input/output, sumber yang diizinkan, metode, batasan, versi prompt/model, dan rencana evaluasi. Semua agen berstatus nonaktif; registry bukan implementasi AI/RAG.
- Sesi Suara Harian menyediakan nada selisih binaural sintetis dan pemutar file instrumen lokal opsional; frekuensi audio tidak diklaim sebagai gelombang otak atau penyelarasan semesta. Batasnya dijelaskan di `docs/product/reflection-audio-guidelines.md`.
- UI kalender PDF tidak diubah oleh penambahan almanak ini.

## Yang belum tersedia

- Database/API sinkronisasi, multi-user, audit/revision history server-side, impor/validasi arsip, sumber live resmi, identitas/role, evaluasi statistik/backtesting, review ahli, dan UI sumber historis dengan transkripsi berlisensi.
- Agenda “burung besi”, pranata mangsa, dan kesiapsiagaan belum mempunyai kutipan sumber/observasi yang diverifikasi. Konten tetap berstatus pertanyaan, bukan fakta.
- Jangan mengisi kekosongan ini dengan dataset karangan. Tambahkan data hanya setelah provenance, izin, dan review tersedia.
