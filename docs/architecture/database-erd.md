# ERD skema database PostgreSQL v1.0

> ERD ini diturunkan dari `database/sql/0001_initial_schema.sql`; seluruh tabel/FK di bawah mengacu pada DDL migration 0001. Ini dokumentasi struktur, bukan bukti bahwa PostgreSQL sudah menjalankannya.

Jumlah tabel: **67**. Jumlah foreign key: **113**.

```mermaid
erDiagram
    system_data_licenses {
        string id PK
    }
    system_integration_registry {
        string id PK
    }
    system_application_settings {
        string setting_key PK
    }
    identity_principals {
        string id PK
    }
    identity_profiles {
        string id PK
        string principal_id FK
    }
    identity_roles {
        string id PK
    }
    identity_principal_roles {
        string principal_id PK
        string role_id PK
        string granted_by FK
    }
    identity_consent_records {
        string id PK
        string principal_id FK
    }
    knowledge_sources {
        string id PK
        string license_id FK
        string reviewed_by FK
    }
    knowledge_source_versions {
        string id PK
        string source_id FK
    }
    calendar_calendar_systems {
        string id PK
        string source_id FK
    }
    calendar_rule_sets {
        string id PK
        string calendar_system_id FK
        string source_id FK
    }
    calendar_calendar_days {
        string id PK
        string calendar_system_id FK
        string rule_set_id FK
        string source_id FK
    }
    calendar_calendar_conversions {
        string id PK
        string from_calendar_code FK
        string to_calendar_code FK
        string rule_set_id FK
        string source_id FK
    }
    calendar_pasaran {
        string id PK
        string source_id FK
    }
    chronology_calendar_eras {
        string id PK
    }
    chronology_time_periods {
        string id PK
    }
    chronology_dating_methods {
        string id PK
        string source_id FK
    }
    chronology_date_assertions {
        string id PK
        string calendar_code FK
        string era_code FK
        string dating_method_id FK
        string related_event_id FK
    }
    chronology_uncertainty_records {
        string id PK
        string date_assertion_id FK
    }
    chronology_date_assertion_sources {
        string date_assertion_id PK
        string source_id PK
    }
    knowledge_evidence_records {
        string id PK
        string source_id FK
        string reviewed_by FK
    }
    knowledge_evidence_sources {
        string evidence_id PK
        string source_id PK
    }
    knowledge_traditions {
        string id PK
        string source_id FK
    }
    knowledge_manuscripts {
        string id PK
        string source_id FK
    }
    knowledge_manuscript_passages {
        string id PK
        string manuscript_id FK
        string source_version_id FK
    }
    history_regions {
        string id PK
        string parent_region_id FK
        string validity_assertion_id FK
        string source_id FK
    }
    history_event_categories {
        string id PK
    }
    history_events {
        string id PK
        string category_id FK
        string chronology_id FK
    }
    history_event_locations {
        string id PK
        string event_id FK
        string region_id FK
    }
    history_event_evidence {
        string event_id PK
        string evidence_id PK
    }
    history_event_relations {
        string id PK
        string source_event_id FK
        string target_event_id FK
        string evidence_id FK
    }
    history_event_impacts {
        string id PK
        string event_id FK
        string evidence_id FK
    }
    history_civilizations {
        string id PK
        string region_id FK
        string chronology_id FK
        string source_id FK
    }
    history_kingdoms {
        string id PK
        string region_id FK
        string chronology_id FK
        string source_id FK
    }
    history_historical_figures {
        string id PK
        string chronology_id FK
        string source_id FK
    }
    history_historical_sites {
        string id PK
        string region_id FK
        string source_id FK
    }
    history_site_periods {
        string site_id PK
        string period_id PK
        string chronology_id FK
        string evidence_id FK
    }
    history_archaeological_sites {
        string id PK
        string historical_site_id FK
    }
    history_artifacts {
        string id PK
        string archaeological_site_id FK
        string chronology_id FK
        string source_id FK
    }
    history_event_periods {
        string event_id PK
        string period_id PK
    }
    history_trade_routes {
        string id PK
        string chronology_id FK
        string source_id FK
    }
    history_migrations {
        string id PK
        string origin_region_id FK
        string destination_region_id FK
        string chronology_id FK
        string source_id FK
    }
    calendar_weton_rules {
        string id PK
        string rule_set_id FK
        string pasaran_code FK
    }
    calendar_weton_calculations {
        string id PK
        string principal_id FK
        string pasaran_code FK
        string rule_set_id FK
    }
    intelligence_observations {
        string id PK
        string source_id FK
    }
    intelligence_hazard_observations {
        string id PK
        string observation_id FK
    }
    intelligence_paleoclimate_records {
        string id PK
        string chronology_id FK
        string evidence_id FK
    }
    intelligence_geological_records {
        string id PK
        string chronology_id FK
        string evidence_id FK
    }
    intelligence_future_scenarios {
        string id PK
        string evidence_id FK
    }
    intelligence_pattern_comparisons {
        string id PK
    }
    intelligence_pattern_comparison_events {
        string comparison_id PK
        string event_id PK
    }
    ai_agent_registry {
        string id PK
    }
    ai_agent_versions {
        string id PK
        string agent_id FK
    }
    ai_agent_sessions {
        string id PK
        string principal_id FK
        string consent_record_id FK
    }
    ai_agent_messages {
        string id PK
        string session_id FK
        string agent_id FK
    }
    ai_agent_runs {
        string id PK
        string session_id FK
        string agent_id FK
    }
    ai_retrieval_records {
        string id PK
        string agent_run_id FK
        string source_id FK
        string source_version_id FK
    }
    ai_agent_evaluations {
        string id PK
        string agent_run_id FK
    }
    planning_recommendations {
        string id PK
        string principal_id FK
    }
    planning_recommendation_evidence {
        string recommendation_id PK
        string evidence_id PK
    }
    personal_reminders {
        string id PK
        string principal_id FK
    }
    personal_journals {
        string id PK
        string principal_id FK
    }
    personal_bookmarks {
        string id PK
        string principal_id FK
        string source_id FK
        string event_id FK
        string manuscript_id FK
    }
    personal_saved_searches {
        string id PK
        string principal_id FK
    }
    system_audit_logs {
        string id PK
        string principal_id FK
    }
    system_data_ingestion_logs {
        string id PK
        string source_id FK
        string integration_id FK
    }
    identity_principals ||--o{ identity_profiles : "principal_id -> id"
    identity_principals ||--o{ identity_principal_roles : "principal_id -> id"
    identity_roles ||--o{ identity_principal_roles : "role_id -> id"
    identity_principals o|--o{ identity_principal_roles : "granted_by -> id"
    identity_principals ||--o{ identity_consent_records : "principal_id -> id"
    system_data_licenses o|--o{ knowledge_sources : "license_id -> id"
    identity_principals o|--o{ knowledge_sources : "reviewed_by -> id"
    knowledge_sources ||--o{ knowledge_source_versions : "source_id -> id"
    knowledge_sources o|--o{ calendar_calendar_systems : "source_id -> id"
    calendar_calendar_systems ||--o{ calendar_rule_sets : "calendar_system_id -> id"
    knowledge_sources o|--o{ calendar_rule_sets : "source_id -> id"
    calendar_calendar_systems ||--o{ calendar_calendar_days : "calendar_system_id -> id"
    calendar_rule_sets o|--o{ calendar_calendar_days : "rule_set_id -> id"
    knowledge_sources o|--o{ calendar_calendar_days : "source_id -> id"
    calendar_calendar_systems ||--o{ calendar_calendar_conversions : "from_calendar_code -> code"
    calendar_calendar_systems ||--o{ calendar_calendar_conversions : "to_calendar_code -> code"
    calendar_rule_sets o|--o{ calendar_calendar_conversions : "rule_set_id -> id"
    knowledge_sources o|--o{ calendar_calendar_conversions : "source_id -> id"
    knowledge_sources o|--o{ calendar_pasaran : "source_id -> id"
    knowledge_sources o|--o{ chronology_dating_methods : "source_id -> id"
    calendar_calendar_systems o|--o{ chronology_date_assertions : "calendar_code -> code"
    chronology_calendar_eras o|--o{ chronology_date_assertions : "era_code -> code"
    chronology_dating_methods o|--o{ chronology_date_assertions : "dating_method_id -> id"
    chronology_date_assertions ||--o{ chronology_uncertainty_records : "date_assertion_id -> id"
    chronology_date_assertions ||--o{ chronology_date_assertion_sources : "date_assertion_id -> id"
    knowledge_sources ||--o{ chronology_date_assertion_sources : "source_id -> id"
    knowledge_sources o|--o{ knowledge_evidence_records : "source_id -> id"
    identity_principals o|--o{ knowledge_evidence_records : "reviewed_by -> id"
    knowledge_evidence_records ||--o{ knowledge_evidence_sources : "evidence_id -> id"
    knowledge_sources ||--o{ knowledge_evidence_sources : "source_id -> id"
    knowledge_sources o|--o{ knowledge_traditions : "source_id -> id"
    knowledge_sources o|--o{ knowledge_manuscripts : "source_id -> id"
    knowledge_manuscripts ||--o{ knowledge_manuscript_passages : "manuscript_id -> id"
    knowledge_source_versions o|--o{ knowledge_manuscript_passages : "source_version_id -> id"
    history_regions o|--o{ history_regions : "parent_region_id -> id"
    chronology_date_assertions o|--o{ history_regions : "validity_assertion_id -> id"
    knowledge_sources o|--o{ history_regions : "source_id -> id"
    history_event_categories o|--o{ history_events : "category_id -> id"
    chronology_date_assertions o|--o{ history_events : "chronology_id -> id"
    history_events ||--o{ history_event_locations : "event_id -> id"
    history_regions o|--o{ history_event_locations : "region_id -> id"
    history_events ||--o{ history_event_evidence : "event_id -> id"
    knowledge_evidence_records ||--o{ history_event_evidence : "evidence_id -> id"
    history_events ||--o{ history_event_relations : "source_event_id -> id"
    history_events ||--o{ history_event_relations : "target_event_id -> id"
    knowledge_evidence_records o|--o{ history_event_relations : "evidence_id -> id"
    history_events ||--o{ history_event_impacts : "event_id -> id"
    knowledge_evidence_records o|--o{ history_event_impacts : "evidence_id -> id"
    history_regions o|--o{ history_civilizations : "region_id -> id"
    chronology_date_assertions o|--o{ history_civilizations : "chronology_id -> id"
    knowledge_sources o|--o{ history_civilizations : "source_id -> id"
    history_regions o|--o{ history_kingdoms : "region_id -> id"
    chronology_date_assertions o|--o{ history_kingdoms : "chronology_id -> id"
    knowledge_sources o|--o{ history_kingdoms : "source_id -> id"
    chronology_date_assertions o|--o{ history_historical_figures : "chronology_id -> id"
    knowledge_sources o|--o{ history_historical_figures : "source_id -> id"
    history_regions o|--o{ history_historical_sites : "region_id -> id"
    knowledge_sources o|--o{ history_historical_sites : "source_id -> id"
    history_historical_sites ||--o{ history_site_periods : "site_id -> id"
    chronology_time_periods ||--o{ history_site_periods : "period_id -> id"
    chronology_date_assertions o|--o{ history_site_periods : "chronology_id -> id"
    knowledge_evidence_records o|--o{ history_site_periods : "evidence_id -> id"
    history_historical_sites o|--o{ history_archaeological_sites : "historical_site_id -> id"
    history_archaeological_sites o|--o{ history_artifacts : "archaeological_site_id -> id"
    chronology_date_assertions o|--o{ history_artifacts : "chronology_id -> id"
    knowledge_sources o|--o{ history_artifacts : "source_id -> id"
    history_events ||--o{ history_event_periods : "event_id -> id"
    chronology_time_periods ||--o{ history_event_periods : "period_id -> id"
    chronology_date_assertions o|--o{ history_trade_routes : "chronology_id -> id"
    knowledge_sources o|--o{ history_trade_routes : "source_id -> id"
    history_regions o|--o{ history_migrations : "origin_region_id -> id"
    history_regions o|--o{ history_migrations : "destination_region_id -> id"
    chronology_date_assertions o|--o{ history_migrations : "chronology_id -> id"
    knowledge_sources o|--o{ history_migrations : "source_id -> id"
    calendar_rule_sets ||--o{ calendar_weton_rules : "rule_set_id -> id"
    calendar_pasaran ||--o{ calendar_weton_rules : "pasaran_code -> code"
    identity_principals o|--o{ calendar_weton_calculations : "principal_id -> id"
    calendar_pasaran ||--o{ calendar_weton_calculations : "pasaran_code -> code"
    calendar_rule_sets ||--o{ calendar_weton_calculations : "rule_set_id -> id"
    knowledge_sources o|--o{ intelligence_observations : "source_id -> id"
    intelligence_observations o|--o{ intelligence_hazard_observations : "observation_id -> id"
    chronology_date_assertions o|--o{ intelligence_paleoclimate_records : "chronology_id -> id"
    knowledge_evidence_records o|--o{ intelligence_paleoclimate_records : "evidence_id -> id"
    chronology_date_assertions o|--o{ intelligence_geological_records : "chronology_id -> id"
    knowledge_evidence_records o|--o{ intelligence_geological_records : "evidence_id -> id"
    knowledge_evidence_records o|--o{ intelligence_future_scenarios : "evidence_id -> id"
    intelligence_pattern_comparisons ||--o{ intelligence_pattern_comparison_events : "comparison_id -> id"
    history_events ||--o{ intelligence_pattern_comparison_events : "event_id -> id"
    ai_agent_registry ||--o{ ai_agent_versions : "agent_id -> id"
    identity_principals ||--o{ ai_agent_sessions : "principal_id -> id"
    identity_consent_records o|--o{ ai_agent_sessions : "consent_record_id -> id"
    ai_agent_sessions ||--o{ ai_agent_messages : "session_id -> id"
    ai_agent_registry o|--o{ ai_agent_messages : "agent_id -> id"
    ai_agent_sessions o|--o{ ai_agent_runs : "session_id -> id"
    ai_agent_registry ||--o{ ai_agent_runs : "agent_id -> id"
    ai_agent_runs ||--o{ ai_retrieval_records : "agent_run_id -> id"
    knowledge_sources ||--o{ ai_retrieval_records : "source_id -> id"
    knowledge_source_versions o|--o{ ai_retrieval_records : "source_version_id -> id"
    ai_agent_runs ||--o{ ai_agent_evaluations : "agent_run_id -> id"
    identity_principals ||--o{ planning_recommendations : "principal_id -> id"
    planning_recommendations ||--o{ planning_recommendation_evidence : "recommendation_id -> id"
    knowledge_evidence_records ||--o{ planning_recommendation_evidence : "evidence_id -> id"
    identity_principals ||--o{ personal_reminders : "principal_id -> id"
    identity_principals ||--o{ personal_journals : "principal_id -> id"
    identity_principals ||--o{ personal_bookmarks : "principal_id -> id"
    knowledge_sources o|--o{ personal_bookmarks : "source_id -> id"
    history_events o|--o{ personal_bookmarks : "event_id -> id"
    knowledge_manuscripts o|--o{ personal_bookmarks : "manuscript_id -> id"
    identity_principals ||--o{ personal_saved_searches : "principal_id -> id"
    identity_principals o|--o{ system_audit_logs : "principal_id -> id"
    knowledge_sources o|--o{ system_data_ingestion_logs : "source_id -> id"
    system_integration_registry o|--o{ system_data_ingestion_logs : "integration_id -> id"
    history_events o|--o{ chronology_date_assertions : "related_event_id -> id"
```

