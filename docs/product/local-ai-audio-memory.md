# Audio Offline, Memori Lokal, dan AI Companion

## Audio bawaan

Tab Sesi Suara memuat katalog `src/data/offlineMusicCatalog.ts` berisi 25 komposisi instrumental sintetis, masing-masing dengan target putar minimum 180 detik. `src/lib/proceduralMusic.ts` membangkitkan bunyi memakai osilator Web Audio saat diputar; file audio panjang tidak dibundel dan tidak mengunduh stream. Warna bunyi diinspirasi secara interpretatif oleh keluarga instrumen, bukan rekaman autentik, penyetelan tradisional terukur, atau sampel audio pihak ketiga. Komposisi yang terdengar adalah sintesis artistik, bukan rekonstruksi arsip atau klaim musik tradisional.

Ini mengurangi risiko mengambil rekaman tanpa izin, tetapi tidak otomatis menetapkan status public-domain. Pemilik proyek tetap perlu menetapkan lisensi distribusi sebelum rilis publik. Hindari klaim “musik tradisional bebas hak” atau manfaat terapeutik tanpa review. Dua WAV sintetis demo lama tetap ada pada `public/assets/` sebagai artefak terpisah, tetapi tidak termasuk katalog 25 komposisi dan tidak diprecache.

`manifest.webmanifest` dan `public/sw.js` menyediakan app-shell PWA, aset visual, dan kalender. Kode katalog/generator dicache bersama JavaScript aplikasi; audio dibangkitkan lokal sehingga tidak ada 25 berkas besar untuk diunduh. Cache offline siap setelah kunjungan pertama ketika service worker berhasil aktif; ini bukan installer native Android dan browser/OS dapat menghapus cache. Test instal/offline pada perangkat nyata masih diperlukan.

## Model umum lokal dan 21 agen

- Runtime opsional: `Qwen2.5-1.5B-Instruct-q4f16_1-MLC` melalui WebLLM, quantized 4-bit. `npm` package WebLLM berlisensi Apache-2.0; lisensi/ketentuan model weights harus dibaca terpisah pada model card sebelum mengunduh.
- Unduhan 1–3 GB tidak dibundle ke Git/installer. Pengguna membuka model card, mencentang pernyataan review, lalu menekan Unduh & Muat. Pemasangan pertama membutuhkan internet untuk model dan runtime; sesudah cache tersedia, inferensi berlangsung lokal di browser dan tidak mengirim percakapan ke server. Pengguna bisa menghapus cache model.
- WebGPU diperlukan. Konfigurasi model mencantumkan sekitar 1.63 GB VRAM minimum sebagai estimasi runtime; kebutuhan aktual lebih besar/bervariasi. Android/PC lintas browser belum diuji. Tanpa WebGPU/model, aplikasi jatuh kembali ke routing deterministik, bukan LLM.
- Saat aktif, 21 spesialis menggunakan prompt berbeda di atas satu set weights yang sama. Routing memanggil maksimal dua spesialis kemudian ORCHESTRATOR; pertanyaan umum masuk ORCHESTRATOR. Ini multi-peran lokal, bukan 21 model mandiri. Prompt membatasi sumber dan melarang sitasi rekaan, tetapi output tetap draf model yang bisa salah/kedaluwarsa.
- Untuk domain sejarah/risiko, hanya konteks lokal yang disediakan yang dapat ditautkan; tidak ada web search atau data live. Pengetahuan bawaan model bukan sumber terverifikasi.

## Memori percakapan opt-in

- Secara default, chat sesi berada di memori sementara browser. Checkbox menyimpan hingga 100 pesan terbaru ke localStorage lintas sesi.
- Saat model aktif, pertanyaan dapat memakai potongan hingga 8 percakapan terakhir (maksimum 10 untuk spesialis) sebagai konteks; konteks yang dipakai ditampilkan pada follow-up rule-based. Tidak ada inferensi identitas tersembunyi atau training atas pengguna.
- Matikan checkbox atau pilih Hapus Memori untuk membuang transkrip tersimpan. Tidak ada server/cloud sync dan audio mentah tidak direkam.
- localStorage tidak terenkripsi. Jangan simpan kata sandi, data kesehatan, atau rahasia pribadi.

## Suara dan batas rekaman manusia

- Pengguna dapat memilih suara Bahasa Indonesia `id-*` yang tersedia di browser/OS dan mengatur laju bicara. Ini tetap Web Speech TTS, kualitasnya bergantung perangkat.
- Pengguna boleh memilih klip intro manusia berizin untuk diputar lokal sementara. Klip tidak disimpan/diunggah dan tidak menghasilkan pembacaan jawaban dinamis.
- Jawaban dinamis non-sintetis memerlukan materi narasi manusia yang cukup dan berizin atau pengembangan sistem rekaman khusus. Tidak ada kloning suara. STT hanya berjalan ketika pengguna menekan mikrofon; audio mentah tidak disimpan.
