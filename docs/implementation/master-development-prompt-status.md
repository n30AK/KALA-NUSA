# Status pelaksanaan — KALA NUSA Master Development Prompt

**Tanggal review:** 2026-12-13
**Tujuan:** memisahkan komponen yang sudah tersedia, prototipe parsial, dan pekerjaan belum dimulai berdasarkan urutan Fase 0–12 pada prompt. Status ini tidak menyamakan mock atau schema draft dengan fitur selesai.

## Pekerjaan yang diselesaikan pada kelanjutan review ini

- PDF 10 halaman `KALA NUSA MASTER DEVELOPMENT PROMPT.pdf` dibaca ulang seluruhnya.
- Menambahkan lima test mesin kalender deterministik untuk kelengkapan 365 tanggal 2027, metadata sumber/halaman, nilai contoh, anomali Hijriah 9–11 Agustus yang dipertahankan, fallback berlabel, serta transparansi hitung neptu/primbon. **Tampilan PDF Kalender 2027 tidak diubah dalam pekerjaan ini.**
- Menambahkan uji integrasi ephemeral berbasis PostgreSQL WASM/PGlite: seluruh 67 tabel DDL selain statement pemasangan `pgcrypto`, seed dua kali, satu rentang dan foreign key invalid ditolak, serta jurnal RLS diuji lintas dua principal dengan role non-owner.
- Mengembangkan Perpustakaan dan Observatorium menjadi alur almanak: PDF kalender sebagai sumber yang tercatat, pertanyaan riset berstatus terbuka, pengamatan lokal dengan sumber/metode wajib dan status belum diverifikasi, serta ekspor JSON. Rancangan dan batas klaim dijelaskan di `docs/product/almanac-model.md`.
- Tampilan PDF Kalender tidak diubah.
- Menambahkan siklus pengetahuan AI di Perpustakaan: sumber terdaftar/berizin, versi baru menunggu review, tak ada klaim otomatis naik menjadi VERIFIED. Pembaruan otomatis lintas sumber belum aktif.
- Menambahkan registry metadata 21 agen dan runtime multi-peran lokal opsional via WebLLM + Qwen2.5 1.5B Q4 (WebGPU). Paket tidak dibundel; pengguna secara eksplisit harus membuka model card/mengonfirmasi syarat dan mengunduh ke cache browser (sasaran 1–3 GB). Inferensi setelah itu lokal; belum dites pada GPU/Android fisik dan weights tidak masuk repo.
- Penambahan lanjutan: katalog 25 komposisi instrumental sintetis, masing-masing dengan durasi putar minimum 180 detik, dihasilkan langsung oleh osilator Web Audio (tanpa sampel/stream pihak ketiga). Katalog dan generator di-cache sebagai kode app-shell; audio tidak diunduh massal. Nuansa budaya adalah interpretasi, bukan rekaman autentik atau rekonstruksi musik tradisional. Lisensi distribusi publik tetap perlu ditetapkan pemilik proyek.
- Menambahkan 160 pertanyaan literasi lintas generasi dalam 16 kelompok; tombol menuju Observatorium membuka panduan sejarah, tanda yang perlu dicari, pembandingan indikator kini, hitung weton bertanda provenance, mitigasi, dan batas refleksi musik. Belum ditautkan ke arsip sejarah per kejadian atau sumber live.
- Menambahkan kontrol memori percakapan lokal opt-in (maksimum 100 pesan), hapus riwayat, routing tindak lanjut, pemilih TTS sistem/kecepatan, serta preview klip intro manusia milik pengguna yang hanya diputar lokal sementara. Jawaban dinamis non-sintetis masih memerlukan narasi/model suara berizin.
- Menambahkan lingkaran emas langsung ke file PDF kalender aktif pada 53 tanggal yang berada di kolom Jumat; viewer tetap menampilkan PDF yang sama dan UI pembacanya tidak diubah. Salinan PDF sumber tanpa anotasi dipertahankan di `docs/sources/kalender-2027-original.pdf`. Angka tanggal dan data kalender sumber tidak dikoreksi.
- Test suite kini 46 Vitest tests; 8 static contract checks tetap terpisah. Supabase project yang disediakan telah diperiksa: skema aplikasi dan riwayat migration kosong; belum ada migration diterapkan karena DDL saat ini dirancang untuk PostgreSQL lokal dan kebijakan RLS memakai principal context khusus, bukan integrasi Supabase Auth. Tidak ada akun atau data pengguna yang dibuat; unduhan weights opsional hanya oleh pengguna setelah persetujuan UI.


