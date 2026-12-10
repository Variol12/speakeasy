-- Link Google identities to student accounts. Existing password accounts remain unchanged.
ALTER TABLE students ADD COLUMN google_sub TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_students_google_sub ON students(google_sub) WHERE google_sub IS NOT NULL;
