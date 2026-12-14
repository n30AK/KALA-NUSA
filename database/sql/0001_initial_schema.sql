-- KALA NUSA local PostgreSQL foundation, migration 0001.
-- No user accounts, passwords, roles, or historical facts are seeded here.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE SCHEMA IF NOT EXISTS identity;
CREATE SCHEMA IF NOT EXISTS calendar;
CREATE SCHEMA IF NOT EXISTS chronology;
CREATE SCHEMA IF NOT EXISTS knowledge;
CREATE SCHEMA IF NOT EXISTS history;
CREATE SCHEMA IF NOT EXISTS intelligence;
CREATE SCHEMA IF NOT EXISTS ai;
CREATE SCHEMA IF NOT EXISTS planning;
CREATE SCHEMA IF NOT EXISTS personal;
CREATE SCHEMA IF NOT EXISTS system;

-- System registries first, so source metadata can refer to license terms.
CREATE TABLE system.data_licenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(80) NOT NULL UNIQUE,
    name TEXT NOT NULL,
    license_uri TEXT,
    attribution_text TEXT,
    use_status VARCHAR(24) NOT NULL DEFAULT 'unknown',
    notes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_data_license_status CHECK (use_status IN ('unknown', 'review_required', 'approved', 'restricted', 'prohibited'))
);

CREATE TABLE system.integration_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_code VARCHAR(80) NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    provider TEXT,
    integration_type VARCHAR(40) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT false,
    approval_status VARCHAR(24) NOT NULL DEFAULT 'not_approved',
    config_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_integration_approval CHECK (approval_status IN ('not_approved', 'pending', 'approved', 'revoked')),
    CONSTRAINT ck_integration_not_live_without_approval CHECK (enabled = false OR approval_status = 'approved')
);

CREATE TABLE system.application_settings (
    setting_key VARCHAR(120) PRIMARY KEY,
    setting_value JSONB NOT NULL,
    is_secret BOOLEAN NOT NULL DEFAULT false,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Provider subject is an external identity identifier, never a password.
CREATE TABLE identity.principals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(50) NOT NULL,
    provider_subject VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_principal_provider UNIQUE (provider, provider_subject),
    CONSTRAINT ck_principal_status CHECK (status IN ('active', 'suspended', 'disabled'))
);

CREATE TABLE identity.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    principal_id UUID NOT NULL UNIQUE REFERENCES identity.principals(id) ON DELETE CASCADE,
    display_name VARCHAR(150),
    locale VARCHAR(20) NOT NULL DEFAULT 'id-ID',
    timezone VARCHAR(60) NOT NULL DEFAULT 'Asia/Jakarta',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE identity.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_code VARCHAR(40) NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT ''
);

CREATE TABLE identity.principal_roles (
    principal_id UUID NOT NULL REFERENCES identity.principals(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES identity.roles(id) ON DELETE RESTRICT,
    granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    granted_by UUID REFERENCES identity.principals(id) ON DELETE SET NULL,
    PRIMARY KEY (principal_id, role_id)
);

CREATE TABLE identity.consent_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    principal_id UUID NOT NULL REFERENCES identity.principals(id) ON DELETE CASCADE,
    purpose_code VARCHAR(80) NOT NULL,
    policy_version VARCHAR(40) NOT NULL,
    granted BOOLEAN NOT NULL,
    granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    revoked_at TIMESTAMPTZ,
    consent_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT ck_consent_revocation CHECK (revoked_at IS NULL OR revoked_at >= granted_at)
);

-- Source metadata is mandatory; unknown rights/status are explicit, never inferred.
CREATE TABLE knowledge.sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_code VARCHAR(120) UNIQUE,
    title TEXT NOT NULL,
    creators TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    institution TEXT,
    publisher TEXT,
    publication_date DATE,
    publication_year INTEGER,
    source_type VARCHAR(40) NOT NULL,
    doi VARCHAR(255),
    identifier VARCHAR(255),
    source_uri TEXT,
    language_code VARCHAR(20),
    access_date DATE,
    license_id UUID REFERENCES system.data_licenses(id) ON DELETE RESTRICT,
    license_review_status VARCHAR(24) NOT NULL DEFAULT 'unknown',
    attribution_requirement TEXT NOT NULL DEFAULT 'Belum ditinjau',
    reliability_notes TEXT NOT NULL DEFAULT '',
    verification_status VARCHAR(30) NOT NULL DEFAULT 'unreviewed',
    reviewed_by UUID REFERENCES identity.principals(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_source_type CHECK (source_type IN ('book', 'journal', 'paper', 'archive', 'inscription', 'manuscript', 'oral_history', 'official_dataset', 'website', 'other')),
    CONSTRAINT ck_source_license_status CHECK (license_review_status IN ('unknown', 'review_required', 'approved', 'restricted', 'prohibited')),
    CONSTRAINT ck_source_verification CHECK (verification_status IN ('unreviewed', 'source_identified', 'under_review', 'verified', 'disputed', 'rejected', 'superseded')),
    CONSTRAINT ck_source_publication_year CHECK (publication_year IS NULL OR publication_year BETWEEN -10000 AND 3000),
    CONSTRAINT ck_verified_source_has_review CHECK (verification_status <> 'verified' OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)),
    CONSTRAINT ck_approved_license_has_registry_entry CHECK (license_review_status <> 'approved' OR license_id IS NOT NULL)
);

