# Baseline Spesifikasi & Traceability — KALA NUSA

**Status:** Deliverable pertama / baseline sebelum perubahan kode berikutnya
**Diperbarui:** 13 Desember 2026
**Produk:** KALA NUSA — Nusantara Wisdom Intelligence
**Tagline:** Membaca Waktu, Memahami Kehidupan.

## Dokumen yang ditelaah

| Dokumen terlampir | Cakupan |
|---|---|
| `KALA NUSA MASTER DEVELOPMENT PROMPT.pdf` (10 hlm.) | Visi, modul, platform, 21 agen, etika, keamanan, fase dan Definition of Done |
| `KALA NUSA PRODUCT & ENGINEERING BLUEPRINT v1.2.pdf` (7 hlm.) | Lapisan produk, domain, performa, struktur repo, MVP dan acceptance |
| `KALA NUSA TECHNICAL SPECIFICATION PACK v1.0.pdf` (30 hlm.) | Arsitektur, ERD, API, kontrak agen, UI, 3D, keamanan, task breakdown dan acceptance |
| `NUSANTARA MASTER CHRONOLOGY v1.pdf` (7 hlm.) | Sistem waktu, anchor, model tanggal, ketidakpastian, status verifikasi dan batas wilayah |
| `KALA NUSA DATABASE & DATA GOVERNANCE BLUEPRINT v1.0.pdf` (6 hlm.) | Domain data, provenance, grade bukti, ingestion, keamanan dan retensi |
| `KALA NUSA MULTI-AGENT INTELLIGENCE BLUEPRINT v1.0.pdf` (3 hlm.) | 21 spesialis/Orchestrator, kontrak hasil, routing, konflik dan evaluasi |
| `KALA NUSA TIME ATLAS UI UX BLUEPRINT v1.0.pdf` (4 hlm.) | Navigasi, tampilan desktop/mobile, mode eksplorasi, detail peristiwa dan aksesibilitas |
| `KALA NUSA IMPLEMENTATION EXECUTION PROMPT.pdf` (2 hlm.) | Deliverable sebelum coding, aturan otorisasi, urutan implementasi dan format laporan |
| Aset gambar referensi (`time atlas.jpg`, `ux ui 1–3.jpg`, lima ilustrasi zona) | Arah visual saja; bukan sumber fakta sejarah atau data produk |

**Kesenjangan input:** execution prompt merujuk dokumen `IMPLEMENTATION ROADMAP`, tetapi berkas terpisah tersebut tidak ada dalam lampiran. Urutan kerja di bawah diturunkan dari urutan eksplisit pada execution prompt, master prompt dan technical pack; tidak mengasumsikan isi roadmap yang tidak tersedia.

## Ringkasan kondisi repo saat baseline

| Area | Kondisi yang ada | Penilaian |
|---|---|---|
| Web | React 18, TypeScript, Vite, Tailwind; build lokal tersedia | Fondasi prototipe; bukan implementasi seluruh platform |
| Kalender | Mesin tanggal dan transkripsi kalender 2027; PDF sumber ditautkan | Perlu fixture/tes otomatis dan audit hasil transkripsi |
| Kronologi / TIME ATLAS | Ada ringkasan Tiga Era, belum ada model rentang/ketidakpastian, katalog bukti, peta/timeline berfilter | Belum memenuhi spesifikasi TIME ATLAS |
| Pengetahuan/manuskrip | Katalog lokal placeholder | Bukan arsip atau transkripsi terverifikasi |
| Agen | Perute aturan lokal dan dataset contoh | Bukan LLM, RAG, API, atau orkestrasi multi-agen nyata |
| Lingkungan | Cuaca simulasi; feed berita memakai indeks headline GDELT saat online | Headline diberi waktu deteksi indeks dan tautan penerbit; bukan ringkasan/validasi editorial atau peringatan resmi |
| Jagat Leluhur | Scene R3F, navigasi ruang/2D | Scene prototipe; belum 12 wilayah, first/third-person, player/NPC/streaming aset GLB |
| Suara | Browser STT/TTS jika didukung | Adaptor perangkat; tidak ada persona suara/AI backend; audio mentah tidak disimpan |
| Data pribadi | Profil, jurnal, pengingat, chat di localStorage | Demo lokal tanpa akun; bukan penyimpanan aman untuk produksi |
| Backend/database | Belum ada FastAPI, PostgreSQL, SQLite Android, migration atau API | Belum diimplementasikan |
| Android | Belum ada proyek Kotlin/Compose | Belum diimplementasikan |
| QA | `npm run build` lulus; test runner/unit/e2e belum disediakan | Build bukan bukti acceptance fitur |
| Layanan eksternal | Tidak ada API live/hosted DB yang aktif | Pertahankan; tanpa izin eksplisit tidak menambah koneksi atau deployment |

