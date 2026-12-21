-- Tables used by the teacher messaging and AI voice evaluation APIs.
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

CREATE TABLE IF NOT EXISTS ai_daily_usage (
  usage_date TEXT PRIMARY KEY,
  voice_evaluations INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
