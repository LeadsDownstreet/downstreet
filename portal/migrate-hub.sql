-- Adds trades, availability, quote requests and the sheet backup settings (Dec 25).
ALTER TABLE contractors ADD COLUMN available INTEGER NOT NULL DEFAULT 1;
ALTER TABLE contractors ADD COLUMN available_note TEXT;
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
