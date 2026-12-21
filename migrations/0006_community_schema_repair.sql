-- Repair community presence IDs and ensure default community profiles exist.
-- Student IDs are UUID strings, so an INTEGER PRIMARY KEY cannot store them.

CREATE TABLE IF NOT EXISTS community_profiles (
  profile_key TEXT PRIMARY KEY CHECK (profile_key IN ('group','updates')),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  avatar TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO community_profiles (profile_key,name,description,avatar)
VALUES
  ('group','Gwoup Elèv SpeakEasy','Tout elèv · Tout nivo',''),
  ('updates','Anons SpeakEasy','Nouvèl ak mesaj ofisyèl','');

DROP TABLE IF EXISTS community_presence;
CREATE TABLE community_presence (
  student_id TEXT PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
  last_seen TEXT NOT NULL DEFAULT (datetime('now')),
  typing_until TEXT
);
CREATE INDEX IF NOT EXISTS community_presence_last_seen_idx ON community_presence(last_seen);
