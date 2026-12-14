"""Static contract checks; these do not execute PostgreSQL DDL."""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[2]
DDL = (ROOT / "database/sql/0001_initial_schema.sql").read_text(encoding="utf-8")
SEED = (ROOT / "database/seeds/0001_demo.sql").read_text(encoding="utf-8")
ERD = (ROOT / "docs/architecture/database-erd.md").read_text(encoding="utf-8")


class DatabaseSchemaContractTests(unittest.TestCase):
    def test_erd_table_count_matches_ddl(self):
        actual = len(re.findall(r"^CREATE TABLE\s+", DDL, re.MULTILINE | re.IGNORECASE))
        documented = int(re.search(r"Jumlah tabel: \*\*(\d+)\*\*", ERD).group(1))
        self.assertEqual(actual, documented)

    def test_requested_domain_schemas_exist(self):
        schemas = set(re.findall(r"^CREATE SCHEMA IF NOT EXISTS (\w+);", DDL, re.MULTILINE))
        self.assertEqual(
            schemas,
            {"identity", "calendar", "chronology", "knowledge", "history", "intelligence", "ai", "planning", "personal", "system"},
        )

    def test_personal_rows_have_owner_and_private_journal_default(self):
        self.assertRegex(DDL, r"CREATE TABLE personal\.journals\s*\([\s\S]*?principal_id UUID NOT NULL REFERENCES identity\.principals")
        self.assertIn("visibility VARCHAR(20) NOT NULL DEFAULT 'private'", DDL)
        self.assertIn("CONSTRAINT ck_journal_private_only CHECK (visibility = 'private')", DDL)

    def test_rls_is_enabled_and_forced_for_private_tables(self):
        for table in ("personal.journals", "personal.reminders", "personal.bookmarks", "personal.saved_searches", "ai.agent_sessions"):
            self.assertIn(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY", DDL)
            self.assertIn(f"ALTER TABLE {table} FORCE ROW LEVEL SECURITY", DDL)

    def test_date_assertions_keep_ranges_and_uncertainty(self):
        for fragment in ("lower_year_astronomical", "upper_year_astronomical", "minimum_age_years", "maximum_age_years", "uncertainty_note", "original_date_text"):
            self.assertIn(fragment, DDL)
        self.assertIn("ck_year_range_order", DDL)
        self.assertIn("ck_age_range_order", DDL)

    def test_seed_is_explicitly_demo_and_has_no_principal(self):
        self.assertIn("DEMO ONLY", SEED)
        self.assertIn("DEMO-SOURCE-0001", SEED)
        self.assertNotRegex(SEED, r"INSERT INTO identity\.principals\b")
        self.assertNotIn("verified'", SEED)

    def test_reconciled_categories_are_labels_not_hazard_forecasts(self):
        for code in ("GEO", "CLM", "DIS", "CIV", "CUL", "ECO", "AST", "DEMO"):
            self.assertIn(f"('{code}'", SEED)
        self.assertIn("bukan peringatan atau ramalan bencana", SEED)
        self.assertIn("501–401 SM (angka astronomis -500 sampai -400)", SEED)

    def test_migration_downgrade_requires_operator_action(self):
        migration = (ROOT / "database/migrations/versions/0001_initial_schema.py").read_text(encoding="utf-8")
        self.assertIn("Destructive downgrade is disabled", migration)
        self.assertIn("0001_initial_schema_down.sql", migration)


if __name__ == "__main__":
    unittest.main()
