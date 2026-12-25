-- Dec 25: homeowner-to-pro chat. Run once on the live database.
ALTER TABLE jobs ADD COLUMN homeowner_email TEXT;
ALTER TABLE jobs ADD COLUMN homeowner_hash TEXT;
CREATE INDEX IF NOT EXISTS jobs_by_homeowner ON jobs(homeowner_hash);
CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, job_id INTEGER NOT NULL, sender TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS messages_by_job ON messages(job_id, id);
CREATE TABLE IF NOT EXISTS hsessions (token_hash TEXT PRIMARY KEY, email_hash TEXT NOT NULL, csrf TEXT NOT NULL, demo INTEGER NOT NULL DEFAULT 0, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL);