CREATE TABLE knowledge.source_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID NOT NULL REFERENCES knowledge.sources(id) ON DELETE CASCADE,
    version_label VARCHAR(100) NOT NULL,
    retrieved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    checksum_sha256 CHAR(64),
    notes TEXT NOT NULL DEFAULT '',
    CONSTRAINT uq_source_version UNIQUE (source_id, version_label),
    CONSTRAINT ck_sha256 CHECK (checksum_sha256 IS NULL OR checksum_sha256 ~ '^[0-9a-fA-F]{64}$')
);

-- Calendar rule and source registries.
CREATE TABLE calendar.calendar_systems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name TEXT NOT NULL,
    region VARCHAR(120),
    description TEXT NOT NULL DEFAULT '',
    calendar_type VARCHAR(40) NOT NULL,
    algorithm_version VARCHAR(40) NOT NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'unreviewed',
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_calendar_verification CHECK (verification_status IN ('unreviewed', 'source_identified', 'under_review', 'verified', 'disputed', 'deprecated'))
);

CREATE TABLE calendar.rule_sets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    calendar_system_id UUID NOT NULL REFERENCES calendar.calendar_systems(id) ON DELETE RESTRICT,
    version VARCHAR(30) NOT NULL,
    effective_from DATE,
    effective_until DATE,
    rules JSONB NOT NULL,
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    validation_status VARCHAR(30) NOT NULL DEFAULT 'draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_calendar_ruleset UNIQUE (calendar_system_id, version),
    CONSTRAINT ck_calendar_ruleset_dates CHECK (effective_from IS NULL OR effective_until IS NULL OR effective_from <= effective_until),
    CONSTRAINT ck_calendar_ruleset_status CHECK (validation_status IN ('draft', 'source_identified', 'under_review', 'validated', 'rejected'))
);

CREATE TABLE calendar.calendar_days (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    calendar_system_id UUID NOT NULL REFERENCES calendar.calendar_systems(id) ON DELETE RESTRICT,
    gregorian_date DATE NOT NULL,
    date_components JSONB NOT NULL,
    rule_set_id UUID REFERENCES calendar.rule_sets(id) ON DELETE SET NULL,
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'source_identified',
    source_locator TEXT,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_calendar_day_source UNIQUE (calendar_system_id, gregorian_date, source_id),
    CONSTRAINT ck_calendar_day_status CHECK (verification_status IN ('unreviewed', 'source_identified', 'under_review', 'verified', 'disputed', 'superseded'))
);

CREATE TABLE calendar.calendar_conversions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_calendar_code VARCHAR(50) NOT NULL REFERENCES calendar.calendar_systems(code) ON DELETE RESTRICT,
    to_calendar_code VARCHAR(50) NOT NULL REFERENCES calendar.calendar_systems(code) ON DELETE RESTRICT,
    input_date_text TEXT NOT NULL,
    output_date_text TEXT,
    conversion_method TEXT NOT NULL,
    rule_set_id UUID REFERENCES calendar.rule_sets(id) ON DELETE SET NULL,
    result_status VARCHAR(30) NOT NULL DEFAULT 'calculated',
    precision_note TEXT,
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_conversion_status CHECK (result_status IN ('calculated', 'source_transcribed', 'approximate', 'unsupported', 'invalid')),
    CONSTRAINT ck_conversion_output CHECK (result_status IN ('unsupported', 'invalid') OR output_date_text IS NOT NULL)
);

CREATE TABLE calendar.pasaran (
    id SMALLINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(30) NOT NULL UNIQUE,
    neptu_value SMALLINT NOT NULL,
    rule_version VARCHAR(40) NOT NULL,
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    CONSTRAINT ck_pasaran_neptu CHECK (neptu_value BETWEEN 0 AND 20)
);

-- Chronology uses astronomical year numbers internally: 1 BCE=0, 1 CE=1.
CREATE TABLE chronology.calendar_eras (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name TEXT NOT NULL,
    epoch_description TEXT,
    year_numbering VARCHAR(40) NOT NULL,
    notes TEXT NOT NULL DEFAULT ''
);

CREATE TABLE chronology.time_periods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    period_type VARCHAR(40) NOT NULL,
    start_year_astronomical BIGINT,
    end_year_astronomical BIGINT,
    start_age_years NUMERIC(14,2),
    end_age_years NUMERIC(14,2),
    age_scale VARCHAR(30),
    description TEXT NOT NULL DEFAULT '',
    verification_status VARCHAR(30) NOT NULL DEFAULT 'unreviewed',
    CONSTRAINT ck_period_type CHECK (period_type IN ('geological', 'archaeological', 'epigraphic', 'manuscript', 'historical', 'oral_historical', 'modern', 'scenario')),
    CONSTRAINT ck_period_year_order CHECK (start_year_astronomical IS NULL OR end_year_astronomical IS NULL OR start_year_astronomical <= end_year_astronomical),
    -- For BP-style ages, a larger value is older; start_age_years is the older boundary.
    CONSTRAINT ck_period_age_order CHECK (start_age_years IS NULL OR end_age_years IS NULL OR start_age_years >= end_age_years),
    CONSTRAINT ck_period_age_scale CHECK ((start_age_years IS NULL AND end_age_years IS NULL) OR age_scale IS NOT NULL),
    CONSTRAINT ck_period_verification CHECK (verification_status IN ('unreviewed', 'source_identified', 'under_review', 'verified', 'disputed', 'superseded', 'withdrawn'))
);

