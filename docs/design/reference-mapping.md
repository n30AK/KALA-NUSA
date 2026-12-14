# Pemetaan Referensi Visual ke KALA NUSA

Gambar terlampir diperlakukan sebagai arahan komposisi dan gaya, bukan sumber data/pernyataan sejarah. Semua komponen akhir tetap berbahasa Indonesia dan mengikuti provenance/aksesibilitas dari spesifikasi.

| File | Hal yang dapat diadaptasi | Batas penggunaan |
|---|---|---|
| `time atlas.jpg` | Ruang gelap kosmik, globe/bola waktu sebagai fokus, layer era yang dapat dipilih, filter taksonomi, panel katalog/detail di sisi kanan, kontrol malam dan garis waktu di bawah | Dinosaur/Triassic dan jumlah spesies pada screenshot bukan data Nusantara; jangan dimasukkan ke katalog tanpa dataset/licence/sources |
| `ux ui 1.jpg` | Dasbor riset padat dengan beberapa panel: detail edisi, jaringan koneksi, dokumen, tag, peta dan rentang waktu; cocok untuk TIME ATLAS mode desktop dan evidence workspace | Nama arsip/edisi dan peta pada gambar adalah konteks sumber lain; tidak digunakan sebagai konten KALA NUSA |
| `ux ui 2.jpg` | Panorama situs/lingkungan, ruang napas untuk hero dan peta situs/peradaban, fokus landscape | Ilustrasi situs tidak membuktikan lokasi, periode, bentuk arsitektur atau rekonstruksi; wajib label artistik atau cantumkan evidence bila kelak direkonstruksi |
| `ux ui 3.jpg` | Globe interaktif, pemilih tahun/rentang, panel event/media/person/region, filter dan daftar eksplorasi | Peta, tanggal 1444 dan peristiwa pada gambar bukan data KALA NUSA; jangan salin sebagai fakta |
| Ilustrasi lima ruang awal | Tone, bahan, pencahayaan dan mood untuk tiap ruang utama | Aset generatif/konsep bukan dokumentasi arkeologis; tampilkan sebagai visualisasi artistik sampai provenance direview |

## Prinsip penerapan desain

- TIME ATLAS fokus pada peta/timeline/filter/detail/source/uncertainty; screen reader dan layar kecil memakai daftar/timeline 2D ekuivalen.
- Kontras gelap/gold hanya bahasa visual; status evidence juga memakai teks/ikon, bukan warna saja.
- Panel desktop boleh multi-kolom, tetapi detail mobile memakai layar penuh/bottom sheet; filter dapat dibuka/tutup dan kontrol touch-friendly.
- Galaksi/globe hanya metafora temporal kecuali koordinat/peta punya source dan metode.
- Setiap asset manifest mencatat `asset_id`, file, author/source, license, attribution, classification (`DOCUMENTED_ARTIFACT`, `ARCHAEOLOGICAL_RECONSTRUCTION`, `SCHOLARLY_RECONSTRUCTION`, `CULTURAL_INTERPRETATION`, `ARTISTIC_INTERPRETATION`), region/period claim dan review state.
