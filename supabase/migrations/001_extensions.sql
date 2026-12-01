-- 001_extensions.sql
-- Pixelise: extensions required for the backend.
-- Idempotent.

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- pgmq provides durable queue tables (Supabase Queues).
-- Install via the Supabase pgmq extension in the project; guard the create so
-- the migration is safe on projects where it is already enabled.
create extension if not exists "pgmq";