CREATE TABLE chronology.dating_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name TEXT NOT NULL,
    discipline VARCHAR(60),
    description TEXT NOT NULL DEFAULT '',
    limitations TEXT NOT NULL DEFAULT '',
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL
);

CREATE TABLE chronology.date_assertions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date_type VARCHAR(30) NOT NULL,
    calendar_code VARCHAR(50) REFERENCES calendar.calendar_systems(code) ON DELETE RESTRICT,
    era_code VARCHAR(50) REFERENCES chronology.calendar_eras(code) ON DELETE RESTRICT,
    lower_year_astronomical BIGINT,
    upper_year_astronomical BIGINT,
    exact_date DATE,
    lower_date DATE,
    upper_date DATE,
    minimum_age_years NUMERIC(14,2),
    maximum_age_years NUMERIC(14,2),
    age_scale VARCHAR(30),
    original_date_text TEXT,
    period_label TEXT,
    related_event_id UUID,
    dating_method_id UUID REFERENCES chronology.dating_methods(id) ON DELETE SET NULL,
    precision_note TEXT,
    uncertainty_note TEXT,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'unreviewed',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_date_assertion_type CHECK (date_type IN ('EXACT_DATE', 'YEAR', 'APPROXIMATE_YEAR', 'DATE_RANGE', 'MINIMUM_AGE', 'MAXIMUM_AGE', 'BEFORE_EVENT', 'AFTER_EVENT', 'PERIOD_ONLY', 'UNKNOWN')),
    CONSTRAINT ck_year_range_order CHECK (lower_year_astronomical IS NULL OR upper_year_astronomical IS NULL OR lower_year_astronomical <= upper_year_astronomical),
    CONSTRAINT ck_date_range_order CHECK (lower_date IS NULL OR upper_date IS NULL OR lower_date <= upper_date),
    CONSTRAINT ck_age_range_order CHECK (minimum_age_years IS NULL OR maximum_age_years IS NULL OR minimum_age_years <= maximum_age_years),
    CONSTRAINT ck_date_assertion_shape CHECK (
        (date_type = 'EXACT_DATE' AND ((calendar_code = 'gregorian' AND exact_date IS NOT NULL) OR (calendar_code IS NOT NULL AND calendar_code <> 'gregorian' AND exact_date IS NULL AND original_date_text IS NOT NULL)) AND lower_year_astronomical IS NULL AND upper_year_astronomical IS NULL AND lower_date IS NULL AND upper_date IS NULL AND minimum_age_years IS NULL AND maximum_age_years IS NULL AND age_scale IS NULL AND period_label IS NULL)
        OR (date_type = 'YEAR' AND lower_year_astronomical IS NOT NULL AND upper_year_astronomical = lower_year_astronomical AND calendar_code IS NOT NULL AND exact_date IS NULL AND lower_date IS NULL AND upper_date IS NULL AND minimum_age_years IS NULL AND maximum_age_years IS NULL AND age_scale IS NULL AND period_label IS NULL)
        OR (date_type IN ('APPROXIMATE_YEAR', 'DATE_RANGE') AND ((lower_year_astronomical IS NOT NULL AND upper_year_astronomical IS NOT NULL AND lower_date IS NULL AND upper_date IS NULL) OR (lower_date IS NOT NULL AND upper_date IS NOT NULL AND lower_year_astronomical IS NULL AND upper_year_astronomical IS NULL)) AND exact_date IS NULL AND minimum_age_years IS NULL AND maximum_age_years IS NULL AND age_scale IS NULL AND period_label IS NULL)
        OR (date_type = 'MINIMUM_AGE' AND minimum_age_years IS NOT NULL AND minimum_age_years >= 0 AND maximum_age_years IS NULL AND age_scale IS NOT NULL AND lower_year_astronomical IS NULL AND upper_year_astronomical IS NULL AND exact_date IS NULL AND lower_date IS NULL AND upper_date IS NULL AND period_label IS NULL)
        OR (date_type = 'MAXIMUM_AGE' AND maximum_age_years IS NOT NULL AND maximum_age_years >= 0 AND minimum_age_years IS NULL AND age_scale IS NOT NULL AND lower_year_astronomical IS NULL AND upper_year_astronomical IS NULL AND exact_date IS NULL AND lower_date IS NULL AND upper_date IS NULL AND period_label IS NULL)
        OR (date_type IN ('BEFORE_EVENT', 'AFTER_EVENT') AND lower_year_astronomical IS NULL AND upper_year_astronomical IS NULL AND exact_date IS NULL AND lower_date IS NULL AND upper_date IS NULL AND minimum_age_years IS NULL AND maximum_age_years IS NULL AND age_scale IS NULL AND period_label IS NULL)
        OR (date_type = 'PERIOD_ONLY' AND period_label IS NOT NULL AND lower_year_astronomical IS NULL AND upper_year_astronomical IS NULL AND exact_date IS NULL AND lower_date IS NULL AND upper_date IS NULL AND minimum_age_years IS NULL AND maximum_age_years IS NULL AND age_scale IS NULL)
        OR (date_type = 'UNKNOWN' AND uncertainty_note IS NOT NULL AND lower_year_astronomical IS NULL AND upper_year_astronomical IS NULL AND exact_date IS NULL AND lower_date IS NULL AND upper_date IS NULL AND minimum_age_years IS NULL AND maximum_age_years IS NULL AND age_scale IS NULL AND period_label IS NULL)
    ),
    CONSTRAINT ck_date_assertion_verification CHECK (verification_status IN ('unreviewed', 'source_identified', 'under_review', 'verified', 'disputed', 'superseded', 'withdrawn'))
);

