-- SpeakEasy shared Student Board chat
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
