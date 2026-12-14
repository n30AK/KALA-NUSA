# Dokumentasi Arsitektur & Implementasi KALA NUSA

Dokumen mengikuti lampiran spesifikasi yang diberikan pengguna. Status prototipe dipisahkan dari target platform; tidak satu pun dokumen ini mengklaim produk sudah production-ready.

## Deliverable awal

1. [Baseline spesifikasi & requirement traceability matrix](implementation/00-specification-baseline.md)
2. [ADR, dependency graph, ERD](architecture/decisions-and-dependencies.md)
3. [Threat model awal](security/threat-model.md)
4. [Spesifikasi lingkungan lokal](development/environment.md)
5. [MVP scope dan test plan](implementation/mvp-and-test-plan.md)
6. [Risk register](implementation/risk-register.md)
7. [Pemetaan referensi visual](design/reference-mapping.md)
8. [Laporan Fase 0](implementation/phase-0-report.md)
9. [Laporan Fase 1](implementation/phase-1-report.md)
10. [Panduan migration database lokal](implementation/database-migration-guide.md)
11. [ERD PostgreSQL diturunkan dari DDL](architecture/database-erd.md)
12. [Kontrak OpenAPI 3.1 starter](api/openapi-v1.yaml)
13. [Laporan Fase 2 — foundation database/API](implementation/phase-2-report.md)
14. [Review rekonsiliasi SQL unggahan](implementation/sql-upload-reconciliation.md)
15. [Status Master Development Prompt dan gap fase](implementation/master-development-prompt-status.md)
16. [Model produk Almanak Pengetahuan lintas generasi](product/almanac-model.md)
17. [Pedoman fitur Sesi Suara Harian](product/reflection-audio-guidelines.md)
18. [Rencana Jagat Leluhur dan Jembatan Pengetahuan Global](product/jagat-leluhur-and-global-commons.md)
19. [Kapsul Pengetahuan Portabel](product/portable-knowledge-capsules.md)
20. [200 Literasi Pertanyaan Lintas Generasi](product/cross-generation-literacies.md)
21. [Audio Offline, Memori Lokal, dan Batas AI Companion](product/local-ai-audio-memory.md)
22. [Gerbang kesiapan rilis dan blocker komersial](release-readiness.md)

## Batasan sumber

- Roadmap terpisah yang disebut pada Implementation Execution Prompt tidak ada dalam berkas terlampir. Fase di sini hanya diambil dari urutan eksplisit dokumen lain.
- Gambar UI/3D adalah referensi visual, bukan fakta atau sumber chronology.
- KALA NUSA 2027 calendar PDF dipakai sebagai source data dan tetap memiliki catatan akurasi/provenance di aplikasi.

## Aturan kerja

- Jangan melompati kontrak/data/calendar/evidence tests.
- Tidak menghubungkan layanan cloud/berbayar, akun, deployment, atau layanan eksternal tanpa persetujuan terpisah.
- Fitur mock harus diberi label; jangan menyebut mock sebagai API/AI berhasil.
- Setiap fase memiliki kode, pengujian, dokumentasi, known issues, security review, biaya, persetujuan dan langkah berikutnya.
