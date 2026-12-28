-- Dec 28: chat reports, the swearing flag, and chats closing 14 days after the job ends.
ALTER TABLE jobs ADD COLUMN ended_at TEXT;
CREATE TABLE IF NOT EXISTS chat_reports (id INTEGER PRIMARY KEY, job_id INTEGER NOT NULL REFERENCES jobs(id), by_role TEXT NOT NULL, reason TEXT NOT NULL, note TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS chat_reports_by_job ON chat_reports(job_id, by_role);
CREATE TABLE IF NOT EXISTS chat_alerts (job_id INTEGER PRIMARY KEY REFERENCES jobs(id), reasons TEXT NOT NULL, opened_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, handled_at TEXT, handled_by TEXT);
CREATE TRIGGER IF NOT EXISTS cnt_alert_ins AFTER INSERT ON chat_alerts WHEN NEW.handled_at IS NULL BEGIN INSERT INTO counters (k, n) VALUES ('chat_open', 1) ON CONFLICT(k) DO UPDATE SET n = n + 1; END;
CREATE TRIGGER IF NOT EXISTS cnt_alert_del AFTER DELETE ON chat_alerts WHEN OLD.handled_at IS NULL BEGIN UPDATE counters SET n = n - 1 WHERE k = 'chat_open'; END;
CREATE TRIGGER IF NOT EXISTS cnt_alert_upd AFTER UPDATE OF handled_at ON chat_alerts WHEN (OLD.handled_at IS NULL) <> (NEW.handled_at IS NULL) BEGIN INSERT INTO counters (k, n) VALUES ('chat_open', CASE WHEN NEW.handled_at IS NULL THEN 1 ELSE -1 END) ON CONFLICT(k) DO UPDATE SET n = n + excluded.n; INSERT INTO counters (k, n) SELECT 'day:' || date(NEW.handled_at, '-6 hours') || ':chat_handled', 1 WHERE NEW.handled_at IS NOT NULL ON CONFLICT(k) DO UPDATE SET n = n + 1; END;
CREATE TRIGGER IF NOT EXISTS job_ended AFTER UPDATE OF status ON jobs WHEN (NEW.status IN ('Won', 'Lost', 'Bad lead')) <> (OLD.status IN ('Won', 'Lost', 'Bad lead')) BEGIN UPDATE jobs SET ended_at = CASE WHEN NEW.status IN ('Won', 'Lost', 'Bad lead') THEN CURRENT_TIMESTAMP ELSE NULL END WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS job_ended_ins AFTER INSERT ON jobs WHEN NEW.status IN ('Won', 'Lost', 'Bad lead') AND NEW.ended_at IS NULL BEGIN UPDATE jobs SET ended_at = COALESCE(NEW.updated_at, CURRENT_TIMESTAMP) WHERE id = NEW.id; END;
UPDATE jobs SET ended_at = updated_at WHERE status IN ('Won', 'Lost', 'Bad lead') AND ended_at IS NULL;