## Progress setelah snapshot baseline

Setelah mencatat snapshot di atas, Deliverable Fase 0 dibuat dan Fase 1 menambahkan kontrak/validator domain serta test foundation. Lihat [Laporan Fase 0](phase-0-report.md) dan [Laporan Fase 1](phase-1-report.md). Implementasi database/migration, chronology catalog, backend, Android, TIME ATLAS penuh, multi-agent nyata dan konektor tetap belum tersedia.

## Requirement-to-module matrix

Status: **Ada** = prototipe sudah ada, **Parsial** = sebagian saja, **Belum** = belum ada, **Dokumen** = target desain/kontrak, bukan klaim fitur selesai.

| ID | Kebutuhan dari spesifikasi | Modul/kontrak target | Status repo | Uji penerimaan minimum |
|---|---|---|---|---|
| KN-PROD-01 | Web dan Android, offline-first, local-first, cloud-optional, target biaya Rp0 | `apps/web`, `apps/android`, adapters | Web ada; Android belum | Web tetap berguna offline; aplikasi Android dapat dibangun; tidak ada layanan berbayar aktif |
| KN-CAL-01 | Gregorian, Hijriah, Jawa, weton/pasaran; metode, versi, provenance; tanggal hasil vs penetapan resmi | `calendar-engine`, `calendar` | Parsial; 2027 bersumber PDF | Fixture kalender diketahui lulus; sumber dan metode tampil; nilai resmi dan hasil hitung dibedakan |
| KN-CAL-02 | Kalender Saka Bali/Sunda dan kalender lain modular, konversi dua arah hanya jika tersedia/tervalidasi | adapter kalender per sistem | Belum | Konversi tak tervalidasi menghasilkan status “belum tersedia”, bukan tebakan |
| KN-CHRON-01 | Waktu geologi hingga kontemporer dan skenario; rentang tanggal, metode, ketidakpastian | `chronology-engine` | Belum | Dapat menyimpan tanggal pasti/rentang/minimum age/unknown tanpa memaksakan tanggal harian |
| KN-HIST-01 | Situs, peristiwa, tokoh, artefak, prasasti, migrasi, jaringan perdagangan dan lingkungan | `history`, `knowledge`, `evidence` | Placeholder terbatas | Tiap klaim dapat membuka sumber, jenis klaim, versi dan status verifikasi |
| KN-ATLAS-01 | TIME ATLAS: PAST/PRESENT/FUTURE/CONNECT, peta/timeline, filter, compare, detail & sumber | `time-atlas` | Belum; hanya Three Era ringkas | Filter dan pemilihan item benar-benar mengubah data; detail menampilkan sumber, metode, uncertainty |
| KN-WORLD-01 | Jagat Leluhur 12 zona, navigasi keyboard/mouse/touch, portal, NPC, tur, 2D, adaptif | `world-3d` | Parsial; scene R3F 6 entry | Zona dapat dijelajahi/diakses tanpa 3D; tidak ada dead-end; label rekonstruksi dan lisensi aset |
| KN-VOICE-01 | Sang Pamomong, STT→intent→Orchestrator→validasi→TTS; kontrol privasi | `voice-companion` | Parsial; browser STT/TTS | Tidak listening terus-menerus; izin jelas; no raw audio retention default; persona tidak mengaku leluhur |
| KN-AI-01 | Orchestrator dan 20 spesialis; output terstruktur, sources, uncertainty, conflicts, limitations, version | `ai-agents` | Parsial; 12 kartu/perute lokal | Hasil demo jelas lokal; no fabricated sources; routing/evaluasi tercatat; konflik dipertahankan |
| KN-ENV-01 | Cuaca/gempa/tsunami/volcano/flood/landslide/drought/climate/astronomy/ecosystem dari sumber sah | `intelligence`, connectors | Simulasi UI saja | Mock diberi label; data live hanya muncul setelah konektor, sumber dan timestamp tervalidasi |
| KN-PLAN-01 | Jurnal, reminders, bookmarks, daftar bacaan, preferensi, hapus/export | `planning`, `personal` | Parsial; localStorage journal/reminders/profile | Isolasi data demo dan kontrol hapus/export; tidak mengirim data tanpa persetujuan |
| KN-DATA-01 | Domain publik, riset, pribadi terpisah; metadata sumber, lisensi, versi, status, audit, migration/export | database/data contracts | Belum | Migration reproducible, constraints, seed tests, export; source status tak dinaikkan otomatis |
| KN-SEC-01 | Least privilege, validasi, RLS (bila relevan), audit, consent, backup/restore, secret management | `security`, backend | Belum | Uji unauthorized, cross-user isolation, secret scanning, restore test sebelum release |
| KN-UX-01 | Bahasa Indonesia, aksesibilitas, mode hemat data, desktop/mobile, 2D fallback | design system/web | Parsial | Keyboard/screen-reader/focus, responsive device tests, mode 2D berfungsi |
| KN-TEST-01 | Unit, integration, e2e, security, performance, Android instrumentation | `tests/` | Belum | Perintah tes berulang dan hasil dilaporkan; jangan klaim pass tanpa dijalankan |
| KN-COST-01 | Tidak mengaktifkan cloud/paid API/deployment tanpa persetujuan | konfigurasi & adapters | Sesuai saat ini | Review dependensi/config; biaya Rp0 dan no external side effect |

