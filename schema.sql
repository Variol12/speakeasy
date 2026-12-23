-- SpeakEasy D1 schema
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  selected_level TEXT,
  google_sub TEXT,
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

CREATE UNIQUE INDEX IF NOT EXISTS idx_students_google_sub ON students(google_sub) WHERE google_sub IS NOT NULL;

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

-- Teacher/student messages and replies
CREATE TABLE IF NOT EXISTS teacher_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id TEXT NOT NULL REFERENCES students(id),
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  reply TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  replied_at TEXT,
  reply_seen_at TEXT
);
CREATE INDEX IF NOT EXISTS teacher_messages_student_created_idx ON teacher_messages(student_id, id DESC);

-- Daily quota for AI voice evaluations
CREATE TABLE IF NOT EXISTS ai_daily_usage (
  usage_date TEXT PRIMARY KEY,
  voice_evaluations INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Subscription payments and access
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  reference TEXT NOT NULL UNIQUE,
  transaction_id TEXT NOT NULL UNIQUE,
  provider TEXT NOT NULL DEFAULT 'tranzak',
  amount INTEGER NOT NULL CHECK (amount IN (150, 300, 450, 1800, 500, 1000, 1500, 6000)),
  currency TEXT NOT NULL CHECK (currency = 'HTG'),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('moncash','natcash')),
  status TEXT NOT NULL CHECK (status IN ('pending','processing','completed','failed','refunded')),
  payment_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT,
  subscription_granted_at TEXT
);
CREATE INDEX IF NOT EXISTS payments_student_created_idx ON payments(student_id, created_at DESC);

CREATE TABLE IF NOT EXISTS subscriptions (
  student_id TEXT PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('active','expired')),
  starts_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Official administrator announcements
CREATE TABLE IF NOT EXISTS speakeasy_updates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 100),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 3000),
  category TEXT NOT NULL DEFAULT 'announcement' CHECK (category IN ('announcement','congratulations','app_update')),
  created_by TEXT NOT NULL REFERENCES students(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS speakeasy_updates_created_idx ON speakeasy_updates(id DESC);
