# Laporan Fase 1 — Shared Contracts & Validation Foundation

**Tanggal:** 13 Desember 2026
**Status:** Dikerjakan sebagai vertical slice fondasi setelah deliverable spesifikasi Fase 0.

## Tujuan
Membuat kontrak domain bersama dan validasi runtime awal sebelum membangun database/API; menyediakan test foundation yang dapat dijalankan lokal dengan biaya Rp0.

## Berkas dibuat/diubah

- `src/domain/contracts.ts` — verification/evidence/date/source types, source metadata, chronology assertion dan agent result contract.
- `src/domain/validation.ts` — validasi sumber (metadata/HTTPS/date/license/attribution), tipe rentang kronologi, status sumber, batas usia dan uncertainty, kontrak agen/claim/source reference.
- `tests/unit/domain-validation.test.ts` — unit tests kontrak.
- `vitest.config.ts`, `tsconfig.test.json` — test runner dan typecheck test.
- `package.json`, `package-lock.json` — scripts dan Vitest 2.1.9 sebagai dev dependency.
- Dokumentasi status diperbarui: MVP/test plan, environment, indeks docs.

## Fitur yang berfungsi

- Tipe bersama untuk status verifikasi (`DRAFT` sampai `WITHDRAWN`), grade bukti E0–E4, jenis tanggal chronology, tipe sumber dan output agen.
- Runtime validator menolak tanggal ISO invalid, URL non-HTTPS, metadata/atribusi kosong, rentang berurutan salah, tahun nol BCE/CE, minimum-age yang dicoba dijadikan tanggal, `UNKNOWN` dengan tanggal tebakan, klaim VERIFIED tanpa sumber/metode, claim tanpa citation, grade E0 berpura-pura punya sumber, dan hasil agen gagal yang tetap mengeluarkan klaim.
- Tes dapat dijalankan dengan `npm test`; typecheck sumber+test dengan `npm run typecheck:test`.

## Test results

- `npm test`: **1 file, 13 tests passed**.
- `npm run typecheck:test`: **passed**.
- `npm run build`: **passed**; Vite tetap memberi warning ukuran lazy chunk Scene3D ~846.90 KB (~228.90 KB gzip).

## Batasan dan known issues

- Kontrak/validator belum menggantikan parser/perute UI dan belum dipakai oleh seluruh `src/lib/agents.ts` atau seluruh katalog.
- Belum ada source registry, DB/migration, API, RLS/auth, ingestion, audit log, live AI, atau integrasi chronology.
- Agent output validator dapat memeriksa registry jika `knownSourceIds` diberikan; adapter produksi wajib memasok allowlist/source registry, tidak cukup validasi internal.
- Validator bukan legal/scientific review. Human review dan evaluasi bukti tetap diperlukan sebelum klaim berstatus `VERIFIED`.
- Test coverage 13 kasus kontrak bukan acceptance seluruh aplikasi.

## Security review

- Tidak ada koneksi eksternal, secret, akun, database hosted, model cloud, atau deployment yang ditambahkan.
- Validasi URL sumber mewajibkan HTTPS; ini bukan URL allowlist lengkap dan tidak menggantikan sanitization/SSRF control di backend (backend belum ada).
- Tidak ada perubahan pada penanganan data pribadi demo; localStorage tetap tidak aman untuk data sensitif.

## Dependencies dan biaya

- Menambah dev dependency Vitest 2.1.9 (gratis; lockfile disimpan). Tidak menambah API/layanan runtime.
- Biaya: Rp0.
- Tidak memerlukan persetujuan eksternal; redistribusi PDF/gambar tetap menunggu review lisensi sebelum publikasi.

## Fase berikutnya

Fase 2 menurut execution order: rancangan skema lokal dan migration/seed/constraints, konsisten dengan ERD baseline. Pastikan schema tidak mencampur data publik/riset/pribadi dan setiap historical claim mengacu ke source/version/status sebelum membangun API.
