-- DEMO ONLY: no historical fact is asserted by these rows.
-- This seed is not executed by Alembic upgrade. Run manually only in a local test database.

INSERT INTO system.data_licenses (code, name, use_status, notes)
VALUES ('UNKNOWN-DEMO', 'Lisensi belum ditinjau (demo)', 'unknown', 'Placeholder; bukan izin penggunaan data.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO identity.roles (role_code, description) VALUES
    ('user', 'Pengguna umum (seed role, belum ditetapkan kepada principal)'),
    ('researcher', 'Peneliti (role tidak diberikan otomatis)'),
    ('editor', 'Editor pengetahuan (role tidak diberikan otomatis)'),
    ('administrator', 'Administrator (pemberian manual terotorisasi)'),
    ('super_admin', 'Hak istimewa tertinggi; tidak ada principal demo yang menerimanya')
ON CONFLICT (role_code) DO NOTHING;

INSERT INTO calendar.calendar_systems (code, name, region, description, calendar_type, algorithm_version, verification_status, is_active)
VALUES
    ('gregorian', 'Gregorian', 'Global', 'Kalender sipil; entry registry demo.', 'solar', 'registry-1.0', 'source_identified', true),
    ('javanese', 'Kalender Jawa', 'Jawa', 'Siklus tradisional; variasi dan ruleset harus ditinjau.', 'lunisolar_traditional', 'registry-1.0', 'source_identified', true),
    ('hijri', 'Hijriah', 'Global', 'Metode dan otoritas penetapan harus dinyatakan per sumber.', 'lunar', 'registry-1.0', 'source_identified', true),
    ('geological', 'Skala waktu geologi', 'Global', 'Skala usia, bukan kalender Gregorian.', 'geological_age', 'registry-1.0', 'source_identified', true),
    ('saka_bali', 'Saka Bali', 'Bali', 'Registry saja; conversion belum diaktifkan.', 'lunisolar_traditional', 'registry-1.0', 'unreviewed', false)
ON CONFLICT (code) DO NOTHING;

INSERT INTO chronology.calendar_eras (code, name, epoch_description, year_numbering, notes)
VALUES
    ('CE_BCE', 'Common Era / Before Common Era', 'Konvensi penulisan tahun sejarah.', 'astronomical_year_numbering', 'Representasi internal: 1 SM = tahun astronomis 0; penulisan historis tidak memiliki tahun nol.'),
    ('BP', 'Before Present', 'Skala usia dengan definisi present yang harus dicatat.', 'age_scale', 'Tidak dapat dicampur dengan CE/BCE tanpa konversi dan acuan eksplisit.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO chronology.dating_methods (code, name, discipline, description, limitations)
VALUES
    ('DEMO-RANGE', 'Metode rentang contoh (DEMO)', 'Pengujian', 'Placeholder untuk menguji rentang numerik.', 'Bukan metode penelitian dan bukan klaim sejarah.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO calendar.pasaran (code, name, neptu_value, rule_version)
VALUES
    ('legi', 'Legi', 5, 'demo-tradition-unreviewed'),
    ('pahing', 'Pahing', 9, 'demo-tradition-unreviewed'),
    ('pon', 'Pon', 7, 'demo-tradition-unreviewed'),
    ('wage', 'Wage', 4, 'demo-tradition-unreviewed'),
    ('kliwon', 'Kliwon', 8, 'demo-tradition-unreviewed')
ON CONFLICT (code) DO NOTHING;

-- Taxonomy codes adopted from the supplied 0002_seed_demo.sql; these are labels only,
-- not assertions that any specific event occurred or that any hazard is forecast.
INSERT INTO history.event_categories (code, name, description)
VALUES
    ('GEO', 'Geologi', 'Kategori umum untuk entri geologi; bukan klaim peristiwa.'),
    ('CLM', 'Iklim', 'Kategori umum untuk entri iklim; bukan data observasi.'),
    ('DIS', 'Bencana', 'Kategori umum saja; bukan peringatan atau ramalan bencana.'),
    ('CIV', 'Peradaban', 'Kategori umum untuk entri sejarah peradaban.'),
    ('CUL', 'Budaya', 'Kategori umum untuk entri budaya dan tradisi.'),
    ('ECO', 'Ekonomi', 'Kategori umum untuk entri perdagangan dan ekonomi.'),
    ('AST', 'Astronomi', 'Kategori umum untuk entri astronomi.'),
    ('DEMO', 'Demo / bukan fakta', 'Kategori fixture untuk pengujian skema.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO knowledge.sources (
    source_code, title, creators, institution, source_type, language_code,
    license_id, license_review_status, attribution_requirement,
    reliability_notes, verification_status
)
VALUES (
    'DEMO-SOURCE-0001',
    'DEMO — Sumber Referensi Contoh',
    ARRAY[]::TEXT[],
    'Fixture pengujian KALA NUSA',
    'other',
    'id',
    (SELECT id FROM system.data_licenses WHERE code = 'UNKNOWN-DEMO'),
    'unknown',
    'Bukan atribusi nyata; data fixture saja.',
    'Tidak mendukung klaim sejarah. Jangan ditampilkan sebagai sumber faktual.',
    'unreviewed'
)
ON CONFLICT (source_code) DO NOTHING;

INSERT INTO chronology.date_assertions (
    id, date_type, calendar_code, era_code,
    lower_year_astronomical, upper_year_astronomical,
    original_date_text, dating_method_id, precision_note,
    uncertainty_note, verification_status
)
VALUES (
    '00000000-0000-4000-8000-000000000101',
    'DATE_RANGE',
    'gregorian',
    'CE_BCE',
    -500,
    -400,
    'DEMO: rentang 501–401 SM (angka astronomis -500 sampai -400)',
    (SELECT id FROM chronology.dating_methods WHERE code = 'DEMO-RANGE'),
    'Fixture untuk memverifikasi penyimpanan rentang; bukan tanggal peristiwa.',
    'Nilai dibuat untuk pengujian saja.',
    'unreviewed'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO chronology.date_assertion_sources (date_assertion_id, source_id, locator, support_type)
VALUES (
    '00000000-0000-4000-8000-000000000101',
    (SELECT id FROM knowledge.sources WHERE source_code = 'DEMO-SOURCE-0001'),
    'fixture',
    'contextualizes'
)
ON CONFLICT (date_assertion_id, source_id) DO NOTHING;

INSERT INTO history.events (
    id, event_code, title, summary, category_id, chronology_id, verification_status
)
VALUES (
    '00000000-0000-4000-8000-000000000201',
    'DEMO-EVENT-0001',
    'DEMO — Peristiwa Kronologi (fixture; bukan fakta sejarah)',
    'Fixture untuk menguji relasi event, chronology, source, dan status review.',
    (SELECT id FROM history.event_categories WHERE code = 'DEMO'),
    '00000000-0000-4000-8000-000000000101',
    'unreviewed'
)
ON CONFLICT (id) DO NOTHING;
