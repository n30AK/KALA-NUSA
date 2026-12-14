# Ruang Rukun, saran pengembang, dan Lung Tinampi

## Arah produk

KALA NUSA dapat menambahkan ruang kebersamaan untuk membantu pengguna bertukar pengetahuan dan membangun kerukunan. Istilah “sinkronisasi vibrasi” diperlakukan sebagai bahasa pengalaman/refleksi, bukan pengukuran fisik, bukti sinkronisasi biologis, terapi, atau janji hasil.

## Yang tersedia di prototipe

- Panel **Pusat Kendali → Ruang Rukun** menjelaskan konsep ruang dan batasnya. Pesan lintas pengguna, akun komunitas, grup aktif, DM, voice note, lampiran, panggilan suara, dan video **belum tersedia**.
- Panel **Saran** menyimpan draf lokal sampai 20 masukan, maksimum 1.000 karakter. Draf tidak terkirim ke pengembang; pengguna dapat menyalin atau menghapusnya. Tidak ada transkrip chat, audio, profil, tanggal lahir, atau log otomatis yang dilampirkan.
- Panel **Lung Tinampi** menggantikan panel donasi sebagai konsep nonuang: berbagi pengetahuan, menerima dengan terima kasih, dan memberi masukan. Tidak ada permintaan pembayaran, transfer, QRIS, atau tautan checkout. Pemaknaan “Lung Tinampi” ditandai sebagai pilihan editorial KALA NUSA, bukan definisi adat universal. Jika kelak ada pengumpulan uang, klasifikasi hukumnya harus ditentukan terpisah; mengganti nama bukan pengecualian hukum.

## Tahapan layanan komunikasi

1. **Tahap awal: ruang teks termoderasi.** Pilih ruang secara sukarela; keanggotaan dan visibilitas dijelaskan; aturan, lapor/blokir, keluar, penghapusan, batas laju, antispam, dan alur insiden harus tersedia. Tidak ada grup otomatis berdasarkan weton, kota, etnis, atau tanggal lahir.
2. **Pesan pribadi dan media** hanya setelah threat model, RLS, upload karantina/scan, jenis file yang diizinkan, retensi, penghapusan, batas ukuran, hak media, dan enkripsi disetujui. Jangan mengirim pesan/media ke pencarian atau model tanpa opt-in terpisah.
3. **Voice/video call** baru setelah memilih infrastruktur signaling/SFU yang ditinjau, menguji biaya dan kualitas jaringan, kontrol mute/block/report, persetujuan perekaman (rekaman mati secara default), dan kebijakan metadata. Aplikasi tidak boleh menyatakan E2EE kecuali implementasi dan audit kriptografinya membuktikan hal itu.

## Saran pengembang

Saran harus dapat dikirim terpisah tanpa melampirkan chat/history/audio. Endpoint produksi kelak memerlukan validasi, batas laju/antispam, opsi anonim, consent yang jelas, retention/deletion, penanggung jawab, dan pemberitahuan apakah balasan dimungkinkan. Draf lokal saat ini bukan tiket yang terkirim.

## Lung Tinampi

Lung Tinampi dipakai sebagai nama editorial untuk semangat saling berbagi, menerima, dan berterima kasih. Aplikasi tidak menyatakannya sebagai peribahasa baku atau tafsir tunggal tradisi Jawa. Implementasi sekarang nonfinansial dan tidak menjanjikan pertukaran layanan, akses, atau manfaat berbayar.

Tidak ada penggalangan uang di panel ini. Bila pemilik kelak ingin menambahkan tip, traktiran, donasi, langganan, atau penjualan digital, itu menjadi keputusan produk dan kepatuhan terpisah. Substansi transaksi tidak berubah hanya karena label “Lung Tinampi”; klasifikasi PUB, usaha, pajak, PSE, merchant/payment provider, dan perlindungan konsumen harus dikonfirmasi sebelum tombol pembayaran diaktifkan.

## Gerbang teknis dan operasional

Pemeriksaan Supabase read-only terbaru menemukan proyek dan layanan dilaporkan aktif/sehat, tetapi detail Realtime menyatakan `db_connected=false` serta `replication_connected=false`; Auth masih `site_url=http://localhost:3000`, redirect allow-list kosong, signup aktif, dan daftar migrasi kosong. Jadi layanan tersebut belum terbukti siap untuk chat publik. Tidak ada migrasi/config Supabase yang diterapkan. Sebelum mengaktifkan chat perlu staging terpisah, provider identity/JWT mapping yang ditinjau (skema local `app.principal_id` belum otomatis menjadi Supabase Auth), RLS negatif/positif dengan peran non-owner, audit keamanan, pemulihan backup, monitoring minim data, moderasi, dukungan, dan uji beban/cost. Teks prototipe saat ini tidak menggantikan backend. Checklist operator: `docs/product/commercial-readiness-operator-checklist.md`.
