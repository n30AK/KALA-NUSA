# KALA NUSA — Nusantara Wisdom Intelligence

**Tagline: Membaca Waktu, Memahami Kehidupan.**

Ini adalah **prototipe Web lokal** KALA NUSA, bukan implementasi produksi seluruh ekosistem Android/Web/AI/backend dan belum siap peluncuran komersial publik. Gerbang rilis dan blocker tercatat di [docs/release-readiness.md](docs/release-readiness.md). Teknologi web saat ini: React, TypeScript, Vite, Tailwind CSS, Three.js dan React Three Fiber. Antarmuka utama menggunakan Bahasa Indonesia.

## Yang tersedia pada prototipe

- Scene R3F memakai panorama 360 fajar dan malam berbintang sebagai lingkungan, dengan pulau tropis, garis pantai, air beriak, vegetasi, pencahayaan dan material yang diarahkan ke tampilan fotorealistik, serta enam landmark prosedural yang dapat dipilih. Dunia ini tetap visualisasi artistik—landmark bukan rekonstruksi arkeologis terverifikasi atau representasi lengkap 12 wilayah budaya; fallback 2D tetap tersedia.
- File PDF kalender 2027 yang ditampilkan langsung diberi 53 lingkaran emas pada semua tanggal yang berada di kolom Jumat (termasuk 1 Januari 2027). Viewer dan isi teks PDF tidak disusun ulang; salinan PDF asli tanpa tanda dipertahankan di `docs/sources/kalender-2027-original.pdf`. Nilai Hijriah/Jawa tetap mengikuti transkripsi sumber; Hijriah di luar 2027 memakai fallback Intl berlabel aproksimasi.
- Perpustakaan Almanak memuat 200 literasi pertanyaan dalam 20 ranah, termasuk budaya, politik-kewargaan, relasi sosial, keamanan komunitas, lingkungan dan kesiapsiagaan. Empat ranah kesadaran ditampilkan lebih dahulu; kartu dapat dicari/disaring dan menghubungkan pertanyaan ke panduan Observatorium. Bagian bacaan kurasi mengindeks studi lokal dan rekaman katalog manuskrip dengan filter serta catatan batas sumber. Kartu tetap agenda belajar, bukan temuan sejarah; bahan belum melalui review ahli/komunitas dan katalog naskah belum lengkap.
- Observatorium menampilkan penjelasan terkait pertanyaan terpilih, panduan memeriksa tanda sejarah dan indikator masa kini, kalkulator tanggal weton/pasaran dengan provenance, kolom mangsa manual (bukan kalkulasi), langkah mitigasi, musik refleksi opsional, dan penutup refleksi editorial/tindakan kecil. Refleksi bukan kutipan, hasil verifikasi, terapi atau ramalan. Catatan pengamatan lokal belum diverifikasi; feed GDELT hanya headline indeks (bukan berita terverifikasi/alert resmi); localStorage bukan secure storage/backup.
- AI Companion dapat memakai model bahasa Qwen2.5 1.5B quantized melalui WebLLM/WebGPU sebagai paket opsional 1–3 GB. Pengguna harus membuka model card, mengonfirmasi syarat, lalu menekan unduh/muat. Weights tidak ada di Git/installer web; setelah cache browser terisi, inferensi model dan 21 peran spesialis berjalan lokal. Tanpa model, companion tetap membalas sapaan/percakapan umum, memberi afirmasi kontekstual, dan menjawab beberapa kartu pengetahuan dasar offline; untuk pertanyaan faktual umum ia juga mencari ringkasan sekunder Wikipedia Indonesia/Inggris dan metadata publikasi Crossref, lalu menampilkan tautan sumber. Riwayat/profil/audio tidak dikirim; layanan pencarian menerima istilah topik yang diekstrak dari pertanyaan faktual. Metadata Crossref bukan bukti isi full-text; retrieval terbatas ini bukan pencarian web menyeluruh atau data resmi real-time. Model dapat salah dan sumber perlu ditelaah.
- Web Speech API untuk STT/TTS jika browser mendukung; suara dapat dipilih dari TTS sistem. Klip intro manusia dapat dipilih secara lokal jika berizin. Tab Sesi Suara menyediakan katalog 25 komposisi instrumental sintetis yang dihasilkan langsung dengan Web Audio (masing-masing sekurang-kurangnya 3 menit), plus pilihan file lokal. Tidak ada rekaman instrumen autentik atau sampel pihak ketiga. Generator dan katalog kecil di-cache bersama app-shell setelah koneksi pertama; audio dibuat saat diputar, bukan diunduh massal.
- Memori AI Companion bersifat opt-in dan lintas sesi pada perangkat yang sama: hingga 100 pesan tersimpan lokal; konteks model memakai maksimum 14 pesan terbaru. Pengguna dapat menonaktifkan dan menghapusnya kapan saja. Ini localStorage yang tidak terenkripsi, bukan sinkronisasi cloud; audio mentah/klip intro tidak disimpan.
- Profil demo, jurnal, dan pengingat disimpan di localStorage perangkat. Ini bukan secure storage dan tidak cocok untuk data sensitif/produksi.

## Cara menjalankan secara lokal

```bash
npm ci
npm run dev
npm run build
npm test
npm run typecheck:test
npm run preview
```

Memerlukan Node.js 20+. Ruang Rukun menggunakan Supabase hosted untuk autentikasi email dan penyimpanan chat teks; belum ada SMTP khusus, lampiran, panggilan, atau enkripsi end-to-end. Unduhan bobot model opsional memerlukan internet sekali saat pemasangan. **Jangan kirim informasi sensitif ke chat.**

