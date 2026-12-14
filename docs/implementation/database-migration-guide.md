# Panduan skema database lokal

## Status

Artefak ini adalah foundation DDL PostgreSQL 15+ untuk database lokal. Migration Alembic, seed demo, ERD, dan kontrak OpenAPI starter telah disiapkan; **belum** diuji terhadap server PostgreSQL karena `psql`, server PostgreSQL, dan Alembic tidak tersedia saat pemeriksaan lingkungan. API backend juga belum diimplementasikan. Pemeriksaan statis bukan bukti bahwa DDL dapat dieksekusi.

## Persiapan di mesin lokal

1. Siapkan PostgreSQL lokal versi 15 atau lebih baru dan database kosong `kala_nusa` secara lokal. Jangan arahkan `DATABASE_URL` ke hosted/production.
2. Buat environment Python tersendiri dan pasang `requirements-db.txt`.
3. Atur `DATABASE_URL` untuk kredensial lokal menggunakan mekanisme environment/secret manager lokal; jangan commit kredensial.
4. Jalankan `alembic upgrade head` dari root repo.
5. Bila fixture memang diperlukan untuk pengujian lokal, jalankan `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/seeds/0001_demo.sql` secara manual setelah migrasi.
6. Jalankan acceptance/security tests sebelum menandai database siap.

Upgrade migration tidak menjalankan seed secara otomatis. Seed menciptakan registry dan satu event fiktif untuk smoke test; tidak membuat principal pengguna dan tidak menyatakan fakta sejarah. Jalankan hanya pada database disposable/test.

## Kebijakan perubahan dan rollback

- `database/sql/0001_initial_schema.sql` adalah sumber DDL untuk revision `0001_initial_schema`. Jangan mengedit revision yang sudah diterapkan pada database bersama; buat revision baru untuk perubahan selanjutnya.
- `alembic downgrade` revision 0001 sengaja ditolak karena rollback menghapus data. `database/sql/0001_initial_schema_down.sql` adalah skrip destruktif, bukan rollback otomatis: gunakan hanya setelah backup dan persetujuan eksplisit untuk database disposable.
- Rencana berikut masih rencana, bukan migration yang sudah dibuat: 0002 kalender tervalidasi + provenance dataset; 0003 kontrak chronology/evidence; 0004 katalog situs/peristiwa; 0005 indeks pencarian; 0006 pemisahan role dan grants; 0007 cakupan RLS tambahan setelah threat review; 0008 ingestion/audit; 0009 personalisasi lokal; 0010 revisi indeks/performa berbasis benchmark; 0011 hardening dan verifikasi upgrade/rollback pada salinan data.
- Tidak ada role login PostgreSQL, akun aplikasi, hosted DB, konektor live, atau layanan berbayar yang dibuat oleh artefak ini. RLS mengandalkan backend mengatur `app.principal_id` pada transaksi serta menggunakan role non-owner dengan grants minimum.

## Acceptance checklist sebelum penggunaan

- [ ] `alembic upgrade head` sukses pada PostgreSQL 15+ lokal yang baru.
- [ ] `alembic current` menunjukkan `0001_initial_schema` dan rerun upgrade tidak mengubah skema.
- [ ] Relasi FK, constraint check, schema, indeks, dan extension `pgcrypto` terverifikasi via introspeksi katalog.
- [ ] Fixture dapat dimasukkan dua kali tanpa duplikasi (idempotensi) dan tetap berlabel DEMO/unreviewed.
- [ ] Uji rentang chronology, BCE/astronomical year, aging scale, provenance, dan hubungan sumber berjalan.
- [ ] Uji silang dua principals memastikan RLS menolak baca/tulis lintas pengguna; backend role non-owner diuji, termasuk `app.principal_id` kosong/invalid.
- [ ] Uji kebijakan elevated role dan perubahan journal private dilakukan; tidak ada privilege self-service.
- [ ] Uji migration pada salinan data/back-up; tidak ada downgrade destruktif otomatis.
- [ ] Validasi OpenAPI 3.1 dan kesesuaian tiap endpoint dengan backend aktual sebelum publikasi.

## Artefak

- DDL: `database/sql/0001_initial_schema.sql`
- Migration Alembic: `database/migrations/versions/0001_initial_schema.py`
- Demo seed manual: `database/seeds/0001_demo.sql`
- ERD diturunkan dari DDL: `docs/architecture/database-erd.md`
- Starter kontrak API: `docs/api/openapi-v1.yaml`
- Static tests: `tests/database/test_schema_contract.py`
