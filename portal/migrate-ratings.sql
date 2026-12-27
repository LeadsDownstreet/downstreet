-- Dec 27: where each pro is based, homeowner star ratings, and faster counts for the admin to-do list.
ALTER TABLE contractors ADD COLUMN city TEXT;
ALTER TABLE contractors ADD COLUMN zip TEXT;
CREATE TABLE IF NOT EXISTS ratings (job_id INTEGER PRIMARY KEY REFERENCES jobs(id), contractor_id INTEGER NOT NULL REFERENCES contractors(id), stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5), comment TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT);
CREATE INDEX IF NOT EXISTS ratings_by_contractor ON ratings(contractor_id);
CREATE INDEX IF NOT EXISTS events_by_kind_at ON events(kind, at);
CREATE INDEX IF NOT EXISTS invoices_by_status_due ON invoices(status, due_on);
CREATE INDEX IF NOT EXISTS extensions_by_status ON extensions(status);
CREATE INDEX IF NOT EXISTS jobs_by_contractor_status ON jobs(contractor_id, status);
CREATE TABLE IF NOT EXISTS counters (k TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0);
CREATE TRIGGER IF NOT EXISTS cnt_quotes_ins AFTER INSERT ON quotes WHEN NEW.status = 'New' BEGIN INSERT INTO counters (k, n) VALUES ('quotes_new', 1) ON CONFLICT(k) DO UPDATE SET n = n + 1; END;
CREATE TRIGGER IF NOT EXISTS cnt_quotes_del AFTER DELETE ON quotes WHEN OLD.status = 'New' BEGIN UPDATE counters SET n = n - 1 WHERE k = 'quotes_new'; END;
CREATE TRIGGER IF NOT EXISTS cnt_quotes_upd AFTER UPDATE OF status ON quotes WHEN (OLD.status = 'New') <> (NEW.status = 'New') BEGIN INSERT INTO counters (k, n) VALUES ('quotes_new', CASE WHEN NEW.status = 'New' THEN 1 ELSE -1 END) ON CONFLICT(k) DO UPDATE SET n = n + excluded.n; END;
CREATE TRIGGER IF NOT EXISTS cnt_ext_ins AFTER INSERT ON extensions WHEN NEW.status = 'pending' BEGIN INSERT INTO counters (k, n) VALUES ('ext_pending', 1) ON CONFLICT(k) DO UPDATE SET n = n + 1; END;
CREATE TRIGGER IF NOT EXISTS cnt_ext_del AFTER DELETE ON extensions WHEN OLD.status = 'pending' BEGIN UPDATE counters SET n = n - 1 WHERE k = 'ext_pending'; END;
CREATE TRIGGER IF NOT EXISTS cnt_ext_upd AFTER UPDATE OF status ON extensions WHEN (OLD.status = 'pending') <> (NEW.status = 'pending') BEGIN INSERT INTO counters (k, n) VALUES ('ext_pending', CASE WHEN NEW.status = 'pending' THEN 1 ELSE -1 END) ON CONFLICT(k) DO UPDATE SET n = n + excluded.n; INSERT INTO counters (k, n) SELECT 'day:' || NEW.decided_at || ':ext_decided', 1 WHERE OLD.status = 'pending' AND NEW.decided_at IS NOT NULL ON CONFLICT(k) DO UPDATE SET n = n + 1; END;
CREATE TRIGGER IF NOT EXISTS cnt_ended_upd AFTER UPDATE OF agreement_ended_at ON contractors WHEN (OLD.agreement_ended_at IS NULL) <> (NEW.agreement_ended_at IS NULL) BEGIN INSERT INTO counters (k, n) VALUES ('ended', CASE WHEN NEW.agreement_ended_at IS NULL THEN -1 ELSE 1 END) ON CONFLICT(k) DO UPDATE SET n = n + excluded.n; END;
CREATE TRIGGER IF NOT EXISTS cnt_ended_del AFTER DELETE ON contractors WHEN OLD.agreement_ended_at IS NOT NULL BEGIN UPDATE counters SET n = n - 1 WHERE k = 'ended'; END;
CREATE TRIGGER IF NOT EXISTS cnt_events_ins AFTER INSERT ON events WHEN NEW.kind IN ('quote_matched', 'quote_unmatched', 'reported', 'agreement_restored') BEGIN INSERT INTO counters (k, n) VALUES ('day:' || date(NEW.at, '-6 hours') || ':' || NEW.kind, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1; END;
CREATE TRIGGER IF NOT EXISTS cnt_late_paid AFTER UPDATE OF status ON invoices WHEN NEW.status = 'paid' AND OLD.status <> 'paid' AND NEW.paid_at IS NOT NULL AND NEW.due_on < NEW.paid_at BEGIN INSERT INTO counters (k, n) VALUES ('day:' || NEW.paid_at || ':late_paid', 1) ON CONFLICT(k) DO UPDATE SET n = n + 1; END;
CREATE TRIGGER IF NOT EXISTS cnt_late_unpaid AFTER UPDATE OF status ON invoices WHEN OLD.status = 'paid' AND NEW.status <> 'paid' AND OLD.paid_at IS NOT NULL AND OLD.due_on < OLD.paid_at BEGIN UPDATE counters SET n = n - 1 WHERE k = 'day:' || OLD.paid_at || ':late_paid'; END;
-- Fill the counters from what is already there (run once, after the triggers exist).
INSERT OR REPLACE INTO counters (k, n) SELECT 'quotes_new', COUNT(*) FROM quotes WHERE status = 'New';
INSERT OR REPLACE INTO counters (k, n) SELECT 'ext_pending', COUNT(*) FROM extensions WHERE status = 'pending';
INSERT OR REPLACE INTO counters (k, n) SELECT 'ended', COUNT(*) FROM contractors WHERE agreement_ended_at IS NOT NULL;
INSERT OR REPLACE INTO counters (k, n) SELECT 'day:' || date(at, '-6 hours') || ':' || kind, COUNT(*) FROM events WHERE kind IN ('quote_matched', 'quote_unmatched', 'reported', 'agreement_restored') GROUP BY 1;
INSERT OR REPLACE INTO counters (k, n) SELECT 'day:' || decided_at || ':ext_decided', COUNT(*) FROM extensions WHERE status <> 'pending' AND decided_at IS NOT NULL GROUP BY 1;
INSERT OR REPLACE INTO counters (k, n) SELECT 'day:' || paid_at || ':late_paid', COUNT(*) FROM invoices WHERE status = 'paid' AND paid_at IS NOT NULL AND due_on < paid_at GROUP BY 1;
