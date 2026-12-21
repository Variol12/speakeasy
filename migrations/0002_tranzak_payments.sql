-- SpeakEasy Tranzak subscriptions and payment records
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  reference TEXT NOT NULL UNIQUE,
  transaction_id TEXT NOT NULL UNIQUE,
  amount INTEGER NOT NULL CHECK (amount IN (500, 1000, 1500, 6000)),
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