## Status fase dan modul

| Fase / modul dalam prompt | Status repo | Bukti / batas yang diketahui |
|---|---|---|
| Fase 0 — Specification and validation | **Selesai sebagai dokumentasi baseline** | PDF spesifikasi ditelaah; baseline, risk register, security/architecture docs dan rencana test tersedia. Bukan persetujuan desain final atau audit keamanan. |
| Fase 1 — Repository & environment | **Parsial** | Web React/TypeScript/Vite dapat dibangun. Domain contracts/validation dan test tersedia. Belum ada aplikasi Android/Kotlin, backend Python, atau environment full-stack. |
| Fase 2 — Database & deterministic calendar | **Parsial; acceptance native masih menghalangi lanjut fase** | DDL/Alembic, fixture, ERD, OpenAPI starter, engine kalender lokal dan tests tersedia. PGlite menguji SQL/seed/constraint/FK/RLS pada PostgreSQL WASM; statement extension `pgcrypto` dikecualikan. Alembic online, extension, dan server PostgreSQL native 15+ belum diuji. Data kalender valid yang saat ini tersedia adalah tahun 2027 dari PDF; kalender regional tanpa ruleset/sumber tervalidasi tidak boleh dikarang. |
| Fase 3 — Chronology & evidence catalog | **Belum diimplementasikan sebagai alur aplikasi** | Skema chronology, sources, evidence, dan hubungan sudah dirancang; belum ada repository/API, catalog yang diisi klaim sejarah bersumber dan ditinjau, atau riwayat revisi yang berjalan end-to-end. |
| Fase 4 — Backend API & identity | **Belum dimulai** | OpenAPI 3.1 starter tervalidasi sintaks, tetapi belum ada FastAPI, REST service, login, otorisasi, atau koneksi database aplikasi. |
| Fase 5 — Web application | **Prototipe parsial** | Perpustakaan menampilkan metadata sumber, 160 literasi lintas generasi dengan pencarian/filter, serta siklus review AI. Observatorium menampilkan panduan terkait pertanyaan, perhitungan weton bertanda provenance, dan mitigasi; menerima catatan lokal/ekspor JSON. Ada dua musik sintetis lokal dan PWA precache setelah koneksi awal; memori chat opt-in. Belum ada arsip sejarah per kejadian, feed live, sinkronisasi, atau penyimpanan sensitif. |
| Fase 6 — Android | **Belum dimulai** | Tidak ada proyek Kotlin/Jetpack Compose, local DB Android, atau instrumentation test. |
| Fase 7 — AI orchestrator & agents | **Runtime model lokal opsional; belum acceptance** | WebLLM + paket Qwen2.5 1.5B Q4 dipasang hanya setelah consent dan unduhan 1–3 GB; inferensi multi-peran hingga dua spesialis + ORCHESTRATOR di browser/WebGPU. Tanpa paket: routing aturan. Belum diuji perangkat fisik/benchmark, model card wajib direview pengguna, tidak ada RAG korpus/refresh otomatis/live source. |
| Fase 8 — Jagat Leluhur 3D | **Eksplorasi artistik parsial** | Scene memakai panorama 360 fajar/malam berbintang dan material, riak air, vegetasi, kontur pulau, serta pencahayaan yang diarahkan ke tampilan fotorealistik; enam landmark tetap geometri prosedural. Ini visualisasi artistik, bukan rekonstruksi arkeologis tervalidasi. Belum ada 12 wilayah budaya, aset rekonstruksi terverifikasi, avatar, NPC, tur, portal, streaming asset/LOD. Chunk 3D sekitar 856 KB (~232 KB gzip) masih diberi peringatan bundler. |
| Fase 9 — TIME ATLAS | **Belum dimulai** | Belum ada peta/timeline interaktif terhubung ke entri sejarah bersumber. |
| Fase 10 — Voice companion | **Parsial sebagai fitur browser** | Web Speech API dipakai bila tersedia; TTS sistem dapat dipilih, klip intro manusia milik pengguna hanya diputar lokal, jawaban dinamis tetap TTS. Musik sintetis dan model bahasa opsional dapat digunakan offline setelah cache awal; STT offline tidak dijamin. |
| Fase 11 — Environment intelligence | **Mock lokal saja** | Data lingkungan ditandai simulasi; belum ada feed live lembaga, pengukuran risiko, atau sistem peringatan. Tidak ada prediksi tanggal/jam bencana. |
| Fase 12 — Security, performance & acceptance | **Parsial** | Threat model, validasi domain, static checks, dan PGlite RLS test ada. Belum ada server-native PostgreSQL/ASVS/MASVS review, Playwright, Android instrumentation, benchmark performa, backup/restore drill, atau security assessment menyeluruh. |

