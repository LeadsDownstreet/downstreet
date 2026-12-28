-- Downstreet Pro portal database (Cloudflare D1)
CREATE TABLE IF NOT EXISTS contractors (
  id INTEGER PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  business TEXT,
  phone TEXT,
  trade TEXT,
  lang TEXT NOT NULL DEFAULT 'en',
  is_admin INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  available INTEGER NOT NULL DEFAULT 1,
  available_note TEXT,
  agreement_ended_at TEXT,
  agreement_end_invoice INTEGER,
  city TEXT,
  zip TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY,
  lead_id TEXT UNIQUE,
  contractor_id INTEGER NOT NULL REFERENCES contractors(id),
  title TEXT NOT NULL,
  trade TEXT,
  zip TEXT,
  city TEXT,
  homeowner_name TEXT,
  homeowner_phone TEXT,
  address TEXT,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'New',
  next_step TEXT,
  amount_cents INTEGER,
  collected_on TEXT,
  bad_reason TEXT,
  sent_on TEXT,
  accepted_at TEXT,
  homeowner_email TEXT,
  homeowner_hash TEXT,
  ended_at TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS jobs_by_contractor ON jobs(contractor_id);
CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY,
  contractor_id INTEGER NOT NULL REFERENCES contractors(id),
  job_id INTEGER UNIQUE REFERENCES jobs(id),
  amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  due_on TEXT,
  method TEXT,
  stripe_session TEXT,
  stripe_url TEXT,
  paid_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS invoices_by_contractor ON invoices(contractor_id);
CREATE TABLE IF NOT EXISTS codes (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL,
  ip TEXT,
  salt TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  used INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS codes_by_email ON codes(email, created_at);
CREATE TABLE IF NOT EXISTS links (
  token_hash TEXT PRIMARY KEY,
  contractor_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  used INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  contractor_id INTEGER NOT NULL,
  csrf TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  mfa_at INTEGER,
  mfa_fails INTEGER NOT NULL DEFAULT 0,
  ua_hash TEXT,
  chal TEXT,
  chal_exp INTEGER
);
CREATE TABLE IF NOT EXISTS outbox (
  id TEXT PRIMARY KEY,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY,
  contractor_id INTEGER,
  job_id INTEGER,
  invoice_id INTEGER,
  actor TEXT,
  kind TEXT NOT NULL,
  detail TEXT,
  at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS contractor_trades (
  contractor_id INTEGER NOT NULL REFERENCES contractors(id),
  trade TEXT NOT NULL,
  specialized INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (contractor_id, trade)
);
CREATE INDEX IF NOT EXISTS trades_by_trade ON contractor_trades(trade);
CREATE TABLE IF NOT EXISTS quotes (
  id INTEGER PRIMARY KEY,
  lead_id TEXT UNIQUE,
  received_on TEXT,
  name TEXT,
  phone TEXT,
  email TEXT,
  trade TEXT,
  address TEXT,
  city TEXT,
  zip TEXT,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'New',
  contractor_id INTEGER REFERENCES contractors(id),
  job_id INTEGER REFERENCES jobs(id),
  source TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS quotes_by_status ON quotes(status);
CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE IF NOT EXISTS reminders (invoice_id INTEGER NOT NULL, step TEXT NOT NULL, sent_at TEXT, PRIMARY KEY (invoice_id, step));

CREATE INDEX IF NOT EXISTS jobs_by_homeowner ON jobs(homeowner_hash);
CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, job_id INTEGER NOT NULL, sender TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS messages_by_job ON messages(job_id, id);
CREATE TABLE IF NOT EXISTS hsessions (token_hash TEXT PRIMARY KEY, email_hash TEXT NOT NULL, csrf TEXT NOT NULL, demo INTEGER NOT NULL DEFAULT 0, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS admin_factors (
  id INTEGER PRIMARY KEY,
  contractor_id INTEGER NOT NULL REFERENCES contractors(id),
  kind TEXT NOT NULL,
  label TEXT,
  cred_id TEXT,
  public_key TEXT,
  alg INTEGER,
  sign_count INTEGER NOT NULL DEFAULT 0,
  secret TEXT,
  confirmed INTEGER NOT NULL DEFAULT 1,
  last_step INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_used_at TEXT
);
CREATE INDEX IF NOT EXISTS factors_by_contractor ON admin_factors(contractor_id);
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
CREATE TABLE IF NOT EXISTS admin_todos (id INTEGER PRIMARY KEY, text TEXT NOT NULL, created_by TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, done_at TEXT, canceled_at TEXT);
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
CREATE TABLE IF NOT EXISTS chat_reports (id INTEGER PRIMARY KEY, job_id INTEGER NOT NULL REFERENCES jobs(id), by_role TEXT NOT NULL, reason TEXT NOT NULL, note TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS chat_reports_by_job ON chat_reports(job_id, by_role);
CREATE TABLE IF NOT EXISTS chat_alerts (job_id INTEGER PRIMARY KEY REFERENCES jobs(id), reasons TEXT NOT NULL, opened_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, handled_at TEXT, handled_by TEXT);
CREATE TRIGGER IF NOT EXISTS cnt_alert_ins AFTER INSERT ON chat_alerts WHEN NEW.handled_at IS NULL BEGIN INSERT INTO counters (k, n) VALUES ('chat_open', 1) ON CONFLICT(k) DO UPDATE SET n = n + 1; END;
CREATE TRIGGER IF NOT EXISTS cnt_alert_del AFTER DELETE ON chat_alerts WHEN OLD.handled_at IS NULL BEGIN UPDATE counters SET n = n - 1 WHERE k = 'chat_open'; END;
CREATE TRIGGER IF NOT EXISTS cnt_alert_upd AFTER UPDATE OF handled_at ON chat_alerts WHEN (OLD.handled_at IS NULL) <> (NEW.handled_at IS NULL) BEGIN INSERT INTO counters (k, n) VALUES ('chat_open', CASE WHEN NEW.handled_at IS NULL THEN 1 ELSE -1 END) ON CONFLICT(k) DO UPDATE SET n = n + excluded.n; INSERT INTO counters (k, n) SELECT 'day:' || date(NEW.handled_at, '-6 hours') || ':chat_handled', 1 WHERE NEW.handled_at IS NOT NULL ON CONFLICT(k) DO UPDATE SET n = n + 1; END;
CREATE TRIGGER IF NOT EXISTS job_ended AFTER UPDATE OF status ON jobs WHEN (NEW.status IN ('Won', 'Lost', 'Bad lead')) <> (OLD.status IN ('Won', 'Lost', 'Bad lead')) BEGIN UPDATE jobs SET ended_at = CASE WHEN NEW.status IN ('Won', 'Lost', 'Bad lead') THEN CURRENT_TIMESTAMP ELSE NULL END WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS job_ended_ins AFTER INSERT ON jobs WHEN NEW.status IN ('Won', 'Lost', 'Bad lead') AND NEW.ended_at IS NULL BEGIN UPDATE jobs SET ended_at = COALESCE(NEW.updated_at, CURRENT_TIMESTAMP) WHERE id = NEW.id; END;
