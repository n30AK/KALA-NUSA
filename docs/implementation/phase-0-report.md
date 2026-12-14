# Laporan Fase 0 — Specification & Validation

**Tanggal:** 13 Desember 2026
**Status:** Dokumen baseline dibuat; review pemilik proyek masih diperlukan untuk mengesahkan scope/izin aset.

## Tujuan
Membaca dokumen produk/engineering yang disediakan, membuat matriks requirement-to-module, mencatat konflik/ketergantungan, memilih MVP yang dapat diuji, dan menyusun rancangan arsitektur, ERD, threat model, lingkungan, test plan serta risk register sebelum perubahan kode berikutnya.

## Berkas yang dibuat

- `docs/implementation/00-specification-baseline.md`
- `docs/architecture/decisions-and-dependencies.md`
- `docs/security/threat-model.md`
- `docs/development/environment.md`
- `docs/implementation/mvp-and-test-plan.md`
- `docs/implementation/risk-register.md`
- `docs/design/reference-mapping.md`
- `docs/README.md`

## Fitur yang berfungsi saat ini (baseline repo)

- Prototipe Web React/TypeScript dapat dibangun lokal.
- Kalender 2027, katalog mock, UI multi-agen lokal, 2D/3D dan suara browser tersedia sebagian.
- Kalender PDF lokal tercatat sebagai source; detail klaim/agenda dapat merujuk halaman sumber.
- API, backend, PostgreSQL/SQLite migration, Android, TIME ATLAS penuh, retrieval AI dan live connectors belum tersedia.

Tidak ada mock yang dinyatakan sebagai layanan live. Kalender 2027 diperlakukan sebagai transkripsi sumber, bukan verifikasi legal terpisah.

## Test results

- Baseline sebelum dokumen: `npm run build` lulus pada perubahan kalender terbaru.
- Validasi ad-hoc dataset kalender: 365 tanggal, 0 mismatch pasaran terhadap pola acuan; ada ketidakteraturan Hijriah tertulis PDF 9–11 Agustus yang sudah dicatat di UI/dataset.
- PDF source dapat dilayani secara lokal pada path `/sumber/kalender-2027.pdf`.
- Test suite otomatis, Playwright, Pytest, security tests dan Android tests belum dikonfigurasi atau dijalankan.

## Security review

Threat model awal ditulis; ini bukan audit atau sertifikasi. Tidak ada layanan cloud/berbayar/AI eksternal yang diaktifkan. localStorage diperlakukan sebagai demo tidak aman untuk data sensitif. Izin redistribusi dokumen/gambar perlu ditinjau sebelum deployment publik.

## Biaya dan persetujuan

- Biaya yang timbul pada fase dokumentasi: Rp0.
- Tidak membuat akun, hosted DB, API key, deployment, atau koneksi eksternal.
- Persetujuan berikutnya: review scope fase MVP, izin penggunaan/redistribusi aset, dan setiap aktivasi layanan eksternal (jika kelak diminta).

## Known issues / dependency

- Dokumen roadmap terpisah yang disebut Execution Prompt tidak ditemukan di attachment.
- Repo masih berupa prototipe web; terdapat warning bundle Scene3D yang besar.
- Tak ada unit/e2e test suite untuk fitur UI/calendar saat ini.
- Provenance PDF bukan konfirmasi legal terhadap keputusan pemerintah; anomali tanggal Hijriah dipertahankan verbatim.

## Fase berikutnya

Fase 1: shared domain types + input validation + test foundation, diikuti rancangan/migration skema lokal. Lanjutkan hanya dalam vertical slice calendar → chronology → evidence → API → Web/Time Atlas. Jangan memperluas ke AI/3D/live connectors sebelum sumber, contracts dan acceptance inti lulus.
