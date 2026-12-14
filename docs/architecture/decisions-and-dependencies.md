# Architecture Decision Records & Dependency Map

**Status:** Keputusan baseline untuk MVP lokal, 13 Desember 2026. Keputusan dapat direvisi lewat ADR baru; bukan persetujuan cloud atau deployment.

## ADR-0001 — Modular monolith sebelum microservices

- **Konteks:** Spesifikasi meminta domain modular; MVP zero-cost dan tim/proyek kecil. Microservices meningkatkan biaya, operasi, observability, dan kompleksitas sebelum kebutuhan nyata.
- **Keputusan:** Backend target satu aplikasi FastAPI modular-monolith, tiap domain memiliki kontrak/service/repository sendiri. Web tetap React + TypeScript + Vite. Tidak ada pemecahan layanan sebelum ada alasan beban, isolasi, deployment atau tim.
- **Konsekuensi:** Batas domain harus dijaga di dalam satu deployment; dependency inversion dan test service wajib.
- **Status repo:** backend/API belum ada. Prototipe UI saat ini tidak boleh disebut frontend production/API client.

## ADR-0002 — Local-first dan tanpa layanan eksternal default

- **Konteks:** Master/technical pack menetapkan offline-first, zero-cost-first, cloud optional, dan otorisasi terpisah untuk layanan eksternal/berbayar.
- **Keputusan:** Kalender/katalog seed tersedia lokal; tidak menghubungkan Supabase, model cloud, API berbayar, hosted storage, atau deployment tanpa persetujuan eksplisit. Adapter eksternal dimatikan sampai source, terms, privacy, key handling dan persetujuan ditinjau.
- **Konsekuensi:** Demo API/mock harus terlihat jelas; tidak ada respons mock yang diberi label live/sukses API.

## ADR-0003 — Source-first untuk kalender dan pengetahuan

- **Konteks:** Dokumen meminta klaim bersumber, versi, uncertainty, verification status dan audit perubahan. PDF Kalender 2027 terlampir berisi agenda, Hijriah, kalender Jawa dan pasaran.
- **Keputusan:** Simpan data seed bersama metadata sumber, halaman/locator dan status verifikasi. Data terhitung disimpan terpisah dari tanggal hasil penetapan sumber. Angka yang meragukan ditampilkan/ditandai, tidak dikoreksi diam-diam. Kalender tambahan hanya diaktifkan bila aturan dan dataset referensi tervalidasi.
- **Konsekuensi:** UI harus membuka detail sumber dan menyebut saat fallback (Intl). Distribusi PDF membutuhkan review lisensi/izin sebelum deployment publik.

## ADR-0004 — Deterministic engine terpisah dari AI

- **Konteks:** Kalender dan hitungan ilmiah harus reproduksibel serta tidak tergantung AI; AI harus menyertakan sumber, asumsi, batas dan konflik.
- **Keputusan:** Aturan weton/neptu/calendar dihitung oleh fungsi deterministik ber-version; Orchestrator hanya mengarahkan/menyusun. Tradisi ditandai interpretive, bukan bukti sains. Stub sekarang bukan model AI.
- **Konsekuensi:** Tes golden-reference untuk tanggal, metode dan zona waktu mendahului integrasi AI. Agen yang belum lolos evaluasi tidak boleh menyatakan klaim verified.

## ADR-0005 — Model kronologi menyimpan rentang dan ketidakpastian

- **Konteks:** Master Chronology membedakan geological/archaeological/epigraphic/manuscript/oral/political-modern/future time. Data dapat memiliki minimum-age, period-only atau unknown.
- **Keputusan:** Entitas kronologi memakai `date_type`, start/end, precision, unit, calendar, dating method, uncertainty, source dan verification status; lokasi historis berbeda dari batas administratif modern.
- **Konsekuensi:** Timeline menampilkan rentang sebagai rentang, tidak mengubah kisaran jadi tanggal tunggal. Relasi `POSSIBLY_RELATED` tidak dikemas sebagai sebab-akibat.

## ADR-0006 — React web terlebih dahulu; Android native sebagai fase terpisah

- **Konteks:** Produk mendukung Web dan Android; spesifikasi menetapkan React/TS/Vite untuk web dan Kotlin/Compose untuk Android. Repository saat ini hanya web.
- **Keputusan:** Pertahankan web lokal sebagai jalur prototipe. Kontrak shared JSON/TypeScript menjadi rujukan data; Android baru dimulai setelah calendar/evidence/API stabil. Jangan mengklaim layout Web sebagai aplikasi Android native.
- **Konsekuensi:** Perhitungan kalender, validasi dan model tanggal harus bebas dari DOM agar bisa porting/test.

## Dependency graph

```mermaid
flowchart TD
  SPEC[Spesifikasi, provenance & lisensi] --> TYPES[Shared domain types + validation]
  TYPES --> DB[Skema lokal PostgreSQL/SQLite + migrations + seeds]
  SPEC --> CAL[Calendar engine deterministic + fixtures]
  TYPES --> CAL
  SPEC --> CHRON[Chronology/date-range engine]
  TYPES --> CHRON
  CAL --> EVID[Source/evidence registry]
  CHRON --> EVID
  EVID --> REPO[Domain repositories]
  DB --> REPO
  REPO --> API[FastAPI modular monolith]
  CAL --> API
  CHRON --> API
  EVID --> API
  API --> WEB[React Web / TIME ATLAS]
  API --> AND[Android Kotlin/Compose]
  EVID --> RAG[RAG + source-restricted retrieval]
  RAG --> ORCH[Orchestrator]
  CAL --> ORCH
  CHRON --> ORCH
  ORCH --> AGENTS[Specialists + output validator + evaluation]
  API --> ENV[Official connectors, disabled until approved]
  WEB --> WORLD[Jagat Leluhur R3F / 2D fallback]
  API --> WORLD
  WEB --> VOICE[Speech adapters, opt-in]
  ORCH --> VOICE
  DB --> PERSONAL[Private planning, user isolation]
  API --> PERSONAL
  TESTS[Unit/integration/security/e2e/performance] --> CAL
  TESTS --> CHRON
  TESTS --> API
  TESTS --> WEB
  TESTS --> AGENTS
  TESTS --> WORLD
```