CREATE TABLE chronology.uncertainty_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date_assertion_id UUID NOT NULL REFERENCES chronology.date_assertions(id) ON DELETE CASCADE,
    uncertainty_type VARCHAR(40) NOT NULL,
    lower_bound NUMERIC(18,4),
    upper_bound NUMERIC(18,4),
    unit VARCHAR(30),
    explanation TEXT NOT NULL,
    CONSTRAINT ck_uncertainty_order CHECK (lower_bound IS NULL OR upper_bound IS NULL OR lower_bound <= upper_bound)
);

CREATE TABLE chronology.date_assertion_sources (
    date_assertion_id UUID NOT NULL REFERENCES chronology.date_assertions(id) ON DELETE CASCADE,
    source_id UUID NOT NULL REFERENCES knowledge.sources(id) ON DELETE RESTRICT,
    locator TEXT,
    support_type VARCHAR(30) NOT NULL DEFAULT 'supports',
    PRIMARY KEY (date_assertion_id, source_id),
    CONSTRAINT ck_date_source_support CHECK (support_type IN ('supports', 'partially_supports', 'contradicts', 'contextualizes', 'does_not_address'))
);

CREATE TABLE knowledge.evidence_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    evidence_type VARCHAR(40) NOT NULL,
    evidence_grade VARCHAR(2) NOT NULL DEFAULT 'E0',
    method_description TEXT NOT NULL DEFAULT '',
    evidence_summary TEXT NOT NULL,
    limitations TEXT NOT NULL DEFAULT '',
    reviewed_by UUID REFERENCES identity.principals(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_evidence_grade CHECK (evidence_grade IN ('E0', 'E1', 'E2', 'E3', 'E4')),
    CONSTRAINT ck_evidence_review_pair CHECK ((reviewed_by IS NULL AND reviewed_at IS NULL) OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL))
);

CREATE TABLE knowledge.evidence_sources (
    evidence_id UUID NOT NULL REFERENCES knowledge.evidence_records(id) ON DELETE CASCADE,
    source_id UUID NOT NULL REFERENCES knowledge.sources(id) ON DELETE RESTRICT,
    cited_section TEXT,
    support_type VARCHAR(30) NOT NULL DEFAULT 'supports',
    PRIMARY KEY (evidence_id, source_id),
    CONSTRAINT ck_evidence_source_support CHECK (support_type IN ('supports', 'partially_supports', 'contradicts', 'contextualizes', 'does_not_address'))
);

CREATE TABLE knowledge.traditions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    region TEXT,
    tradition_type VARCHAR(50),
    description TEXT NOT NULL DEFAULT '',
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'unreviewed',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_tradition_verification CHECK (verification_status IN ('unreviewed', 'source_identified', 'under_review', 'verified', 'disputed', 'superseded', 'withdrawn'))
);

CREATE TABLE knowledge.manuscripts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    alternate_title TEXT,
    language TEXT,
    script_type TEXT,
    estimated_period TEXT,
    origin_region TEXT,
    repository TEXT,
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    access_status VARCHAR(24) NOT NULL DEFAULT 'metadata_only',
    notes TEXT NOT NULL DEFAULT '',
    CONSTRAINT ck_manuscript_access CHECK (access_status IN ('metadata_only', 'public_domain', 'licensed_text', 'restricted', 'placeholder'))
);

CREATE TABLE knowledge.manuscript_passages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    manuscript_id UUID NOT NULL REFERENCES knowledge.manuscripts(id) ON DELETE CASCADE,
    passage_reference TEXT,
    original_text TEXT,
    transliteration TEXT,
    translation TEXT,
    interpretation TEXT,
    translator TEXT,
    confidence_note TEXT,
    source_version_id UUID REFERENCES knowledge.source_versions(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE history.regions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_code VARCHAR(80) UNIQUE,
    name TEXT NOT NULL,
    region_type VARCHAR(40) NOT NULL,
    parent_region_id UUID REFERENCES history.regions(id) ON DELETE SET NULL,
    geometry JSONB,
    geometry_type VARCHAR(30),
    validity_assertion_id UUID REFERENCES chronology.date_assertions(id) ON DELETE SET NULL,
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    notes TEXT NOT NULL DEFAULT '',
    CONSTRAINT ck_region_type CHECK (region_type IN ('cultural', 'historical_polity', 'influence', 'site_area', 'modern_administrative', 'geographic', 'unknown'))
);

CREATE TABLE history.event_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(20) NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT ''
);

CREATE TABLE history.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_code VARCHAR(100) UNIQUE,
    title TEXT NOT NULL,
    summary TEXT NOT NULL DEFAULT '',
    category_id UUID REFERENCES history.event_categories(id) ON DELETE SET NULL,
    chronology_id UUID REFERENCES chronology.date_assertions(id) ON DELETE SET NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'unreviewed',
    impact_summary TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_event_verification CHECK (verification_status IN ('unreviewed', 'source_identified', 'under_review', 'verified', 'disputed', 'superseded', 'withdrawn'))
);

