-- Dec 27: where each pro is based, homeowner star ratings, and faster counts for the admin to-do list.
ALTER TABLE contractors ADD COLUMN city TEXT;
ALTER TABLE contractors ADD COLUMN zip TEXT;
CREATE TABLE IF NOT EXISTS ratings (job_id INTEGER PRIMARY KEY REFERENCES jobs(id), contractor_id INTEGER NOT NULL REFERENCES contractors(id), stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5), comment TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT);
CREATE INDEX IF NOT EXISTS ratings_by_contractor ON ratings(contractor_id);
CREATE INDEX IF NOT EXISTS events_by_kind_at ON events(kind, at);
CREATE INDEX IF NOT EXISTS invoices_by_status_due ON invoices(status, due_on);
CREATE INDEX IF NOT EXISTS extensions_by_status ON extensions(status);
CREATE INDEX IF NOT EXISTS jobs_by_contractor_status ON jobs(contractor_id, status);
