# MVP Scope & Test Plan

## MVP terkecil yang dapat diuji

Tujuan sesuai Product & Engineering Blueprint: buktikan (1) kalender/kronologi dapat dihitung atau ditampilkan dengan benar, (2) sumber sejarah dapat ditelusuri dan status bukti dibedakan, (3) pengguna dapat menjelajah data melalui Web dan peta/timeline sederhana. Implementasi dilakukan bertahap; tidak menyamakan prototipe dengan produk lengkap.

### In-scope milestone saat ini

1. **Foundation / baseline:** dokumen ini, ADR, dependency map, ERD, threat model, environment, MVP/test plan dan risk register. Selesai setelah review dokumen; tidak mengganti backend yang belum ada.
2. **Shared domain contracts & validation:** tipe `Source`, `Claim`, `DateRange`, `VerificationStatus`, calendar result dan API error; schema validation; version identifiers.
3. **Local database/schema:** PostgreSQL lokal target server, SQLite untuk Android masa depan; schema/migration, seed dan constraint tests. Tanpa hosted DB.
4. **Calendar engine:** Gregorian + source-backed 2027 + weton/pasaran; Hijri fallback berlabel; validasi zona waktu, leap year, tanggal sumber, algorithm/ruleset version.
5. **Chronology & evidence:** `date_type`/range/uncertainty, source registry, status review, event/site fixture bersumber, riwayat klaim.
6. **Local API:** modular FastAPI `/api/v1`, response/error contract dan unit/integration tests.
7. **Web MVP:** dashboard, calendar, searchable historical/evidence records, TIME ATLAS basic map/timeline + filters/detail/source, offline/public seed, 2D/accessibility.
8. **Acceptance review:** hanya klaim dengan sumber dan test terukur boleh ditandai verified.

### Di luar MVP pertama

Android full app, semua 12 wilayah 3D, player/NPC, 3D streaming/GLB production, model cloud/lokal generatif, RAG luas, all 21 agents as active claims, live environment connectors, predictive models, push notifications, hosted accounts/sync, paid services. Ini roadmap berikutnya; komponen lama UI hanya demo lokal.

## Requirement-to-test plan

Fase 1 menambahkan test runner dan validator kontrak. Status spesifik di tabel diperbarui setelah dijalankan; seluruh acceptance UI/API/DB/integrasi tetap belum lulus hanya karena kontrak unit lolos.

