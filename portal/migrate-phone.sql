-- Dec 25: one-tap Accept on job cards. Run once on the live database.
ALTER TABLE jobs ADD COLUMN accepted_at TEXT;