## Dokumentasi spesifikasi dan keputusan

Lihat [docs/README.md](docs/README.md) untuk deliverable awal sesuai dokumen yang diberikan:

- Requirement traceability matrix dan gap repo.
- [Gerbang kesiapan rilis](docs/release-readiness.md): batas yang sudah diuji, status verifikasi berita, dan persetujuan yang masih wajib.
- Konflik, ketergantungan dan baseline scope.
- Architecture Decision Records, dependency graph, ERD.
- Threat model, environment spec, MVP/test plan dan risk register.
- Laporan Fase 0 dan Fase 1, termasuk batas hasil test.
- DDL dan migration Alembic lokal, fixture demo terpisah, ERD turunan, panduan migration, dan OpenAPI 3.1 starter di `database/` serta `docs/`.

Berkas `IMPLEMENTATION ROADMAP` yang disebut execution prompt tidak tersedia sebagai lampiran terpisah; fase kerja diturunkan hanya dari urutan eksplisit dokumen yang tersedia. Ikuti vertical slice: contracts/validation → schema/migration → calendar → chronology → evidence → API → Web/Time Atlas → Android → AI → dunia 3D → voice → konektor yang disetujui → security/performance acceptance.

## Kalender 2027 dan provenance

Sumber yang diberikan disimpan di `public/sumber/kalender-2027.pdf` (PDF 13 halaman; metadata berjudul `KALENDER 1448 - 1449 H`; footer menyebut Ditjen Bimbingan Masyarakat Islam RI). Data tanggal 2027 yang diekstrak berada di `src/data/calendar2027.json`; provenance, halaman sumber dan keterbatasan ditampilkan di kalender.

Catatan: angka Hijriah pada PDF untuk 9, 10, 11 Agustus tercetak 6, 6, 8. Nilai dipertahankan persis seperti sumber dan ditandai, tidak diperbaiki diam-diam. Saat menambahkan lingkaran Jumat, pemeriksaan visual juga menemukan halaman Juni menampilkan angka “4” pada sel Selasa setelah tanggal 7, meski urutan kalender Gregorian menunjukkan tanggal 8. Angka PDF asli sengaja tidak saya koreksi; salinan tanpa tanda ada di `docs/sources/kalender-2027-original.pdf`. Provenance PDF tidak sama dengan verifikasi legal independen terhadap penetapan pemerintah. Sebelum distribusi publik, review hak/izin redistribusi PDF dan aset.

## Batas kemampuan / integrasi

- Aplikasi web belum memiliki FastAPI, backend Android SQLite, atau autentikasi/sinkronisasi akun di luar Ruang Rukun. Chat teks memakai database Supabase hosted; artefak DDL/Alembic domain lokal tetap belum dijalankan/divalidasi pada PostgreSQL mandiri. TIME ATLAS penuh dan paket Android native/APK belum tersedia. PWA dapat dipasang dari browser Android melalui menu browser; itu bukan APK.
- UI agen sekarang hanya perute aturan lokal; daftar spesialis tidak setara dengan arsitektur 21 agen produksi dalam spesifikasi.
- Cuaca tetap simulasi. Tab Berita mengambil headline berbahasa Indonesia dari indeks publik GDELT untuk tema budaya, sosial, politik-kewargaan, keamanan komunitas, lingkungan dan kesiapsiagaan; pembaruan berjalan otomatis saat dibuka dan online, maksimal tiap 15 menit. Waktu di kartu adalah waktu deteksi indeks, bukan selalu waktu terbit; baca laman penerbit dan jangan gunakan headline sebagai peringatan atau sumber keputusan keselamatan.
- Weton, primbon, jodoh dan waktu usaha adalah tradisi budaya, bukan prediksi ilmiah atau penentu nasib.
- Gambar referensi adalah arah visual, bukan sumber fakta sejarah. Klasifikasi/izin aset perlu dicatat sebelum rilis.
- GitHub Pages aktif melalui GitHub Actions. Supabase, cloud AI, paid API, hosted storage, dan layanan sinkronisasi tetap tidak diaktifkan; perubahan layanan tersebut memerlukan persetujuan serta konfigurasi terpisah.

## Pemeriksaan saat ini

- `npm run build` lulus; chunk 3D sekitar 857 KB (~232 KB gzip) dan runtime WebLLM lazy-loaded sekitar 6.14 MB (~2.17 MB gzip); warning bundler >500 KB tetap ada. Pembaca PDF.js dimuat terpisah saat kalender dibuka.
- Pemeriksaan lokal terbaru: `npm run typecheck:test`, `npm test` (20 file / 74 tes), `npm run test:db-contract` (8 kontrak), `npm audit --audit-level=high`, `npm audit --omit=dev --audit-level=high`, `npm run build`, dan `git diff --check` lulus. Build masih memberi peringatan chunk lebih dari 500 KB. Uji jaringan live, Playwright/e2e, lintas perangkat dan audit keamanan menyeluruh belum dilakukan.
- PGlite telah menguji DDL tanpa pemasangan extension `pgcrypto`, seed idempotent, constraints/FK, dan RLS lintas principal pada role non-owner. Validasi migration online dan acceptance native PostgreSQL 15+ tetap terbuka; begitu pula Playwright/e2e, uji Android, dan benchmark kinerja. Detail/batas klaim ada di laporan Fase 2.
