-- DESTRUCTIVE rollback for a disposable local database only.
-- This drops all data in these KALA NUSA schemas. Take a backup and obtain explicit approval first.
DROP SCHEMA IF EXISTS personal CASCADE;
DROP SCHEMA IF EXISTS planning CASCADE;
DROP SCHEMA IF EXISTS ai CASCADE;
DROP SCHEMA IF EXISTS intelligence CASCADE;
DROP SCHEMA IF EXISTS history CASCADE;
DROP SCHEMA IF EXISTS knowledge CASCADE;
DROP SCHEMA IF EXISTS chronology CASCADE;
DROP SCHEMA IF EXISTS calendar CASCADE;
DROP SCHEMA IF EXISTS identity CASCADE;
DROP SCHEMA IF EXISTS system CASCADE;
-- pgcrypto is left installed because it may be shared by other local databases.
