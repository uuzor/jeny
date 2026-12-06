-- Runs once on first Postgres boot (docker-entrypoint-initdb.d).
-- One Postgres for: app (jenyai), Nango (nango). Back up both.
CREATE DATABASE nango;
\c jenyai
CREATE EXTENSION IF NOT EXISTS vector;