**Urutan dependency MVP:** spec/asset licensing → shared contracts/validation → schema & reproducible seeds → deterministic calendar + fixture → chronology/time-range + fixture → source/evidence catalog → local API → Web calendar/history/Time Atlas → Android foundation → AI retrieval/Orchestrator → Jagat Leluhur 3D extensions → Sang Pamomong → approved data connectors → release security/performance. Existing demo web remains a prototype during this sequencing.

## Database ERD baseline (target, not implemented)

```mermaid
erDiagram
  USERS ||--o{ PROFILES : owns
  USERS ||--o{ USER_PREFERENCES : configures
  USERS ||--o{ CONSENT_RECORDS : grants
  USERS ||--o{ PERSONAL_JOURNALS : writes
  USERS ||--o{ REMINDERS : sets
  USERS ||--o{ BOOKMARKS : saves

  CALENDAR_SYSTEMS ||--o{ CALENDAR_EPOCHS : has
  CALENDAR_SYSTEMS ||--o{ CALENDAR_RULES : defines
  CALENDAR_RULES ||--o{ CALENDAR_DAYS : produces
  CALENDAR_DAYS ||--o{ WETON_CALCULATIONS : has
  CALENDAR_SYSTEMS ||--o{ CALENDAR_CONVERSIONS : source_or_target
  SOURCES ||--o{ CALENDAR_RULES : documents
  SOURCES ||--o{ CALENDAR_DAYS : references

  REGIONS ||--o{ HISTORICAL_SITES : contains
  HISTORICAL_EVENTS ||--o{ EVENT_LOCATIONS : occurs_at
  REGIONS ||--o{ EVENT_LOCATIONS : locates
  HISTORICAL_EVENTS ||--o{ EVENT_PERIODS : spans
  HISTORICAL_PERIODS ||--o{ EVENT_PERIODS : classifies
  HISTORICAL_SITES ||--o{ SITE_PERIODS : active_in
  HISTORICAL_PERIODS ||--o{ SITE_PERIODS : period
  HISTORICAL_EVENTS ||--o{ EVENT_RELATIONS : source_event
  HISTORICAL_EVENTS ||--o{ EVENT_RELATIONS : target_event

  CHRONOLOGY_ASSERTIONS ||--o{ SOURCE_CLAIMS : supported_by
  SOURCES ||--o{ SOURCE_CLAIMS : supports
  SOURCES ||--o{ SOURCE_VERSIONS : versioned_as
  SOURCES ||--o{ EVIDENCE_RECORDS : provides
  CHRONOLOGY_ASSERTIONS ||--o{ EVIDENCE_ASSESSMENTS : assessed
  DATING_METHODS ||--o{ CHRONOLOGY_ASSERTIONS : method
  UNCERTAINTY_RECORDS ||--o{ CHRONOLOGY_ASSERTIONS : uncertainty

  MANUSCRIPTS ||--o{ MANUSCRIPT_PASSAGES : contains
  SOURCES ||--o{ MANUSCRIPTS : catalog_source
  MANUSCRIPTS ||--o{ SOURCE_CLAIMS : cited_by

  AI_AGENTS ||--o{ AGENT_VERSIONS : versioned_as
  AI_SESSIONS ||--o{ AGENT_RUNS : groups
  AI_AGENTS ||--o{ AGENT_RUNS : executes
  AGENT_RUNS ||--o{ AGENT_MESSAGES : emits
  AGENT_RUNS ||--o{ AGENT_EVALUATIONS : evaluated
  AGENT_RUNS ||--o{ RETRIEVAL_RECORDS : retrieves
  SOURCES ||--o{ RETRIEVAL_RECORDS : retrieved_source

  HISTORICAL_PATTERNS ||--o{ PATTERN_COMPARISONS : compared
  FUTURE_SCENARIOS ||--o{ SCENARIO_INDICATORS : uses
  DATA_INGESTION_LOGS ||--o{ SOURCES : registers
  LICENSE_REGISTRY ||--o{ SOURCES : governs
```

### Constraint penting ERD

- Setiap sumber: `title`, authors/institution, publication date, source type, language, publisher, DOI/identifier/URL/arsip, access date, license, attribution, reliability notes, version, provenance dan verification status.
- `chronology_assertions`: `subject_type/id`, `claim_type`, `date_type`, start/end, unit, calendar system, dating method, uncertainty, verification status, source refs, interpretation, valid-from/until, created/updated.
- Waktu observasi, waktu pencatatan dan waktu publikasi sumber disimpan terpisah.
- Klaim dan event-source menggunakan junction tables; data relasi inti bukan JSONB. JSONB hanya bagi atribut yang memang bervariasi.
- Evidence grade E0–E4 adalah penilaian konteks/metode, bukan kebenaran absolut.
- Data publik/riset/pribadi dipisah; journal/bookmarks/reminders milik pengguna dengan foreign key dan policy isolasi. Service role tidak pernah di klien.
- Relasi event punya tipe yang dibatasi; `POSSIBLY_RELATED` bukan kausalitas.
- Skema/diagram ini rancangan awal untuk ditinjau dan dimigrasikan; belum berupa migration SQL.
