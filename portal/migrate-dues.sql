-- Dec 25: invoice-due reminders. Run once on the live database.
CREATE TABLE IF NOT EXISTS reminders (invoice_id INTEGER NOT NULL, step TEXT NOT NULL, sent_at TEXT, PRIMARY KEY (invoice_id, step));
