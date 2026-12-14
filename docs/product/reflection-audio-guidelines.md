# Pedoman fitur Sesi Suara Harian

## Prototipe yang tersedia

- Lokasi UI: **Pusat Kendali → Sesi**.
- Pengguna dapat memilih selisih nada audio 10 Hz (label Alfa), 6 Hz (Theta), atau 2 Hz (Delta), sesi minimal 3 menit, salah satu dari 25 komposisi instrumental sintetis berdurasi minimum 180 detik, dan berkas audio lokal opsional.
- Seluruh komposisi katalog dibuat saat diputar oleh Web Audio API, tanpa unduhan audio atau sampel pihak ketiga. Komposisi merupakan interpretasi sintetis, bukan rekaman autentik atau klaim penyetelan tradisional. Berkas pilihan pengguna diputar lokal dan tidak diunggah/disimpan aplikasi.
- Sesi tidak auto-play; pengguna harus memulainya. Headphone disarankan agar pemisahan stereo terdengar. Sesi berhenti otomatis sesuai durasi atau dapat dihentikan lebih awal.

## Batas ilmiah dan bahasa produk

- Rentang Alfa/Theta/Delta pada referensi EEG bukan nada yang dipancarkan oleh otak. Implementasi ini hanya menghasilkan sepasang nada audio dengan selisih frekuensi yang dipilih; ini bukan EEG, neurofeedback, atau pengukuran frekuensi manusia.
- Jangan menyatakan nada binaural menyelaraskan otak, menyinkronkan antar-orang, menghubungkan manusia dengan semesta, menyembuhkan, atau meningkatkan kemampuan tertentu. Makna refleksi/spiritual boleh menjadi pengalaman personal dan diberi label sesuai konteks; jangan dipasarkan sebagai hasil empiris.
- Beri kontrol berhenti, volume perangkat yang nyaman, dan peringatan untuk tidak menggunakannya saat berkendara. Hentikan jika tidak nyaman; bukan terapi atau pengganti nasihat profesional.

## Data dan langkah berikutnya

- Musik tradisional berhak pakai membutuhkan rekaman yang lisensinya dapat diperiksa, atribusi, wilayah/tradisi, instrumentasi, dan persetujuan distribusi. Sampai tersedia, pengguna dapat memilih file lokal yang memang berhak diputar.
- Integrasi koleksi musik, jadwal/pengingat harian, dan catatan sesi opt-in belum dibuat. Jangan simpan file audio mentah atau daftar kebiasaan mendengar secara default.
- Uji kompatibilitas stereo, kualitas/volume, konsumsi baterai Android, aksesibilitas, serta review ilmiah dibutuhkan sebelum merilis sebagai fitur kesejahteraan.