ALTER TABLE chronology.date_assertions
    ADD CONSTRAINT fk_date_assertion_related_event
    FOREIGN KEY (related_event_id) REFERENCES history.events(id) ON DELETE SET NULL;

ALTER TABLE chronology.date_assertions
    ADD CONSTRAINT ck_relative_event_required
    CHECK ((date_type IN ('BEFORE_EVENT', 'AFTER_EVENT') AND related_event_id IS NOT NULL) OR (date_type NOT IN ('BEFORE_EVENT', 'AFTER_EVENT') AND related_event_id IS NULL));

CREATE TABLE history.event_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES history.events(id) ON DELETE CASCADE,
    region_id UUID REFERENCES history.regions(id) ON DELETE SET NULL,
    place_name TEXT NOT NULL,
    latitude NUMERIC(10,7),
    longitude NUMERIC(10,7),
    location_precision VARCHAR(30),
    notes TEXT NOT NULL DEFAULT '',
    CONSTRAINT ck_event_latitude CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    CONSTRAINT ck_event_longitude CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
);

CREATE TABLE history.event_evidence (
    event_id UUID NOT NULL REFERENCES history.events(id) ON DELETE CASCADE,
    evidence_id UUID NOT NULL REFERENCES knowledge.evidence_records(id) ON DELETE RESTRICT,
    relationship_type VARCHAR(40) NOT NULL DEFAULT 'supports',
    PRIMARY KEY (event_id, evidence_id),
    CONSTRAINT ck_event_evidence_type CHECK (relationship_type IN ('supports', 'partially_supports', 'contradicts', 'contextualizes', 'does_not_address'))
);

CREATE TABLE history.event_relations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_event_id UUID NOT NULL REFERENCES history.events(id) ON DELETE CASCADE,
    target_event_id UUID NOT NULL REFERENCES history.events(id) ON DELETE CASCADE,
    relation_type VARCHAR(40) NOT NULL,
    evidence_id UUID REFERENCES knowledge.evidence_records(id) ON DELETE SET NULL,
    explanation TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_event_relation_not_self CHECK (source_event_id <> target_event_id),
    CONSTRAINT ck_event_relation_type CHECK (relation_type IN ('PRECEDES', 'FOLLOWS', 'CONTEMPORARY_WITH', 'POSSIBLY_RELATED', 'CAUSALLY_SUPPORTED', 'CULTURALLY_CONNECTED', 'GEOGRAPHICALLY_CONNECTED'))
);

CREATE TABLE history.event_impacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES history.events(id) ON DELETE CASCADE,
    impact_category VARCHAR(40) NOT NULL,
    description TEXT NOT NULL,
    impact_scale VARCHAR(30),
    evidence_id UUID REFERENCES knowledge.evidence_records(id) ON DELETE SET NULL
);

CREATE TABLE history.civilizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    region_id UUID REFERENCES history.regions(id) ON DELETE SET NULL,
    chronology_id UUID REFERENCES chronology.date_assertions(id) ON DELETE SET NULL,
    description TEXT NOT NULL DEFAULT '',
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'unreviewed'
);

CREATE TABLE history.kingdoms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    region_id UUID REFERENCES history.regions(id) ON DELETE SET NULL,
    chronology_id UUID REFERENCES chronology.date_assertions(id) ON DELETE SET NULL,
    description TEXT NOT NULL DEFAULT '',
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'unreviewed'
);

CREATE TABLE history.historical_figures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    alternate_names TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    chronology_id UUID REFERENCES chronology.date_assertions(id) ON DELETE SET NULL,
    biography TEXT NOT NULL DEFAULT '',
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'unreviewed'
);

CREATE TABLE history.historical_sites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    site_code VARCHAR(100) UNIQUE,
    name TEXT NOT NULL,
    site_type VARCHAR(60),
    region_id UUID REFERENCES history.regions(id) ON DELETE SET NULL,
    latitude NUMERIC(10,7),
    longitude NUMERIC(10,7),
    location_precision VARCHAR(30),
    description TEXT NOT NULL DEFAULT '',
    preservation_status VARCHAR(40),
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    CONSTRAINT ck_site_latitude CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    CONSTRAINT ck_site_longitude CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
);

CREATE TABLE history.site_periods (
    site_id UUID NOT NULL REFERENCES history.historical_sites(id) ON DELETE CASCADE,
    period_id UUID NOT NULL REFERENCES chronology.time_periods(id) ON DELETE RESTRICT,
    chronology_id UUID REFERENCES chronology.date_assertions(id) ON DELETE SET NULL,
    evidence_id UUID REFERENCES knowledge.evidence_records(id) ON DELETE SET NULL,
    notes TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (site_id, period_id)
);

CREATE TABLE history.archaeological_sites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    historical_site_id UUID UNIQUE REFERENCES history.historical_sites(id) ON DELETE CASCADE,
    excavation_status VARCHAR(40),
    stratigraphy_notes TEXT NOT NULL DEFAULT '',
    dating_notes TEXT NOT NULL DEFAULT ''
);

CREATE TABLE history.artifacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    artifact_type VARCHAR(60),
    archaeological_site_id UUID REFERENCES history.archaeological_sites(id) ON DELETE SET NULL,
    chronology_id UUID REFERENCES chronology.date_assertions(id) ON DELETE SET NULL,
    description TEXT NOT NULL DEFAULT '',
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    license_status VARCHAR(24) NOT NULL DEFAULT 'unknown',
    CONSTRAINT ck_artifact_license CHECK (license_status IN ('unknown', 'review_required', 'approved', 'restricted', 'prohibited'))
);

