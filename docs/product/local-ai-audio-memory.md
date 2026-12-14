# Audio Offline, Memori Lokal, dan AI Companion

## Audio bawaan

Tab Sesi Suara memuat katalog `src/data/offlineMusicCatalog.ts` berisi 25 komposisi instrumental sintetis, masing-masing dengan target putar minimum 180 detik. `src/lib/proceduralMusic.ts` membangkitkan bunyi memakai osilator Web Audio saat diputar; file audio panjang tidak dibundel dan tidak mengunduh stream. Warna bunyi diinspirasi secara interpretatif oleh keluarga instrumen, bukan rekaman autentik, penyetelan tradisional terukur, atau sampel audio pihak ketiga. Komposisi yang terdengar adalah sintesis artistik, bukan rekonstruksi arsip atau klaim musik tradisional.

Ini mengurangi risiko mengambil rekaman tanpa izin, tetapi tidak otomatis menetapkan status public-domain. Pemilik proyek tetap perlu menetapkan lisensi distribusi sebelum rilis publik. Hindari klaim “musik tradisional bebas hak” atau manfaat terapeutik tanpa review. Dua WAV sintetis demo lama tetap ada pada `public/assets/` sebagai artefak terpisah, tetapi tidak termasuk katalog 25 komposisi dan tidak diprecache.

`manifest.webmanifest` dan `public/sw.js` menyediakan app-shell PWA, aset visual, dan kalender. Kode katalog/generator dicache bersama JavaScript aplikasi; audio dibangkitkan lokal sehingga tidak ada 25 berkas besar untuk diunduh. Cache offline siap setelah kunjungan pertama ketika service worker berhasil aktif; ini bukan installer native Android dan browser/OS dapat menghapus cache. Test instal/offline pada perangkat nyata masih diperlukan.

## Percakapan umum dan pengetahuan dasar

- Sapaan pagi/siang/sore/malam menerima balasan sesuai konteks, afirmasi realistis, dan pertanyaan ringan untuk melanjutkan obrolan. Topik seperti ujian, pekerjaan, presentasi, atau rasa lelah dapat menyesuaikan kalimat dukungan.
- Tanpa model bahasa, katalog offline menjawab sejumlah konsep dasar (misalnya fotosintesis, siklus air, gravitasi, rotasi Bumi, dan konversi satuan). Ini cakupan terbatas, bukan ensiklopedia; untuk pertanyaan di luar katalog, companion mengakui batasnya.
- Saat model umum opsional dimuat, pengguna dapat bertanya lebih luas dengan bahasa alami. Pengetahuan model tidak diverifikasi langsung dan bukan pengganti sumber resmi/profesional.
- Afirmasi bersifat dukungan percakapan, bukan terapi atau janji hasil. Companion tidak mengklaim memiliki perasaan manusia.

## Model umum lokal dan 21 agen

- Runtime opsional: `Qwen2.5-1.5B-Instruct-q4f16_1-MLC` melalui WebLLM, quantized 4-bit. `npm` package WebLLM berlisensi Apache-2.0; lisensi/ketentuan model weights harus dibaca terpisah pada model card sebelum mengunduh.
- Unduhan 1–3 GB tidak dibundle ke Git/installer. Pengguna membuka model card, mencentang pernyataan review, lalu menekan Unduh & Muat. Pemasangan pertama membutuhkan internet untuk model dan runtime; sesudah cache tersedia, inferensi berlangsung lokal di browser dan tidak mengirim percakapan ke server. Pengguna bisa menghapus cache model.
- WebGPU diperlukan. Konfigurasi model mencantumkan sekitar 1.63 GB VRAM minimum sebagai estimasi runtime; kebutuhan aktual lebih besar/bervariasi. Android/PC lintas browser belum diuji. Tanpa WebGPU/model, sapaan dan pengetahuan dasar terbatas ditangani katalog percakapan lokal serta routing deterministik, bukan LLM.
- Saat aktif, 21 spesialis menggunakan prompt berbeda di atas satu set weights yang sama. Routing memanggil maksimal dua spesialis kemudian ORCHESTRATOR; pertanyaan umum masuk ORCHESTRATOR. Ini multi-peran lokal, bukan 21 model mandiri. Prompt membatasi sumber dan melarang sitasi rekaan, tetapi output tetap draf model yang bisa salah/kedaluwarsa.
- Untuk pertanyaan faktual umum yang cocok, companion mencari ringkasan artikel Wikipedia bahasa Indonesia/Inggris dan metadata bibliografis Crossref secara otomatis; pengguna tidak perlu mengaktifkan mode online atau mengetik “cari di web”. Hasil ditampilkan sebagai rujukan bertaut dan diberi waktu pencarian. Kueri memakai istilah topik yang diekstrak dari pertanyaan; judul/ringkasan yang tidak memiliki kecocokan topik dibuang, dan sistem gagal tertutup bila tak ada sumber relevan. Wikipedia adalah sumber sekunder; metadata Crossref membantu menemukan publikasi tetapi bukan bukti isi full-text. Ini bukan pencarian web menyeluruh dan tidak mencakup berita/cuaca/peringatan real-time. Jika pencarian gagal, companion memakai kemampuan lokal atau menyatakan batasnya.

## Memori percakapan opt-in

- Secara default, chat sesi berada di memori sementara browser. Checkbox menyimpan hingga 100 pesan terbaru ke localStorage lintas sesi.
- Saat model aktif, ORCHESTRATOR memakai maksimum 14 pesan terbaru dan spesialis maksimum 8 pesan terbaru sebagai konteks; konteks percakapan diproses di perangkat dan tidak dikirim ke pencarian publik. Untuk riset otomatis, hanya istilah topik yang diekstrak dari pertanyaan faktual saat itu yang dikirim ke API publik MediaWiki dan Crossref; tidak mengirim kalimat penuh, riwayat, profil, lokasi, atau audio. Jangan masukkan data pribadi ke pertanyaan yang meminta penelusuran. Retrieval memperkaya konteks jawaban sesi itu, bukan melatih atau memperbarui weights model.
- Matikan checkbox atau pilih Hapus Memori untuk membuang transkrip tersimpan. Tidak ada server/cloud sync dan audio mentah tidak direkam.
- localStorage tidak terenkripsi. Jangan simpan kata sandi, data kesehatan, atau rahasia pribadi.

## Suara dan batas rekaman manusia

- Pengguna dapat memilih suara Bahasa Indonesia `id-*` yang tersedia di browser/OS dan mengatur laju bicara. Ini tetap Web Speech TTS, kualitasnya bergantung perangkat.
- Pengguna boleh memilih klip intro manusia berizin untuk diputar lokal sementara. Klip tidak disimpan/diunggah dan tidak menghasilkan pembacaan jawaban dinamis.
- Jawaban dinamis non-sintetis memerlukan materi narasi manusia yang cukup dan berizin atau pengembangan sistem rekaman khusus. Tidak ada kloning suara. STT hanya berjalan ketika pengguna menekan mikrofon; audio mentah tidak disimpan.
