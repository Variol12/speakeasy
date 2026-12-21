-- Repair the shared student community schema used by the current Worker API.
-- The original chat migration created only text messages; current chat also needs
-- photos, replies and soft deletion. Presence IDs must match students.id (TEXT UUIDs).

ALTER TABLE community_messages ADD COLUMN media_data TEXT;
ALTER TABLE community_messages ADD COLUMN reply_to_id INTEGER REFERENCES community_messages(id) ON DELETE SET NULL;
ALTER TABLE community_messages ADD COLUMN deleted_at TEXT;

CREATE INDEX IF NOT EXISTS community_messages_reply_idx ON community_messages(reply_to_id);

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

-- Presence is temporary. Recreate it with TEXT IDs because student IDs are UUID strings.
DROP TABLE IF EXISTS community_presence;
CREATE TABLE community_presence (
  student_id TEXT PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
  last_seen TEXT NOT NULL DEFAULT (datetime('now')),
  typing_until TEXT
);
CREATE INDEX IF NOT EXISTS community_presence_last_seen_idx ON community_presence(last_seen);
