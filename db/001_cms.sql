-- PostgreSQL schema for the local CMS.
-- Adapted from the MySQL cms entities migration:
--   tulisan is stored as halaman
--   majalah is omitted
--   deleted_at is added so the admin trash action is real
--   cms_chrome stores navigation and footer payloads

CREATE TABLE IF NOT EXISTS gambar (
  id UUID PRIMARY KEY,
  path VARCHAR(500) NOT NULL,
  original_name VARCHAR(255) NOT NULL DEFAULT '',
  mime VARCHAR(100) NOT NULL DEFAULT 'image/jpeg',
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL,
  CONSTRAINT uq_gambar_path UNIQUE (path)
);

CREATE TABLE IF NOT EXISTS pdf (
  id UUID PRIMARY KEY,
  path VARCHAR(500) NOT NULL,
  original_name VARCHAR(255) NOT NULL DEFAULT '',
  mime VARCHAR(100) NOT NULL DEFAULT 'application/pdf',
  size_bytes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL,
  CONSTRAINT uq_pdf_path UNIQUE (path)
);

CREATE TABLE IF NOT EXISTS halaman (
  id UUID PRIMARY KEY,
  jenis VARCHAR(32) NOT NULL CHECK (jenis IN ('news', 'opini', 'kepakaran', 'pengumuman', 'agenda', 'vidio')),
  slug VARCHAR(255) NOT NULL,
  title VARCHAR(500) NOT NULL,
  excerpt TEXT NULL,
  author VARCHAR(255) NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED')),
  highlight BOOLEAN NOT NULL DEFAULT FALSE,
  cover_gambar_id UUID NULL REFERENCES gambar (id) ON DELETE SET NULL,
  publish_date DATE NULL,
  views INTEGER NOT NULL DEFAULT 0,
  puck_data JSONB NULL,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL,
  deleted_at TIMESTAMPTZ NULL,
  CONSTRAINT uq_halaman_jenis_slug UNIQUE (jenis, slug)
);

CREATE INDEX IF NOT EXISTS idx_halaman_status ON halaman (status);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'editor' CHECK (role IN ('superadmin', 'admin', 'editor')),
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL,
  CONSTRAINT uq_users_username UNIQUE (username)
);

CREATE TABLE IF NOT EXISTS cms_chrome (
  chrome_key VARCHAR(64) PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);
