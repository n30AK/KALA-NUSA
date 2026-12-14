# Pemomong tahunan berbasis tradisi pilihan

## Tujuan

KALA NUSA diarahkan menjadi pendamping belajar/refleksi selama siklus 12 bulan yang mengikuti **preferensi sumber yang dipilih pengguna**, bukan menebak identitasnya. Weton dapat menjadi satu jalur opsional di dalam tradisi Jawa, bukan kerangka universal untuk semua wilayah.

## Perilaku yang sudah ada di prototipe

- Tab **Pusat Kendali → Pemomong** menyimpan pilihan wilayah/tradisi dan jenis bahan secara lokal.
- Pilihan wilayah bersifat preferensi minat; kota, nama, bahasa, dan tempat lahir tidak otomatis menentukan tradisi.
- Tanggal lahir opsional. Weton hanya dihitung setelah pengguna memberi persetujuan lokal, memilih konteks Jawa, dan memasukkan tanggal valid. Tanggal lahir tidak dikirim ke riset atau layanan eksternal.
- Tafsir/ramalan tradisional nonaktif secara default. Kontrol opt-in hanya menyatakan minat untuk melihat tafsir yang kelak memiliki sumber tertelaah; kontrol itu bukan izin membuat ramalan tanpa provenance.
- Profil baru tidak lagi mengisi nama, kota, atau tanggal lahir demo. Migrasi lokal membuang tanggal contoh `1995-05-10`; tanggal khusus lama dapat dipindah sebagai preferensi tetapi tetap nonaktif sampai ada persetujuan baru.
- Pengguna dapat menghapus pilihan tradisi dan tanggal lahir dari panel, atau menghapus seluruh data perangkat melalui kontrol Privasi.

## Batas implementasi sekarang

**Belum ada paket sumber daerah yang siap terbit dan belum ada agenda 12 bulan yang diisi materi daerah.** Katalog 200 pertanyaan adalah agenda belajar umum, bukan korpus primbon, kitab, serat, atau sumber daerah yang telah dikurasi. UI karena itu menampilkan status “belum aktif”; ia tidak mengarang isi atau ramalan untuk mengisi kalender. Skema publikasi dan gerbang hak/provenance/review ada di `src/domain/traditionSource.ts`; katalog `src/data/traditionSourceCatalog.ts` sengaja kosong sampai ada materi nyata yang ditelaah.

Hitung weton saat ini menggunakan rekaman kalender PDF untuk 2027 dan jangkar 17-08-1945 untuk tanggal lain. Keluaran harus menyertakan provenance dan tidak ditafsirkan sebagai bukti karakter, sebab-akibat, atau masa depan. Akurasi algoritme dan aturan antar-edisi perlu golden-date independen sebelum klaim layanan komersial.

## Kontrak paket sumber untuk produksi

Setiap materi daerah perlu memiliki, sekurangnya:

- ID dan cakupan komunitas/wilayah; jangan meratakan tradisi internal yang berbeda.
- Judul sumber, penulis/penghimpun bila diketahui, edisi/versi, tanggal, bahasa, penerbit/arsip, hak/lisensi dan locator halaman/folio.
- Teks asli atau kutipan berizin, metode transliterasi/terjemahan, nama penerjemah, serta konteks yang memadai.
- Jenis klaim terpisah: deskripsi sumber, tafsir tradisional, fakta sejarah yang diverifikasi, inferensi, atau refleksi editorial.
- Penelaah bidang/komunitas yang menyetujui publikasi, catatan perbedaan tafsir, tanggal review, versi, koreksi, dan proses keberatan/penarikan.
- Status publikasi eksplisit: draft, perlu review, disetujui, ditarik. Hanya materi disetujui yang dapat masuk agenda.

## Rencana pengalaman satu tahun

1. Pengguna memilih satu atau lebih cakupan sumber, genre dan bahasa; tanggal lahir/weton dan tafsir prediktif memerlukan opt-in terpisah.
2. Sistem membentuk agenda belajar/refleksi 12 bulan hanya dari materi yang sudah disetujui dan sesuai preferensi. Sumber tradisi yang berbeda tetap berdampingan dengan label dan provenance masing-masing.
3. Pengingat bersifat pilihan pengguna; setiap entri dapat dilihat sumbernya, dilewati, dikoreksi, atau dihapus.
4. Tidak menjanjikan kejadian personal. Bahasa prediksi selalu diatribusikan (“menurut edisi/sumber ini”) dan ditandai sebagai kepercayaan/tafsir, bukan fakta teruji.
5. Tanpa materi yang cocok, sistem menyatakan belum tersedia—tidak mengisi kekosongan dengan generasi model.

## Gerbang komersial khusus fitur

Jangan memasarkan fitur sebagai pemomong weton/daerah yang sudah aktif sebelum korpus yang dipilih tersedia, hak dan provenance ditinjau, komunitas/ahli memberi persetujuan yang relevan, hitungan kalender diuji independen, privasi data lahir dievaluasi, serta uji pengguna lintas wilayah dan mekanisme koreksi selesai.
