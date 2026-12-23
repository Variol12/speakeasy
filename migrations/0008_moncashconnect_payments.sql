-- Preserve historical Tranzak records while isolating new MonCashConnect transactions.
-- Also allow the four subscription prices shown in the current SpeakEasy checkout.
CREATE TABLE payments_new (
 id TEXT PRIMARY KEY,
 student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
 reference TEXT NOT NULL UNIQUE,
 transaction_id TEXT NOT NULL UNIQUE,
 provider TEXT NOT NULL DEFAULT 'tranzak',
 amount INTEGER NOT NULL CHECK (amount IN (150,300,450,1800,500,1000,1500,6000)),
 currency TEXT NOT NULL CHECK (currency='HTG'),
 payment_method TEXT NOT NULL CHECK (payment_method IN ('moncash','natcash')),
 status TEXT NOT NULL CHECK (status IN ('pending','processing','completed','failed','refunded')),
 payment_url TEXT,
 created_at TEXT NOT NULL DEFAULT (datetime('now')),
 updated_at TEXT NOT NULL DEFAULT (datetime('now')),
 paid_at TEXT,
 subscription_granted_at TEXT
);
INSERT INTO payments_new (id,student_id,reference,transaction_id,provider,amount,currency,payment_method,status,payment_url,created_at,updated_at,paid_at,subscription_granted_at)
SELECT id,student_id,reference,transaction_id,'tranzak',amount,currency,payment_method,status,payment_url,created_at,updated_at,paid_at,subscription_granted_at FROM payments;
DROP TABLE payments;
ALTER TABLE payments_new RENAME TO payments;
CREATE INDEX IF NOT EXISTS payments_student_created_idx ON payments(student_id,created_at DESC);