CREATE TABLE history.event_periods (
    event_id UUID NOT NULL REFERENCES history.events(id) ON DELETE CASCADE,
    period_id UUID NOT NULL REFERENCES chronology.time_periods(id) ON DELETE RESTRICT,
    PRIMARY KEY (event_id, period_id)
);

CREATE TABLE history.trade_routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    route_description TEXT NOT NULL DEFAULT '',
    chronology_id UUID REFERENCES chronology.date_assertions(id) ON DELETE SET NULL,
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'unreviewed'
);

CREATE TABLE history.migrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    origin_region_id UUID REFERENCES history.regions(id) ON DELETE SET NULL,
    destination_region_id UUID REFERENCES history.regions(id) ON DELETE SET NULL,
    chronology_id UUID REFERENCES chronology.date_assertions(id) ON DELETE SET NULL,
    description TEXT NOT NULL DEFAULT '',
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'unreviewed'
);

-- Calendar calculations are reproducible by a versioned ruleset. Saved calculations are opt-in.
CREATE TABLE calendar.weton_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_set_id UUID NOT NULL REFERENCES calendar.rule_sets(id) ON DELETE CASCADE,
    weekday_code VARCHAR(20) NOT NULL,
    pasaran_code VARCHAR(20) NOT NULL REFERENCES calendar.pasaran(code) ON DELETE RESTRICT,
    weekday_neptu SMALLINT NOT NULL,
    pasaran_neptu SMALLINT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    CONSTRAINT uq_weton_rule UNIQUE (rule_set_id, weekday_code, pasaran_code),
    CONSTRAINT ck_weekday_neptu CHECK (weekday_neptu BETWEEN 0 AND 20),
    CONSTRAINT ck_weton_pasaran_neptu CHECK (pasaran_neptu BETWEEN 0 AND 20)
);

CREATE TABLE calendar.weton_calculations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    principal_id UUID REFERENCES identity.principals(id) ON DELETE CASCADE,
    input_date DATE NOT NULL,
    weekday_code VARCHAR(20) NOT NULL,
    pasaran_code VARCHAR(20) NOT NULL REFERENCES calendar.pasaran(code) ON DELETE RESTRICT,
    weekday_value SMALLINT NOT NULL,
    pasaran_value SMALLINT NOT NULL,
    total_neptu SMALLINT NOT NULL,
    rule_set_id UUID NOT NULL REFERENCES calendar.rule_sets(id) ON DELETE RESTRICT,
    algorithm_version VARCHAR(40) NOT NULL,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_weton_values CHECK (weekday_value >= 0 AND pasaran_value >= 0 AND total_neptu = weekday_value + pasaran_value)
);

CREATE TABLE intelligence.observations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    observation_type VARCHAR(40) NOT NULL,
    observed_at TIMESTAMPTZ NOT NULL,
    location_name TEXT,
    latitude NUMERIC(10,7),
    longitude NUMERIC(10,7),
    value NUMERIC(18,6),
    unit VARCHAR(30),
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_observation_latitude CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    CONSTRAINT ck_observation_longitude CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
);

CREATE TABLE intelligence.hazard_observations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hazard_type VARCHAR(40) NOT NULL,
    observation_id UUID REFERENCES intelligence.observations(id) ON DELETE SET NULL,
    severity_label VARCHAR(30),
    official_status VARCHAR(40),
    source_name TEXT,
    source_url TEXT,
    advisory TEXT,
    observed_at TIMESTAMPTZ NOT NULL,
    is_simulated BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE intelligence.paleoclimate_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chronology_id UUID REFERENCES chronology.date_assertions(id) ON DELETE SET NULL,
    proxy_type VARCHAR(50),
    location_name TEXT,
    measurement JSONB NOT NULL DEFAULT '{}'::jsonb,
    interpretation TEXT NOT NULL DEFAULT '',
    evidence_id UUID REFERENCES knowledge.evidence_records(id) ON DELETE SET NULL
);

CREATE TABLE intelligence.geological_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chronology_id UUID REFERENCES chronology.date_assertions(id) ON DELETE SET NULL,
    geological_feature VARCHAR(60),
    location_name TEXT,
    measurement JSONB NOT NULL DEFAULT '{}'::jsonb,
    interpretation TEXT NOT NULL DEFAULT '',
    evidence_id UUID REFERENCES knowledge.evidence_records(id) ON DELETE SET NULL
);

CREATE TABLE intelligence.future_scenarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    scenario_type VARCHAR(40) NOT NULL,
    horizon_start DATE,
    horizon_end DATE,
    assumptions JSONB NOT NULL DEFAULT '{}'::jsonb,
    input_datasets JSONB NOT NULL DEFAULT '[]'::jsonb,
    model_method TEXT NOT NULL,
    model_version VARCHAR(40),
    scenario_result JSONB NOT NULL,
    limitations TEXT NOT NULL DEFAULT '',
    evidence_id UUID REFERENCES knowledge.evidence_records(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_scenario_horizon CHECK (horizon_start IS NULL OR horizon_end IS NULL OR horizon_start <= horizon_end),
    CONSTRAINT ck_scenario_inputs_array CHECK (jsonb_typeof(input_datasets) = 'array')
);

