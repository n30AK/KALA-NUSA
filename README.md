# KALA NUSA — Nusantara Wisdom Intelligence

**Tagline: Membaca Waktu, Memahami Kehidupan.**

Ini adalah **prototipe Web lokal** KALA NUSA, bukan implementasi produksi seluruh ekosistem Android/Web/AI/backend. Teknologi web saat ini: React, TypeScript, Vite, Tailwind CSS, Three.js dan React Three Fiber. Antarmuka utama menggunakan Bahasa Indonesia.

## Yang tersedia pada prototipe

- Scene R3F memakai panorama 360 bergaya animasi sinematik (fajar/purnama), pulau/air/vegetasi dengan palet cerah dan permukaan lembut, pencahayaan hangat, bayangan, serta enam landmark prosedural. Arah visualnya orisinal—bukan tiruan karya studio tertentu—dan berlabel visualisasi artistik, bukan rekonstruksi arkeologis atau representasi lengkap 12 wilayah budaya; fallback 2D tetap tersedia.
- File PDF kalender 2027 yang ditampilkan langsung diberi 53 lingkaran emas pada semua tanggal yang berada di kolom Jumat (termasuk 1 Januari 2027). Viewer dan isi teks PDF tidak disusun ulang; salinan PDF asli tanpa tanda dipertahankan di `docs/sources/kalender-2027-original.pdf`. Nilai Hijriah/Jawa tetap mengikuti transkripsi sumber; Hijriah di luar 2027 memakai fallback Intl berlabel aproksimasi.
- Perpustakaan Almanak memuat 160 literasi pertanyaan lintas generasi dalam 16 kelompok, dapat dicari/disaring, dan menghubungkan pertanyaan ke panduan Observatorium. Kartu adalah agenda belajar, bukan temuan sejarah; belum ada katalog naskah primer terverifikasi atau kutipan yang dikarang.
- Observatorium menampilkan penjelasan terkait pertanyaan terpilih, panduan memeriksa tanda sejarah dan indikator masa kini, kalkulator tanggal weton/pasaran dengan provenance, kolom mangsa manual (bukan kalkulasi), langkah mitigasi, dan catatan refleksi musik. Catatan pengamatan lokal berstatus belum diverifikasi; belum ada feed live, dan localStorage bukan secure storage/backup.
- AI Companion dapat memakai model bahasa Qwen2.5 1.5B quantized melalui WebLLM/WebGPU sebagai paket opsional 1–3 GB. Pengguna harus membuka model card, mengonfirmasi syarat, lalu menekan unduh/muat. Weights tidak ada di Git/installer web; setelah cache browser terisi, inferensi model dan 21 peran spesialis berjalan lokal. Tanpa model, companion tetap membalas sapaan/percakapan umum, memberi afirmasi kontekstual, dan menjawab beberapa kartu pengetahuan dasar offline; cakupan pengetahuan tanpa model terbatas dan jawaban yang tak dikenal dinyatakan terus terang. Model dapat salah; tidak ada web search/chat API live.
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

Memerlukan Node.js 20+. Tidak ada layanan chat berbayar/hosted yang dipakai; unduhan bobot model opsional memerlukan internet sekali saat pemasangan. **Jangan masukkan data rahasia atau pribadi nyata** ke demo.

## Dokumentasi spesifikasi dan keputusan

Lihat [docs/README.md](docs/README.md) untuk deliverable awal sesuai dokumen yang diberikan:

- Requirement traceability matrix dan gap repo.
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

- Aplikasi belum memiliki FastAPI, PostgreSQL yang terpasang, SQLite Android, autentikasi, sinkronisasi, TIME ATLAS penuh atau native Android. Artefak DDL/Alembic lokal tersedia tetapi belum dijalankan/divalidasi pada PostgreSQL.
- UI agen sekarang hanya perute aturan lokal; daftar spesialis tidak setara dengan arsitektur 21 agen produksi dalam spesifikasi.
- Cuaca/berita bukan data live. Jangan gunakan untuk keputusan keselamatan.
- Weton, primbon, jodoh dan waktu usaha adalah tradisi budaya, bukan prediksi ilmiah atau penentu nasib.
- Gambar referensi adalah arah visual, bukan sumber fakta sejarah. Klasifikasi/izin aset perlu dicatat sebelum rilis.
- Tidak ada Supabase, cloud AI, paid API, hosted storage atau deployment yang diaktifkan. Memerlukan persetujuan terpisah.

## Pemeriksaan saat ini

- `npm run build` lulus; chunk 3D sekitar 857 KB (~232 KB gzip) dan runtime WebLLM lazy-loaded sekitar 6.14 MB (~2.17 MB gzip); warning bundler >500 KB tetap ada. Pembaca PDF.js dimuat terpisah saat kalender dibuka.
- `npm test`: 46 test lulus (13 domain, 5 kalender, 2 anotasi PDF, 3 integrasi database PGlite/WASM, 5 almanak, 2 registry agen, 2 literasi lintas generasi, 1 kapsul, 3 sesi audio/katalog musik, 5 percakapan umum, 2 memori chat, 2 routing model lokal, 1 PWA offline). `npm run test:db-contract`: 8 static contract tests lulus.
- PGlite telah menguji DDL tanpa pemasangan extension `pgcrypto`, seed idempotent, constraints/FK, dan RLS lintas principal pada role non-owner. Validasi migration online dan acceptance native PostgreSQL 15+ tetap terbuka; begitu pula Playwright/e2e, uji Android, dan benchmark kinerja. Detail/batas klaim ada di laporan Fase 2.
