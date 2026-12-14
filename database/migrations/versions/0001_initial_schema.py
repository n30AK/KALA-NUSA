"""Initial local-first schema foundation.

Revision ID: 0001_initial_schema
Revises:
"""
from pathlib import Path

import sqlparse
from alembic import op

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None

SCHEMA_SQL = Path(__file__).resolve().parents[2] / "sql" / "0001_initial_schema.sql"


def upgrade() -> None:
    # Execute complete SQL statements individually for psycopg 3 compatibility.
    for statement in sqlparse.split(SCHEMA_SQL.read_text(encoding="utf-8")):
        statement = statement.strip().rstrip(";").strip()
        if statement:
            op.execute(statement)


def downgrade() -> None:
    # Deliberately non-automatic: this revision owns user data after upgrade.
    # Dropping schemas is destructive and requires explicit operator approval.
    raise RuntimeError(
        "Destructive downgrade is disabled. Review database/sql/0001_initial_schema_down.sql, "
        "back up the local database, and run the rollback manually only with explicit approval."
    )
