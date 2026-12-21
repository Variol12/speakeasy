-- SpeakEasy D1 schema
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  selected_level TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sessions_student_id ON sessions(student_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS student_data (
  student_id TEXT PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
  data_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Web Push notifications (background notifications while the app is closed)
CREATE TABLE IF NOT EXISTS push_config (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  public_key TEXT NOT NULL,
  private_jwk TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  expiration_time INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_student_id
  ON push_subscriptions(student_id);

-- Native Firebase Cloud Messaging tokens for Android and iOS app installs.
CREATE TABLE IF NOT EXISTS native_push_tokens (
  token TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('android', 'ios')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_native_push_tokens_student_id
  ON native_push_tokens(student_id);


-- Shared student community (current Worker API schema)
CREATE TABLE IF NOT EXISTS community_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 1000),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  media_data TEXT,
  reply_to_id INTEGER REFERENCES community_messages(id) ON DELETE SET NULL,
  deleted_at TEXT
);
CREATE INDEX IF NOT EXISTS community_messages_created_idx ON community_messages(id DESC);
CREATE INDEX IF NOT EXISTS community_messages_student_idx ON community_messages(student_id, id DESC);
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

CREATE TABLE IF NOT EXISTS community_presence (
  student_id TEXT PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
  last_seen TEXT NOT NULL DEFAULT (datetime('now')),
  typing_until TEXT
);
CREATE INDEX IF NOT EXISTS community_presence_last_seen_idx ON community_presence(last_seen);
