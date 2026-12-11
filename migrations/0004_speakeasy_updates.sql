-- SpeakEasy official admin-only announcements
CREATE TABLE IF NOT EXISTS speakeasy_updates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 100),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 3000),
  category TEXT NOT NULL DEFAULT 'announcement' CHECK (category IN ('announcement','congratulations','app_update')),
  created_by TEXT NOT NULL REFERENCES students(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS speakeasy_updates_created_idx ON speakeasy_updates(id DESC);