## Tabel per schema

- **`ai`** (7): `agent_registry`, `agent_versions`, `agent_sessions`, `agent_messages`, `agent_runs`, `retrieval_records`, `agent_evaluations`
- **`calendar`** (7): `calendar_systems`, `rule_sets`, `calendar_days`, `calendar_conversions`, `pasaran`, `weton_rules`, `weton_calculations`
- **`chronology`** (6): `calendar_eras`, `time_periods`, `dating_methods`, `date_assertions`, `uncertainty_records`, `date_assertion_sources`
- **`history`** (17): `regions`, `event_categories`, `events`, `event_locations`, `event_evidence`, `event_relations`, `event_impacts`, `civilizations`, `kingdoms`, `historical_figures`, `historical_sites`, `site_periods`, `archaeological_sites`, `artifacts`, `event_periods`, `trade_routes`, `migrations`
- **`identity`** (5): `principals`, `profiles`, `roles`, `principal_roles`, `consent_records`
- **`intelligence`** (7): `observations`, `hazard_observations`, `paleoclimate_records`, `geological_records`, `future_scenarios`, `pattern_comparisons`, `pattern_comparison_events`
- **`knowledge`** (7): `sources`, `source_versions`, `evidence_records`, `evidence_sources`, `traditions`, `manuscripts`, `manuscript_passages`
- **`personal`** (4): `reminders`, `journals`, `bookmarks`, `saved_searches`
- **`planning`** (2): `recommendations`, `recommendation_evidence`
- **`system`** (5): `data_licenses`, `integration_registry`, `application_settings`, `audit_logs`, `data_ingestion_logs`

## Batas akses dan interpretasi

- Simbol sisi foreign key membedakan referensi wajib (`||`) dan nullable (`o|`); simbol koleksi menunjukkan nol atau banyak baris turunan.
- RLS diterapkan pada profil, catatan pribadi, rekomendasi, serta sesi/pesan AI seperti yang ditentukan dalam DDL. Backend harus mengatur `app.principal_id` secara transaction-local dan memakai role non-owner; kebijakan RLS bukan pengganti otorisasi aplikasi.
- Skema inti meliputi registri kalender/aturan, chronology bertipe dengan batas rentang dan skala umur terpisah, evidence/source provenance, serta domain history.
- Seed contoh berada terpisah di `database/seeds/0001_demo.sql`; isi seed ditandai demo, bukan fakta sejarah tervalidasi.
- ERD dan DDL dapat berubah bersama migration versi berikutnya. Jangan mengubah migration yang sudah diterapkan; tambahkan migration baru dan tinjau dampak/rollback terlebih dahulu.
