-- Run once in the D1 console (and once more on a separate D1 database for staging).
-- Safe to run again: every statement is IF NOT EXISTS.

CREATE TABLE IF NOT EXISTS subscribers (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  email       TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL DEFAULT '',
  blogs       INTEGER NOT NULL DEFAULT 1,
  essays      INTEGER NOT NULL DEFAULT 1,
  source      TEXT NOT NULL DEFAULT '',
  token       TEXT NOT NULL,                 -- private unsubscribe token
  status      TEXT NOT NULL DEFAULT 'active',-- active | unsubscribed
  ip_hash     TEXT NOT NULL DEFAULT '',      -- salted hash, used only for rate limiting
  created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TEXT
);
CREATE INDEX IF NOT EXISTS idx_sub_ip ON subscribers (ip_hash, created_at);

CREATE TABLE IF NOT EXISTS reactions (
  slug        TEXT NOT NULL,
  voter       TEXT NOT NULL,                 -- salted hash of visitor, one reaction each
  value       INTEGER NOT NULL CHECK (value IN (1,-1)),
  updated_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (slug, voter)
);

CREATE TABLE IF NOT EXISTS comments (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  slug        TEXT NOT NULL,
  name        TEXT NOT NULL,
  body        TEXT NOT NULL,
  voter       TEXT NOT NULL DEFAULT '',
  hidden      INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_comments_slug ON comments (slug, hidden, id);
CREATE INDEX IF NOT EXISTS idx_comments_voter ON comments (voter, created_at);

CREATE TABLE IF NOT EXISTS waitlist (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  contact_type  TEXT NOT NULL,
  contact_value TEXT NOT NULL,
  other_app     TEXT DEFAULT '',
  design        TEXT DEFAULT '',
  price         TEXT DEFAULT '',
  consent       INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (contact_type, contact_value)
);

-- Look settings the admin page can change (default palette, visitor picker on/off)
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
