# Kapsul Pengetahuan Portabel

## Maksud

Menjadikan pertukaran pengetahuan warisan mudah diperiksa dan dipindahkan tanpa mengharuskan server, akun, jaringan, atau database hosted. Ekspor almanak menggunakan JSON sehingga dapat disimpan/ditinjau sendiri oleh pengguna.

## Format saat ini

- Identifier: `kala-nusa.almanac-capsule`, versi skema 1.
- Memuat metadata sumber kalender yang tersedia (judul, nama berkas, jumlah halaman, footer/creator/date metadata), pertanyaan kajian, catatan observasi pengguna, waktu ekspor, dan catatan batasan.
- Teks rujukan yang pengguna masukkan diekspor terpisah sebagai `user_supplied_unreviewed` tanpa verifikasi; teks itu belum menjadi sumber registry tersertifikasi. Observasi mencatat waktu `recordedAt` dan `updatedAt`.
- Tidak menyertakan binary PDF, tidak mengubah sumber menjadi fakta yang disahkan, dan menyebut status lisensi belum ditinjau.
- Catatan observasi tetap berstatus `unreviewed`; field waktu input dan wilayah adalah provenance dasar, bukan bukti siapa penulis secara kriptografis.
- Kapsul menyatakan bahwa ia bukan tanda tangan digital. Jangan perlakukan file yang diedit pihak lain sebagai autentik.

## Praktik penyimpanan aman

Ekspor hanya ke lokasi yang pengguna pilih. Kapsul dapat berisi observasi, lokasi, atau teks pribadi; jangan unggah/bagikan sebelum meninjau dan meredaksi isi. Tidak ada auto-upload, encryption service, tanda tangan identitas, atau sinkronisasi lintas pengguna. Impor/validasi dan merge belum dibangun.

## Evolusi format

Versi masa depan dapat menambah hashing per artefak, identitas penerbit opsional, otorisasi, struktur semantik lintas arsip, multilingual metadata, dan kebijakan lisensi. Masing-masing butuh threat model, migrasi versioned, review hukum/komunitas, dan test round-trip. Jangan menyebut checksum sebagai keaslian; tanda tangan hanya membuktikan kunci tertentu menandatangani data, bukan kebenaran historisnya.