CREATE TABLE intelligence.pattern_comparisons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    pattern_type VARCHAR(40) NOT NULL,
    similarity_score NUMERIC(6,5),
    association_summary TEXT NOT NULL DEFAULT '',
    causal_status VARCHAR(30) NOT NULL DEFAULT 'not_established',
    method_version VARCHAR(40) NOT NULL,
    limitations TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_similarity_score CHECK (similarity_score IS NULL OR similarity_score BETWEEN 0 AND 1),
    CONSTRAINT ck_pattern_causality CHECK (causal_status IN ('not_established', 'correlation_only', 'causal_evidence_reviewed'))
);

CREATE TABLE intelligence.pattern_comparison_events (
    comparison_id UUID NOT NULL REFERENCES intelligence.pattern_comparisons(id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES history.events(id) ON DELETE RESTRICT,
    event_role VARCHAR(30) NOT NULL DEFAULT 'compared',
    PRIMARY KEY (comparison_id, event_id),
    CONSTRAINT ck_pattern_event_role CHECK (event_role IN ('baseline', 'comparison', 'context', 'compared'))
);

CREATE TABLE ai.agent_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_code VARCHAR(50) NOT NULL UNIQUE,
    name TEXT NOT NULL,
    domain VARCHAR(60) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    is_enabled BOOLEAN NOT NULL DEFAULT false,
    current_version VARCHAR(40),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ai.agent_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id UUID NOT NULL REFERENCES ai.agent_registry(id) ON DELETE CASCADE,
    version VARCHAR(40) NOT NULL,
    prompt_version VARCHAR(40),
    model_provider VARCHAR(50),
    model_name VARCHAR(100),
    evidence_policy JSONB NOT NULL DEFAULT '{}'::jsonb,
    evaluation_status VARCHAR(30) NOT NULL DEFAULT 'not_evaluated',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_agent_version UNIQUE (agent_id, version),
    CONSTRAINT ck_agent_evaluation_status CHECK (evaluation_status IN ('not_evaluated', 'passed', 'failed', 'retired'))
);

CREATE TABLE ai.agent_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    principal_id UUID NOT NULL REFERENCES identity.principals(id) ON DELETE CASCADE,
    session_type VARCHAR(40) NOT NULL,
    consent_record_id UUID REFERENCES identity.consent_records(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    closed_at TIMESTAMPTZ
);

CREATE TABLE ai.agent_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai.agent_sessions(id) ON DELETE CASCADE,
    agent_id UUID REFERENCES ai.agent_registry(id) ON DELETE SET NULL,
    role VARCHAR(30) NOT NULL,
    content TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_agent_message_role CHECK (role IN ('user', 'assistant', 'system', 'tool'))
);

CREATE TABLE ai.agent_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES ai.agent_sessions(id) ON DELETE CASCADE,
    agent_id UUID NOT NULL REFERENCES ai.agent_registry(id) ON DELETE RESTRICT,
    task_type VARCHAR(80) NOT NULL,
    input_hash CHAR(64),
    status VARCHAR(30) NOT NULL,
    output JSONB,
    duration_ms INTEGER,
    error_code VARCHAR(100),
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    CONSTRAINT ck_agent_run_status CHECK (status IN ('queued', 'running', 'completed', 'partial', 'failed', 'cancelled')),
    CONSTRAINT ck_agent_run_duration CHECK (duration_ms IS NULL OR duration_ms >= 0),
    CONSTRAINT ck_agent_run_time CHECK (completed_at IS NULL OR completed_at >= started_at)
);

CREATE TABLE ai.retrieval_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_run_id UUID NOT NULL REFERENCES ai.agent_runs(id) ON DELETE CASCADE,
    source_id UUID NOT NULL REFERENCES knowledge.sources(id) ON DELETE RESTRICT,
    source_version_id UUID REFERENCES knowledge.source_versions(id) ON DELETE SET NULL,
    locator TEXT,
    retrieval_rank INTEGER,
    retrieval_score NUMERIC(8,7),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_retrieval_rank CHECK (retrieval_rank IS NULL OR retrieval_rank > 0)
);

CREATE TABLE ai.agent_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_run_id UUID NOT NULL REFERENCES ai.agent_runs(id) ON DELETE CASCADE,
    evaluator VARCHAR(120) NOT NULL,
    evaluation_version VARCHAR(40) NOT NULL,
    score JSONB NOT NULL DEFAULT '{}'::jsonb,
    passed BOOLEAN NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    evaluated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE planning.recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    principal_id UUID NOT NULL REFERENCES identity.principals(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    recommendation TEXT NOT NULL,
    recommendation_type VARCHAR(40),
    limitations TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE planning.recommendation_evidence (
    recommendation_id UUID NOT NULL REFERENCES planning.recommendations(id) ON DELETE CASCADE,
    evidence_id UUID NOT NULL REFERENCES knowledge.evidence_records(id) ON DELETE RESTRICT,
    relevance_note TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (recommendation_id, evidence_id)
);

CREATE TABLE personal.reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    principal_id UUID NOT NULL REFERENCES identity.principals(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    remind_at TIMESTAMPTZ NOT NULL,
    timezone VARCHAR(60) NOT NULL DEFAULT 'Asia/Jakarta',
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_reminder_status CHECK (status IN ('pending', 'completed', 'cancelled'))
);

-- Shared journals are deferred until explicit sharing grants and policies exist.
CREATE TABLE personal.journals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    principal_id UUID NOT NULL REFERENCES identity.principals(id) ON DELETE CASCADE,
    title TEXT,
    body TEXT NOT NULL,
    visibility VARCHAR(20) NOT NULL DEFAULT 'private',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_journal_private_only CHECK (visibility = 'private')
);

