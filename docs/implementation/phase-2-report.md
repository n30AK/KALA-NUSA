# Laporan Fase 2 — Foundation Database & Kontrak API

**Status: artefak awal tersedia; acceptance database belum selesai.**

## Selesai pada repo lokal

- Draft schema PostgreSQL disimpan sebagai `database/sql/0001_initial_schema.sql`, dengan schema domain terpisah, foreign keys/checks, provenance, chronology berupa rentang, data personal private, audit/ingestion, index, dan RLS pada tabel owner-scoped.
- DDL dibungkus menjadi revision Alembic `0001_initial_schema`; `requirements-db.txt`, `alembic.ini` dan environment Alembic disediakan. Downgrade revision sengaja menolak drop otomatis.
- `database/sql/0001_initial_schema_down.sql` tersedia sebagai rollback manual yang destruktif dan memuat peringatan backup/persetujuan.
- Seed lokal opsional dipisah di `database/seeds/0001_demo.sql`. Fixture tidak membuat principal, tidak menandai klaim verified dan menegaskan bukan fakta sejarah. Taxonomy kategori yang kompatibel dari unggahan pengguna direkonsiliasi sebagai label saja.
- Dua file SQL unggahan telah dibandingkan dan diringkas dalam `docs/implementation/sql-upload-reconciliation.md`; DDL baseline yang lebih lengkap dipertahankan, sedangkan kategori `GEO/CLM/DIS/CIV/CUL/ECO/AST` dan notasi rentang demo yang sesuai diadopsi ke seed.
- ERD `docs/architecture/database-erd.md` dihasilkan dari DDL; saat ini mencatat 67 tabel dan 113 foreign key.
- OpenAPI 3.1 starter ada di `docs/api/openapi-v1.yaml`. Ini kontrak rancangan; belum ada backend FastAPI.
- Panduan penggunaan/migration/acceptance: `docs/implementation/database-migration-guide.md`.
- Static contract checks pada `tests/database/test_schema_contract.py`, dapat dijalankan dengan `npm run test:db-contract`.
- Uji integrasi sementara berbasis PostgreSQL WASM lokal (`@electric-sql/pglite`, dev-only) menjalankan DDL kecuali pemasangan extension `pgcrypto`, mengaplikasikan seed dua kali, dan menguji constraint, FK, serta RLS lintas-principal. Tidak membuka koneksi/layanan eksternal.
- Uji mesin kalender deterministik ada di `tests/unit/calendar-engine.test.ts`; tampilan PDF kalender tidak diubah dalam pekerjaan ini.

## Pemeriksaan yang benar-benar dilakukan

- `npm test`: 46 tests lulus — 13 validasi domain, 5 mesin kalender, 2 kisi hari-pekan kalender, 3 integrasi database PGlite, 5 uji almanak, 2 registry agen, 2 literasi lintas generasi, 1 kapsul, 3 sesi audio/katalog komposisi, 5 percakapan umum, 2 memori chat, 2 routing model lokal, dan 1 PWA offline.
- `npm run typecheck:test`: lulus.
- `npm run build`: lulus; chunk Scene3D 856.72 kB (~231.92 kB gzip) dan runtime WebLLM lazy-loaded sekitar 6.14 MB (~2.17 MB gzip); warning bundler >500 kB tetap ada.
- `npm run test:db-contract`: 8 static contract tests lulus.
- Instalasi tool Alembic lokal pada virtualenv repository berhasil.
- `.venv/bin/alembic heads`: menghasilkan `0001_initial_schema (head)`.
- `.venv/bin/alembic upgrade head --sql`: berhasil menghasilkan preview SQL offline 978 baris.
- `git diff --check`: lulus pada pemeriksaan terakhir.
- `openapi-spec-validator 0.7.2 docs/api/openapi-v1.yaml`: spesifikasi lolos validasi OpenAPI.

## Belum dibuktikan / belum selesai

- Native PostgreSQL 15+ dan migration Alembic online belum dijalankan; server/psql tidak tersedia. PGlite menjalankan PostgreSQL WASM, tetapi bukan pengganti validasi terhadap server PostgreSQL native.
- Pada uji PGlite, statement pemasangan extension `pgcrypto` sengaja dilewati karena extension itu tidak dikemas. DDL lainnya, seed dua kali, constraint rentang, FK, dan RLS menggunakan role non-owner telah diuji di WASM; instalasi extension dan kompatibilitas operasional native masih perlu diuji.
- OpenAPI sudah lulus validasi parser spesifikasi, tetapi belum dipetakan ke backend, atau diuji dengan client.
- Model awal cukup luas; perlu review domain/security dan migration slicing sebelum menganggap semua kolom siap produk. Migration 0002–0011 hanyalah rencana tertulis, bukan file migration.
- Belum ada database, user/role DB, akun aplikasi, hosted service, atau deployment yang dibuat.

## Kriteria sebelum menutup milestone database

Ikuti checklist `docs/implementation/database-migration-guide.md`; khususnya wajib menjalankan PostgreSQL 15+ lokal baru, upgrade dua kali/no-op, uji FK/check/seed, uji RLS dengan role non-owner dan principal berbeda, dan review OpenAPI/backend consistency. Jangan menyebut foundation tervalidasi sebelum gerbang tersebut lulus.
