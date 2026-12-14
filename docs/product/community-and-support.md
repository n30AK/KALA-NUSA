# Ruang Rukun, saran pengembang, dan Lung Tinampi

## Arah produk

KALA NUSA dapat menambahkan ruang kebersamaan untuk membantu pengguna bertukar pengetahuan dan membangun kerukunan. Istilah “sinkronisasi vibrasi” diperlakukan sebagai bahasa pengalaman/refleksi, bukan pengukuran fisik, bukti sinkronisasi biologis, terapi, atau janji hasil.

## Yang tersedia di prototipe

- Panel **Pusat Kendali → Ruang Rukun** kini menyediakan daftar ruang publik, chat grup teks, pencarian username, DM, profil publik username/nama tampilan, serta tindakan blokir/lapor. Masuk dan pendaftaran memakai email/password Supabase; tersedia tombol mata untuk menampilkan/menyembunyikan kata sandi dan tombol untuk mengirim tautan reset ke email akun sendiri. Email konfirmasi tetap wajib. Pesan disimpan di Supabase, bukan hanya perangkat. Hanya 100 pesan terbaru yang dimuat per ruang; pengirim dapat menghapus pesannya dalam 15 menit. Lampiran, voice note, panggilan suara/video, tanda baca pesan, dan enkripsi end-to-end belum tersedia.
- Supabase migrations `create_community_chat`, `autojoin_default_community_room`, `harden_community_chat_privileges`, `limit_community_room_creation`, dan `limit_community_profile_visibility` diterapkan dengan RLS pada keenam tabel, RPC terotorisasi untuk membuat ruang/DM, laporan dan pemblokiran, serta pembatasan kirim 20 pesan per menit dan pembuatan maksimal 5 ruang publik per akun per 24 jam. Akun baru otomatis bergabung ke Ruang Umum. Username dapat dicari; detail profil hanya dapat dibaca sendiri atau oleh pengguna yang berbagi ruang. Karena Ruang Umum terbuka, anggap username/nama tampilan terlihat oleh semua anggota. Alamat email tidak ditampilkan. Jangan kirim informasi sensitif.
- Panel **Saran** menyimpan draf lokal sampai 20 masukan, maksimum 1.000 karakter. Draf tidak terkirim ke pengembang; pengguna dapat menyalin atau menghapusnya. Tidak ada transkrip chat, audio, profil, tanggal lahir, atau log otomatis yang dilampirkan.
- Panel **Lung Tinampi** menggantikan panel donasi sebagai konsep nonuang: berbagi pengetahuan, menerima dengan terima kasih, dan memberi masukan. Tidak ada permintaan pembayaran, transfer, QRIS, atau tautan checkout. Pemaknaan “Lung Tinampi” ditandai sebagai pilihan editorial KALA NUSA, bukan definisi adat universal. Jika kelak ada pengumpulan uang, klasifikasi hukumnya harus ditentukan terpisah; mengganti nama bukan pengecualian hukum.

## Tahapan layanan komunikasi

1. **Beta saat ini: chat teks.** Pengguna memilih ruang publik, membuat ruang publik atau memulai DM lewat username; tidak ada pencocokan otomatis berdasarkan weton, kota, etnis, atau tanggal lahir. Tersedia lapor, blokir, keluar dari ruang, hapus pesan sendiri, dan batas laju. Belum ada moderator/petugas yang memantau antrean laporan secara real-time, sehingga jangan mempromosikannya sebagai layanan termoderasi atau kanal darurat.
2. **Teks DM tersedia pada beta.** Lampiran/media baru boleh ditambahkan setelah threat model, RLS, upload karantina/scan, jenis file yang diizinkan, retensi, penghapusan, batas ukuran, hak media, dan perlindungan metadata disetujui. Jangan mengirim pesan/media ke pencarian atau model tanpa opt-in terpisah.
3. **Voice/video call** baru setelah memilih infrastruktur signaling/SFU yang ditinjau, menguji biaya dan kualitas jaringan, kontrol mute/block/report, persetujuan perekaman (rekaman mati secara default), dan kebijakan metadata. Aplikasi tidak boleh menyatakan E2EE kecuali implementasi dan audit kriptografinya membuktikan hal itu.

## Saran pengembang

Saran harus dapat dikirim terpisah tanpa melampirkan chat/history/audio. Endpoint produksi kelak memerlukan validasi, batas laju/antispam, opsi anonim, consent yang jelas, retention/deletion, penanggung jawab, dan pemberitahuan apakah balasan dimungkinkan. Draf lokal saat ini bukan tiket yang terkirim.

## Lung Tinampi

Lung Tinampi dipakai sebagai nama editorial untuk semangat saling berbagi, menerima, dan berterima kasih. Aplikasi tidak menyatakannya sebagai peribahasa baku atau tafsir tunggal tradisi Jawa. Implementasi sekarang nonfinansial dan tidak menjanjikan pertukaran layanan, akses, atau manfaat berbayar.

Tidak ada penggalangan uang di panel ini. Bila pemilik kelak ingin menambahkan tip, traktiran, donasi, langganan, atau penjualan digital, itu menjadi keputusan produk dan kepatuhan terpisah. Substansi transaksi tidak berubah hanya karena label “Lung Tinampi”; klasifikasi PUB, usaha, pajak, PSE, merchant/payment provider, dan perlindungan konsumen harus dikonfirmasi sebelum tombol pembayaran diaktifkan.

## Gerbang teknis dan operasional

Proyek Supabase KALA NUSA memiliki migration `create_community_chat`; Auth diarahkan ke GitHub Pages dan konfirmasi email tetap aktif. Enam tabel chat menerapkan RLS; tes PGlite menguji signup profile, isolasi anggota, DM, blokir dan laporan. Pemeriksaan layanan terakhir menunjukkan Auth/DB/REST aktif, tetapi Realtime masih melaporkan `db_connected=false` dan `replication_connected=false`; UI karena itu melakukan polling fallback tiap 4 detik. Pengiriman email konfirmasi memakai konfigurasi bawaan Supabase karena SMTP khusus belum disetel; verifikasi pengiriman ke berbagai penyedia email belum dilakukan. Uji dengan dua akun email terkonfirmasi di browser produksi, audit RLS independen, backup/retensi, moderasi laporan, serta review privasi tetap wajib sebelum membuka komunitas lebih luas. Chat ini bukan E2EE, bukan kanal darurat, dan belum punya moderator yang menjamin respons. Checklist operator: `docs/product/commercial-readiness-operator-checklist.md`.
