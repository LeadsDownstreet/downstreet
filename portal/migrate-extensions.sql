-- More time on invoices (Dec 27): one request per invoice, up to 7 days, admin approves.
-- If an approved date passes unpaid, the pro's agreement ends (no new jobs) until an admin restores it.
CREATE TABLE IF NOT EXISTS extensions (
  id INTEGER PRIMARY KEY,
  invoice_id INTEGER NOT NULL UNIQUE REFERENCES invoices(id),
  contractor_id INTEGER NOT NULL REFERENCES contractors(id),
  days INTEGER NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  old_due TEXT,
  new_due TEXT,
  decided_by TEXT,
  decided_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE contractors ADD COLUMN agreement_ended_at TEXT;
ALTER TABLE contractors ADD COLUMN agreement_end_invoice INTEGER;