| Test ID | Target | Skenario dan acceptance | Status |
|---|---|---|---|
| T-ENV-01 | Project foundation | Install bersih dari lockfile, start dev dan production build tanpa secret/network service | `npm run build` lulus; `npm test` lulus; `npm run typecheck:test` lulus; clean install belum diulang pada dokumen ini |
| T-CAL-01 | Gregorian | Tanggal valid, hari-pekan, month boundaries, 2027, leap-year 2028, leap-century rule yang didukung | Belum dijalankan sebagai test suite |
| T-CAL-02 | Source calendar 2027 | Semua 365 tanggal ada; Januari 1, Agustus 17, Desember 25 cocok data fixture, agenda dan page link valid | Ad-hoc validation sebelumnya: 365 keys; 0 mismatch pasaran; unit test belum ada |
| T-CAL-03 | Weton/neptu | Jangkar pasaran, 7×5 cycle, perhitungan weton dan rumus neptu konsisten; input date invalid ditolak | Belum |
| T-CAL-04 | Hijri/provenance | 2027 memakai data PDF; di luar 2027 fallback diberi label; sumber/halaman tampil; data anomali tidak silent-correct | Belum; PDF anomaly note ada |
| T-CAL-05 | Timezone | Local dates tak bergeser saat UTC±; timestamp metadata UTC; input ISO divalidasi | Belum |
| T-CHRON-01 | Chronology | EXACT_DATE, YEAR, APPROXIMATE_YEAR, DATE_RANGE, MINIMUM_AGE, PERIOD_ONLY, UNKNOWN tetap beda tipe | Validator kontrak dibuat; unit test DATE_RANGE, MINIMUM_AGE, UNKNOWN dan no-year-zero lulus. Belum ada integrasi katalog/database |
| T-CHRON-02 | BP/BCE | BCE/CE tanpa year zero; astronomical year numbering terpisah; BP/cal BP tak tercampur tanpa konversi/provenance | Belum |
| T-EVID-01 | Source catalog | Source wajib title/author-or-institution/identifier/license/locator/access date/version/status; claim selalu terhubung sumber | Validator metadata sumber dibuat dan uji lengkap/invalid-locator tanggal lulus; source registry belum dibuat |
| T-EVID-02 | Revision/conflict | Sumber bertentangan disimpan; perubahan claim punya old/new, reviewer, reason dan timestamp; alternatif ditampilkan | Belum |
| T-API-01 | API | `/api/v1` success/error envelope konsisten, request ID, schema validation, status unsupported tak mengembalikan hasil tebakan | Belum; API belum ada |
| T-ATLAS-01 | TIME ATLAS | Filter region/era/category/date/status mengubah timeline/map; rentang tak dipaksa tanggal tunggal; detail sumber dapat dibuka | Belum |
| T-ATLAS-02 | Compare/connect | Dua wilayah/periode/peristiwa dapat dibandingkan; output menunjukkan evidence, missing data dan batas kausalitas | Belum |
| T-AI-01 | Agent contract | Input/output typed; agent id/version, claims, source refs, assumptions, uncertainty, limitations, conflicts | `AgentResult` contract/validator tersedia; unit test schema lulus. Orchestrator/agen tetap perute lokal, bukan AI production |
| T-AI-02 | Hallucination resistance | Tanpa evidence → “data belum cukup”; fabricated source/quote/date/verse rejected; prompt injection tak dieksekusi | Validator menolak source ID yang tidak masuk registry/daftar hasil saat registry diberikan; model/prompt-injection suite belum ada |
| T-AI-03 | Conflict | Dua kesimpulan tak dipilih berdasar mayoritas; sumber/metode/tanggal konflik ditampilkan | Belum |
| T-VOICE-01 | Voice privacy | Mic tidak aktif sebelum gesture/izin; tidak continuous; audio mentah tidak disimpan default; opt-out + clear text history bekerja | Belum sebagai otomasi |
| T-ENV-01 | Integrations | Mock diberi label; unavailable/error/stale state; no success claim; source/timestamp visible untuk konektor live yang kelak diaktifkan | UI mock label; API tests belum |
| T-PERS-01 | Personal data | Data lokal tidak dikirim; clear app data hanya menghapus namespace aplikasi; export/delete berfungsi; no cross-user route | Parsial; tes belum |
| T-SEC-01 | Auth/access | Unauthorized ditolak; privilege minimum; user A tak baca data user B; admin tidak self-assigned | Belum; backend/auth belum |
| T-SEC-02 | Secrets/dependencies | Secret scan dan dependency/license review; tak ada service-role key di bundle | Belum otomatis |
| T-SEC-03 | Migration/backup | Migration up/down/reproducible; seed test; backup restore drill sukses sebelum release | Belum |
| T-UX-01 | Accessibility | Keyboard-only, focus order, screen reader names/status, contrast, reduced motion; warna bukan penanda tunggal | Parsial; audit manual/otomatis belum |
| T-UX-02 | Mobile/graceful degradation | Android viewport, 2D fallback/WebGL unavailable, low-memory mode, asset fail/error/loading and offline path | Parsial; device farm/manual tests belum |
| T-PERF-01 | Performance | Bundle/assets, frame time, memory/battery on real mid-range Android; no threshold claim until measured | Belum |
| T-LIC-01 | Content rights | Source asset license/attribution/usage permissions approved before distribution | Belum untuk user-provided PDF/images |

## Test strategy

- **Unit:** calendar/date math, parsing/validation, chronology date types, provenance status, source/agent contracts.
- **Property/reference:** known dates from provided calendar PDF; periodicity tests; conversion only against a cited validated fixture.
- **Integration:** repository ↔ local DB ↔ API; migration, foreign-key and privacy policies.
- **E2E:** Web search → select event → inspect claim/source; calendar date selection; offline fallback; 2D navigation; export/delete.
- **Security/privacy:** permission, XSS/input, RBAC/RLS, prompt injection, secrets, data isolation, file handling.
- **Accessibility:** keyboard, screen reader semantics, contrast/zoom/reduced motion.
- **Performance:** real-device measurement on low/mid Android; no unsupported FPS/latency promise.

## Definition of Done per module

Kode dapat dijalankan, tes relevan lulus dan dapat diulang, data/provenance dapat ditelusuri, error/fallback ditangani, batas kemampuan dan risiko didokumentasikan, review keamanan dilakukan, tidak ada biaya/side effect eksternal tanpa izin. Mockup atau tampilan statis bukan fitur selesai.