CREATE TABLE personal.bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    principal_id UUID NOT NULL REFERENCES identity.principals(id) ON DELETE CASCADE,
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE CASCADE,
    event_id UUID REFERENCES history.events(id) ON DELETE CASCADE,
    manuscript_id UUID REFERENCES knowledge.manuscripts(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_bookmark_one_target CHECK (num_nonnulls(source_id, event_id, manuscript_id) = 1)
);

CREATE TABLE personal.saved_searches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    principal_id UUID NOT NULL REFERENCES identity.principals(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    query JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE system.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    principal_id UUID REFERENCES identity.principals(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100),
    resource_id TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE system.data_ingestion_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID REFERENCES knowledge.sources(id) ON DELETE SET NULL,
    integration_id UUID REFERENCES system.integration_registry(id) ON DELETE SET NULL,
    ingestion_type VARCHAR(50) NOT NULL,
    status VARCHAR(30) NOT NULL,
    records_received INTEGER NOT NULL DEFAULT 0,
    records_accepted INTEGER NOT NULL DEFAULT 0,
    records_rejected INTEGER NOT NULL DEFAULT 0,
    error_summary TEXT,
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    CONSTRAINT ck_ingestion_counts CHECK (records_received >= 0 AND records_accepted >= 0 AND records_rejected >= 0),
    CONSTRAINT ck_ingestion_status CHECK (status IN ('queued', 'running', 'completed', 'partial', 'failed', 'rejected')),
    CONSTRAINT ck_ingestion_time CHECK (completed_at IS NULL OR completed_at >= started_at)
);

-- Row-Level Security is defense in depth. The backend must set app.principal_id
-- transaction-locally after authentication and must connect as a non-owner role.
ALTER TABLE identity.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity.profiles FORCE ROW LEVEL SECURITY;
CREATE POLICY profiles_owner_policy ON identity.profiles
    USING (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid)
    WITH CHECK (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid);

ALTER TABLE personal.reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal.reminders FORCE ROW LEVEL SECURITY;
CREATE POLICY reminders_owner_policy ON personal.reminders
    USING (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid)
    WITH CHECK (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid);

ALTER TABLE personal.journals ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal.journals FORCE ROW LEVEL SECURITY;
CREATE POLICY journals_owner_policy ON personal.journals
    USING (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid)
    WITH CHECK (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid);

ALTER TABLE personal.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal.bookmarks FORCE ROW LEVEL SECURITY;
CREATE POLICY bookmarks_owner_policy ON personal.bookmarks
    USING (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid)
    WITH CHECK (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid);

ALTER TABLE personal.saved_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal.saved_searches FORCE ROW LEVEL SECURITY;
CREATE POLICY saved_searches_owner_policy ON personal.saved_searches
    USING (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid)
    WITH CHECK (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid);

ALTER TABLE planning.recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE planning.recommendations FORCE ROW LEVEL SECURITY;
CREATE POLICY recommendations_owner_policy ON planning.recommendations
    USING (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid)
    WITH CHECK (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid);

ALTER TABLE ai.agent_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai.agent_sessions FORCE ROW LEVEL SECURITY;
CREATE POLICY agent_sessions_owner_policy ON ai.agent_sessions
    USING (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid)
    WITH CHECK (principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid);

ALTER TABLE ai.agent_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai.agent_messages FORCE ROW LEVEL SECURITY;
CREATE POLICY agent_messages_session_owner_policy ON ai.agent_messages
    USING (EXISTS (
        SELECT 1 FROM ai.agent_sessions s
        WHERE s.id = session_id
          AND s.principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid
    ))
    WITH CHECK (EXISTS (
        SELECT 1 FROM ai.agent_sessions s
        WHERE s.id = session_id
          AND s.principal_id = NULLIF(current_setting('app.principal_id', true), '')::uuid
    ));

CREATE INDEX idx_sources_verification ON knowledge.sources(verification_status);
CREATE INDEX idx_sources_type ON knowledge.sources(source_type);
CREATE INDEX idx_calendar_day_date ON calendar.calendar_days(gregorian_date);
CREATE INDEX idx_calendar_conversion_input ON calendar.calendar_conversions(input_date_text);
CREATE INDEX idx_weton_calculation_date ON calendar.weton_calculations(input_date);
CREATE INDEX idx_date_assertion_type ON chronology.date_assertions(date_type);
CREATE INDEX idx_date_assertion_year_range ON chronology.date_assertions(lower_year_astronomical, upper_year_astronomical);
CREATE INDEX idx_events_category ON history.events(category_id);
CREATE INDEX idx_events_chronology ON history.events(chronology_id);
CREATE INDEX idx_event_locations_event ON history.event_locations(event_id);
CREATE INDEX idx_observations_type_time ON intelligence.observations(observation_type, observed_at);
CREATE INDEX idx_agent_messages_session_time ON ai.agent_messages(session_id, created_at);
CREATE INDEX idx_personal_reminders_owner_time ON personal.reminders(principal_id, remind_at);
CREATE INDEX idx_audit_logs_time ON system.audit_logs(occurred_at);
CREATE INDEX idx_ingestion_source_time ON system.data_ingestion_logs(source_id, started_at);