### Status modul produk secara ringkas

- **Home:** dashboard/prototype dengan ringkasan dan ruang navigasi; data operasional belum lengkap.
- **Multi-calendar:** PDF kalender 2027 dan transkripsinya tersedia; algoritme di luar dataset berlabel fallback/aproksimasi. Saka Bali, Sunda, konversi dua arah, dan kalender 25 tahun belum tervalidasi/diimplementasikan. Jangan menambah nilai yang tidak ada sumbernya.
- **Nusantara Master Chronology:** skema ada; katalog berisi klaim dan provenance yang ditinjau belum tersedia.
- **TIME ATLAS / Time & History Intelligence:** belum tersedia sebagai fitur yang teruji; jangan menyamakan similarity dengan sebab-akibat.
- **Jagat Leluhur:** hanya scene eksploratif dan fallback 2D; wilayah/fitur penuh belum ada.
- **Sang Pamomong:** bukan sistem AI; yang ada hanya kemampuan suara browser terbatas.
- **Environment & Natural Intelligence:** hanya data simulasi dengan label.
- **Personal Knowledge & Planning:** demo localStorage, bukan secure storage; jangan masukkan data sensitif/nyata.
- **AI Multi-Agent:** spesifikasi/registri konseptual lebih maju daripada implementasi.

## Urutan kerja yang harus dijaga

1. **Tutup Fase 2 pada PostgreSQL native lokal 15+**: jalankan Alembic upgrade, rerun/no-op, seed dua kali, introspeksi schema/constraint, uji extension, dan RLS dengan role non-owner/principal berbeda. PGlite WASM adalah coverage tambahan, bukan pengganti acceptance ini.
2. Pertahankan calendar data tepat pada provenance sumber; perluas hanya setelah data/ruleset dan otoritas kalender tersedia serta ditinjau.
3. Setelah Fase 2 native lolos, mulai Fase 3 melalui sumber/evidence dan chronology MVP yang kecil, dengan uji rentang/ketidakpastian dan revisi.
4. Implementasikan fase berikutnya sesuai dependency map; jangan melompati security/data validation demi AI, 3D, voice, atau live integration.

**Pembatasan yang tetap berlaku:** jangan membuat hosted database, account, repository, layanan berbayar, konektor live, atau deployment tanpa persetujuan terpisah. UI kalender PDF yang telah dikerjakan tetap dipertahankan apa adanya.

## Update setelah review cakupan dan kesiapan rilis

- Katalog pertanyaan berkembang dari 160 menjadi 200 item di 20 ranah; budaya, politik-kewargaan, relasi sosial, dan keamanan komunitas ditampilkan di awal. Ini pertanyaan belajar, belum review ahli/komunitas atau sumber per item.
- Observatorium kini mengakhiri kartu dengan refleksi editorial dan langkah kecil yang diberi label bukan kutipan, verifikasi, terapi, sebab-akibat atau ramalan.
- Retrieval AI mengekstrak istilah topik dan memfilter judul/ringkasan relevansi Wikipedia/Crossref; tes khusus menolak judul metadata tak terkait. Tetap sumber sekunder/metadata, dan koneksi nyata belum diuji menyeluruh.
- Tab Berita tetap indeks headline GDELT, dengan label belum diverifikasi redaksi; bukan feed alert resmi.
- `docs/release-readiness.md` mencatat gerbang GO/NO-GO untuk uji device/accessibility/network/security/legal/support. Status peluncuran komersial publik tetap NO-GO hingga gerbang eksternal itu ada bukti dan disetujui.
- Pemeriksaan kode saat update ini: typecheck dan unit/integration suite lulus; uji jaringan live, audit keamanan/hukum, device matrix, dan Playwright/E2E tetap belum tersedia.
