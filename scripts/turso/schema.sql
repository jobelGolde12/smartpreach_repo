-- SmartPreach Turso schema
-- Idempotent: safe to run repeatedly. No destructive statements.
-- Usage: turso db shell smartpreach < scripts/turso/schema.sql

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS verses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  book TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  verse INTEGER NOT NULL,
  text TEXT NOT NULL,
  translation TEXT DEFAULT 'kjv',
  reference TEXT NOT NULL UNIQUE,
  displayed_at INTEGER,
  created_at INTEGER DEFAULT (strftime('%s', 'now'))
);

CREATE TABLE IF NOT EXISTS search_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  query TEXT NOT NULL,
  result_count INTEGER,
  created_at INTEGER DEFAULT (strftime('%s', 'now'))
);

CREATE TABLE IF NOT EXISTS favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  verse_id INTEGER,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (verse_id) REFERENCES verses(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_verses_reference ON verses(reference);
CREATE INDEX IF NOT EXISTS idx_verses_displayed_at ON verses(displayed_at);
CREATE INDEX IF NOT EXISTS idx_verses_text_fts ON verses(text);

-- A verse can only be favorited once; this makes INSERT OR IGNORE effective.
CREATE UNIQUE INDEX IF NOT EXISTS idx_favorites_verse ON favorites(verse_id);

CREATE TABLE IF NOT EXISTS sermons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  date TEXT,
  series TEXT,
  created_at INTEGER DEFAULT (strftime('%s','now')),
  updated_at INTEGER DEFAULT (strftime('%s','now'))
);

CREATE TABLE IF NOT EXISTS outline_points (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sermon_id INTEGER NOT NULL,
  parent_id INTEGER,
  position INTEGER NOT NULL,
  title TEXT,
  body TEXT,
  verse_reference TEXT,
  FOREIGN KEY (sermon_id) REFERENCES sermons(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_outline_sermon ON outline_points(sermon_id);

CREATE TABLE IF NOT EXISTS playlists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  is_series INTEGER DEFAULT 0,
  created_at INTEGER DEFAULT (strftime('%s','now')),
  updated_at INTEGER DEFAULT (strftime('%s','now'))
);

CREATE TABLE IF NOT EXISTS playlist_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  playlist_id INTEGER NOT NULL,
  position INTEGER NOT NULL,
  book TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  verse INTEGER NOT NULL,
  end_verse INTEGER,
  reference TEXT NOT NULL,
  text TEXT,
  FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_playlist_items_pid ON playlist_items(playlist_id);

CREATE TABLE IF NOT EXISTS collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at INTEGER DEFAULT (strftime('%s','now'))
);

CREATE TABLE IF NOT EXISTS collection_verses (
  collection_id INTEGER,
  verse_id INTEGER,
  position INTEGER,
  PRIMARY KEY (collection_id, verse_id),
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
  FOREIGN KEY (verse_id) REFERENCES verses(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS verse_tags (
  verse_id INTEGER,
  tag_id INTEGER,
  PRIMARY KEY (verse_id, tag_id)
);

CREATE INDEX IF NOT EXISTS idx_collection_verses_verse ON collection_verses(verse_id);
CREATE INDEX IF NOT EXISTS idx_verse_tags_tag ON verse_tags(tag_id);

CREATE TABLE IF NOT EXISTS presentation_sessions (
  id TEXT PRIMARY KEY,
  pin_hash TEXT,
  created_at INTEGER DEFAULT (strftime('%s','now')),
  last_active INTEGER DEFAULT (strftime('%s','now')),
  state_json TEXT
);

CREATE TABLE IF NOT EXISTS usage_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,
  payload TEXT,
  created_at INTEGER DEFAULT (strftime('%s','now'))
);

CREATE TABLE IF NOT EXISTS offline_cache_meta (
  key TEXT PRIMARY KEY,
  value TEXT
);

CREATE INDEX IF NOT EXISTS idx_search_logs_created ON search_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_usage_events_created ON usage_events(created_at);

-- Full-text keyword search over saved verses. External content keeps the index
-- in sync with the verses table through the triggers below.
CREATE VIRTUAL TABLE IF NOT EXISTS verses_fts USING fts5(
  text, reference, book,
  content='verses',
  content_rowid='id',
  tokenize='unicode61 remove_diacritics 2'
);

CREATE TRIGGER IF NOT EXISTS verses_fts_ai AFTER INSERT ON verses BEGIN
  INSERT INTO verses_fts(rowid, text, reference, book)
  VALUES (new.id, new.text, new.reference, new.book);
END;

CREATE TRIGGER IF NOT EXISTS verses_fts_ad AFTER DELETE ON verses BEGIN
  INSERT INTO verses_fts(verses_fts, rowid, text, reference, book)
  VALUES ('delete', old.id, old.text, old.reference, old.book);
END;

CREATE TRIGGER IF NOT EXISTS verses_fts_au AFTER UPDATE ON verses BEGIN
  INSERT INTO verses_fts(verses_fts, rowid, text, reference, book)
  VALUES ('delete', old.id, old.text, old.reference, old.book);
  INSERT INTO verses_fts(rowid, text, reference, book)
  VALUES (new.id, new.text, new.reference, new.book);
END;

INSERT INTO verses_fts(verses_fts) VALUES('rebuild');