## Konflik, ketergantungan, dan keputusan baseline

1. **Ruang lingkup 5 ruang vs 12 zona.** Prototipe awal meminta lima lingkungan utama; Master/Technical Spec menetapkan 12 wilayah/ruang Jagat Leluhur. Keputusan: lima ruang adalah pintu/pola navigasi pengalaman awal; 12 wilayah merupakan target dunia penuh dan dikirim bertahap. Jangan mengklaim 12 zona telah selesai.
2. **Urutan implementasi.** UI prototipe sudah mendahului backend; execution prompt/technical pack mensyaratkan foundation → shared contracts → schema/migrations → kalender → chronology → evidence → backend → web → TIME ATLAS → Android → AI → 3D → voice → integrations. Keputusan: pertahankan UI sebagai demo lokal, tetapi pekerjaan berikutnya masuk ke fondasi kontrak/data/tes; jangan memperluas mock UI sebelum acceptance inti bisa dibuktikan.
3. **AI nyata vs zero-cost/no-service.** Dokumen mengizinkan adapter lokal dan cloud opsional, namun melarang layanan berbayar/eksternal tanpa izin. Keputusan: orchestrator saat ini deterministic/local; UI menyatakannya dengan jelas. Tidak ada klaim LLM/RAG sampai adapter dan sumber tervalidasi tersedia.
4. **Database target vs demo offline.** PostgreSQL modular monolith adalah target server, SQLite target Android; localStorage hanya demo. Keputusan: tidak menyambungkan Supabase atau database hosted sekarang. Skema dan migrasi lokal dirancang sebelum API; data pribadi tetap minim dan tidak diperlakukan sebagai secure storage.
5. **Sumber dokumen vs status kebenaran.** PDF kalender menyebut Ditjen Bimas Islam RI pada footer; itu provenance salinan pengguna, bukan audit legal mandiri. Status: `SOURCE_IDENTIFIED`/review, bukan klaim keputusan pemerintah yang telah diverifikasi. Anomali angka Hijriah 9–11 Agustus dipertahankan dan dicatat.
6. **Kronologi lintas waktu.** Angka BP, cal BP, BCE/CE, tahun astronomis, tanggal harian dan rentang tidak boleh disamakan. Keputusan: simpan `date_type`, unit, metode, calendar system, range dan uncertainty; jangan buat tanggal harian untuk masa prasejarah.
7. **Aset visual.** Gambar referensi menunjukkan komposisi planet/timeline/dashboards dan ilustrasi situs; bukan bukti historiografi. Semua aset perlu metadata sumber, lisensi dan klasifikasi rekonstruksi sebelum dipakai sebagai klaim faktual atau rilis publik.
8. **Roadmap lampiran tidak ada.** Implementasi mengikuti urutan eksplisit dua dokumen teknis dan execution prompt; roadmap terpisah tetap dependency yang belum diberikan.

## Batas klaim

Dokumen ini adalah rencana/traceability baseline, bukan sertifikasi keamanan, validasi historiografi, kesiapan produksi, atau pernyataan semua kriteria telah lulus. Aplikasi saat ini tetap prototipe Web lokal; acceptance yang belum diuji ditandai belum.
