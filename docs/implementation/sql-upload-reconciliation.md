# Reconciliation review — uploaded SQL drafts

Reviewed user attachments `0001_foundation.sql` and `0002_seed_demo.sql` against the current repository DDL, Alembic revision, seed, and governance constraints. The uploaded files were treated as reference material; they do not silently replace the current schema or migration.

## Decision summary

- Keep `database/sql/0001_initial_schema.sql` as the current source DDL and `database/migrations/versions/0001_initial_schema.py` as its Alembic wrapper. The repository version is more complete for provenance, date uncertainty, security, and local-first defaults.
- Reconcile the compatible taxonomy from uploaded seed 0002 into `database/seeds/0001_demo.sql`: the general category codes `GEO`, `CLM`, `DIS`, `CIV`, `CUL`, `ECO`, and `AST` are now idempotently seeded. They are labels only; in particular `DIS` is not an alert, live observation, or prediction.
- Align the demonstration date's human-readable label with the uploaded example: `501–401 SM` corresponds to astronomical year values `-500` through `-400` under the existing era note (`1 SM = 0`). The fixture remains unreviewed, explicitly demo-only, source-linked, and does not assert an actual event.
- Keep the repository seed's stable IDs / unique codes and `ON CONFLICT` behavior. Do not import the uploaded seed as-is because it does not match the current DDL.

## Main structural differences

| Area | Uploaded foundation | Current repository baseline | Reconciliation |
|---|---|---|---|
| Scope | 43 tables | 67 tables | Retain the broader domain baseline pending review; the upload omits entities and relationships in the provided database specification. |
| Source/provenance | Singular `creator`, `url`, minimal review status | Creators array, source versions, license registry/review, evidence-source and date-assertion-source joins, reviewer metadata | Retain richer provenance and licensing. |
| Verification | Includes `reviewed`; lacks the full review/revision vocabulary | Uses `unreviewed`, `source_identified`, `under_review`, `verified`, `disputed`, `superseded`, `withdrawn` where appropriate | Retain domain vocabulary; no automatic promotion to verified. |
| Calendar/chronology | Calendar codes in conversions are not FK-backed; date assertion has no calendar/era FKs; no `APPROXIMATE_YEAR` type | Versioned rule sets and FK-backed registries; explicit range, era and age-scale constraints | Retain stronger references and date-shape checks. |
| Personal data | Journal permits `shared`; no RLS policies in the uploaded SQL | Journal is constrained to `private`; owner-scoped RLS is enabled/forced for selected private tables | Do not permit sharing without an approved sharing-grant and policy design. RLS still requires a non-owner DB role and transaction-local principal context. |
| AI/local-first | `ai.agent_registry.is_enabled` defaults to `true` | Defaults to `false`; scenarios/records include limitations | Retain disabled-by-default behavior. No live AI or external provider is activated. |
| Pattern comparison | `event_ids UUID[]` | Normalized `pattern_comparison_events` with FK constraints | Retain normalized relations so event references can be validated. |
| Hazard categories | Includes a general disaster taxonomy label | Taxonomy may be seeded but no event observation is implied | Adopt `DIS` only as a category label, never as a forecast or incident assertion. |

## Compatibility findings for uploaded `0002_seed_demo.sql`

It cannot be run unchanged against the current repository schema: its insert names `knowledge.sources.description`, while `knowledge.sources` in the current DDL has no `description` column. The repository has structured fields such as `reliability_notes`, license metadata, and verification fields instead. Since the uploaded file wraps its work in a transaction, that mismatch would abort the seed transaction. Its source/date/event existence checks also do not provide the same durable unique-key protection as the repo fixture IDs and source/category codes.

The uploaded date example itself is useful as a fixture: the stated 501–401 SM is consistent with astronomical years -500 to -400. The repo seed keeps that explanatory notation but also fills calendar/era, dating-method, uncertainty, and source-link fields expected by the stronger schema.

## Not accepted from the upload

- Shared journals without share grants/RLS.
- AI enabled by default.
- Array-packed event foreign keys.
- A weaker verification vocabulary or omission of licensing/source-version records.
- Direct execution as Alembic migration input: the attachment contains its own `BEGIN`/`COMMIT` and does not form the current migration's exact DDL contract.

## Validation status

This is a source-to-source compatibility review, not a PostgreSQL execution. The repo's static contract suite should be rerun after updates. No uploaded SQL was run against a database, and the existing outstanding PostgreSQL/RLS acceptance items remain open.
